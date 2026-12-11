"""Scheduled notifications: storage, timers, sending and per-device state."""

from __future__ import annotations

import asyncio
import logging
import secrets
import uuid
from collections.abc import Coroutine
from datetime import datetime, timedelta
from typing import Any, TypedDict

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.event import async_track_point_in_utc_time
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .const import DOMAIN, MAX_DELAY_DAYS, SIGNAL_CHANGED, STORAGE_KEY, STORAGE_VERSION, TAG_PREFIX
from .devices import Device, get_device

_LOGGER = logging.getLogger(__name__)
STOP_TIMEOUT = 30  # seconds an unload waits for sends in flight

type NotifyLaterConfigEntry = ConfigEntry[Manager]


class Recipient(TypedDict):
    key: str
    name: str
    platform: str
    state: str
    error: str | None
    updated_at: str


class Notification(TypedDict):
    id: str
    title: str
    message: str
    created_at: str
    scheduled_at: str
    sent_at: str | None
    status: str
    recipients: dict[str, Recipient]  # device id -> recipient


class StoredData(TypedDict):
    notifications: dict[str, Notification]


def loaded_manager(hass: HomeAssistant) -> Manager | None:
    """The manager of the loaded entry (single instance), or None when no entry is loaded."""
    entries: list[NotifyLaterConfigEntry] = hass.config_entries.async_loaded_entries(DOMAIN)
    return entries[0].runtime_data if entries else None


# Per-device states. The last four are final: nothing moves a device out of them.
SCHEDULED, SENT, OPENED, DISMISSED, CLEARED, FAILED = (
    "scheduled",
    "sent",
    "opened",
    "dismissed",
    "cleared_remotely",
    "failed",
)


def _err(key: str, **placeholders: str) -> ServiceValidationError:
    return ServiceValidationError(
        translation_domain=DOMAIN, translation_key=key, translation_placeholders=placeholders or None
    )


def _now() -> str:
    return dt_util.utcnow().isoformat()


def ack_path(notification_id: str, key: str) -> str:
    return f"/notify-later-ack/{notification_id}/{key}"


def build_payload(n: Notification, device_id: str, platform: str, ios_volume: float) -> dict[str, Any]:
    """Data for notify.mobile_app_<device>: always critical, no action buttons, tap opens the ack page."""
    tap = ack_path(n["id"], n["recipients"][device_id]["key"])
    data: dict[str, Any] = {"tag": TAG_PREFIX + n["id"]}
    if platform == "ios":
        data["url"] = tap
        data["push"] = {
            "interruption-level": "critical",
            "sound": {"name": "default", "critical": 1, "volume": ios_volume},
        }
    else:
        # Companion docs (critical notifications): priority high + ttl 0. The FCM relay drops ttl 0, priority wakes the
        # phone. No alarm_stream channel on purpose.
        data.update(priority="high", ttl=0, clickAction=tap)
    payload: dict[str, Any] = {"message": n["message"], "data": data}
    if n["title"]:
        payload["title"] = n["title"]
    return payload


def clear_payload(n: Notification) -> dict[str, Any]:
    # The tag is mandatory: without it Android shows a notification reading "clear_notification".
    return {"message": "clear_notification", "data": {"tag": TAG_PREFIX + n["id"], "priority": "high", "ttl": 0}}


class Manager:
    def __init__(self, hass: HomeAssistant, history_days: int, ios_volume: float) -> None:
        self.hass = hass
        self.history_days = history_days
        self.ios_volume = ios_volume
        self._store: Store[StoredData] = Store(hass, STORAGE_VERSION, STORAGE_KEY)
        self.notifications: dict[str, Notification] = {}
        self._timers: dict[str, CALLBACK_TYPE] = {}
        # Sends and clears awaiting notify actions: async_stop lets them record their results before the last save.
        self._busy: set[asyncio.Task[Any]] = set()
        self._stopped = False
        self._started = False  # before HA starts, mobile_app may not have registered its notify actions yet

    async def async_load(self) -> None:
        data = await self._store.async_load()
        self.notifications = data.get("notifications", {}) if data else {}

    @callback
    def start(self) -> None:
        """Arm every pending notification; send right away those that came due while HA was down."""
        now = dt_util.utcnow()
        for n in list(self.notifications.values()):
            if n["status"] != SCHEDULED or n["id"] in self._timers:  # scheduled after setup: already armed
                continue
            if datetime.fromisoformat(n["scheduled_at"]) <= now:
                self.hass.async_create_task(self.async_send(n["id"]), eager_start=True)
            else:
                self._arm(n)
        self.purge()
        self._started = True
        self.sync_issues()

    async def async_stop(self) -> None:
        for unsub in self._timers.values():
            unsub()
        self._timers.clear()
        self._started = False
        for domain, issue_id in list(ir.async_get(self.hass).issues):
            if domain == DOMAIN:
                ir.async_delete_issue(self.hass, DOMAIN, issue_id)
        if self._busy:
            # ponytail: bounded wait, a notify action hung past it finishes on its own and its result is not saved.
            await asyncio.wait(self._busy, timeout=STOP_TIMEOUT)
        # From here on this store stays quiet: the next manager owns the file. The final write also drops a delayed
        # save still pending.
        self._stopped = True
        await self._store.async_save(self._data())

    async def _tracked[T](self, coro: Coroutine[Any, Any, T]) -> T:
        """Run in a task of its own, which async_stop can wait for apart from whatever task awaits this one."""
        task = self.hass.async_create_task(coro, eager_start=True)
        self._busy.add(task)
        task.add_done_callback(self._busy.discard)
        return await task

    def _data(self) -> StoredData:
        return {"notifications": self.notifications}

    @callback
    def _changed(self) -> None:
        if not self._stopped:
            self._store.async_delay_save(self._data, 1)
        self.sync_issues()
        async_dispatcher_send(self.hass, SIGNAL_CHANGED, self)

    @callback
    def _arm(self, n: Notification) -> None:
        nid = n["id"]

        async def _fire(_now: datetime) -> None:
            self._timers.pop(nid, None)
            await self.async_send(nid)

        self._timers[nid] = async_track_point_in_utc_time(self.hass, _fire, datetime.fromisoformat(n["scheduled_at"]))

    # --- public API (websocket and services) -------------------------------------------------------------------

    @callback
    def schedule(self, device_ids: list[str], title: str, message: str, when: datetime) -> str:
        when = dt_util.as_utc(when)
        now = dt_util.utcnow()
        if when <= now:
            raise _err("in_the_past")
        if when > now + timedelta(days=MAX_DELAY_DAYS):
            raise _err("too_far")
        if not device_ids:
            raise _err("no_devices")
        devices: list[Device] = []
        for device_id in dict.fromkeys(device_ids):
            device = get_device(self.hass, device_id)
            if device is None:
                raise _err("unknown_device", device_id=device_id)
            devices.append(device)
        nid = uuid.uuid4().hex[:12]
        n: Notification = {
            "id": nid,
            "title": title,
            "message": message,
            "created_at": _now(),
            "scheduled_at": when.isoformat(),
            "sent_at": None,
            "status": SCHEDULED,
            "recipients": {
                d.id: {
                    "key": secrets.token_urlsafe(16),
                    "name": d.name,
                    "platform": d.platform,
                    "state": SCHEDULED,
                    "error": None,
                    "updated_at": _now(),
                }
                for d in devices
            },
        }
        self.notifications[nid] = n
        self._arm(n)
        self._changed()
        return nid

    def _get(self, nid: str) -> Notification:
        if (n := self.notifications.get(nid)) is None:
            raise _err("not_found")
        return n

    @callback
    def cancel(self, nid: str) -> None:
        n = self._get(nid)
        if n["status"] != SCHEDULED:
            raise _err("not_scheduled")
        if unsub := self._timers.pop(nid, None):
            unsub()
        del self.notifications[nid]
        self._changed()

    async def async_send(self, nid: str) -> None:
        await self._tracked(self._async_send(nid))

    async def _async_send(self, nid: str) -> None:
        n = self.notifications.get(nid)
        if n is None or n["status"] != SCHEDULED:
            return
        # Marked before the awaits: a cancel arriving mid-send is refused instead of racing.
        n["status"] = SENT
        n["sent_at"] = _now()

        async def _one(device_id: str, r: Recipient) -> None:
            device = get_device(self.hass, device_id)
            try:
                if device is None:
                    raise _err("device_removed")
                if not device.push:
                    raise _err("no_push", service=f"notify.{device.service}")
                r["platform"] = device.platform
                payload = build_payload(n, device_id, device.platform, self.ios_volume)
                await self.hass.services.async_call("notify", device.service, payload, blocking=True)
            except Exception as err:  # one device must not stop the others, nor crash the timer
                _LOGGER.warning("Notify Later %s: sending to %s failed: %s", nid, r["name"], err)
                self._set(r, FAILED, str(err) or type(err).__name__)
            else:
                self._set(r, SENT)

        await asyncio.gather(*(_one(d, r) for d, r in n["recipients"].items()))
        self._changed()

    async def async_clear(self, nid: str) -> int:
        """Ask every device still showing the notification to remove it. Returns how many requests went out."""
        return await self._tracked(self._async_clear(nid))

    async def _async_clear(self, nid: str) -> int:
        n = self._get(nid)
        if n["status"] != SENT:
            raise _err("not_sent")
        targets = [(d, r) for d, r in n["recipients"].items() if r["state"] == SENT]

        async def _one(device_id: str, r: Recipient) -> bool:
            device = get_device(self.hass, device_id)
            try:
                if device is None:
                    raise _err("device_removed")
                if not device.push:
                    raise _err("no_push", service=f"notify.{device.service}")
                await self.hass.services.async_call("notify", device.service, clear_payload(n), blocking=True)
            except Exception as err:
                _LOGGER.warning("Notify Later %s: clear on %s failed: %s", nid, r["name"], err)
                r["error"] = str(err) or type(err).__name__
                return False
            self._set(r, CLEARED)
            return True

        done = await asyncio.gather(*(_one(d, r) for d, r in targets))
        self._changed()
        if targets and not any(done):
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="clear_failed")
        return sum(done)

    @callback
    def ack(self, nid: str, key: str) -> dict[str, Any]:
        """Tap on the notification: the key in the link proves which recipient opened it."""
        n = self.notifications.get(nid)
        recipient: Recipient | None = None
        for r in n["recipients"].values() if n else ():
            if secrets.compare_digest(r["key"], key):
                recipient = r
        if n is None or recipient is None:
            raise _err("not_found")
        if recipient["state"] == SENT:
            self._set(recipient, OPENED)
            self._changed()
        return {"title": n["title"], "message": n["message"], "sent_at": n["sent_at"], "device": recipient["name"]}

    @callback
    def cleared(self, tag: str, device_id: str | None) -> None:
        """Android swiped the notification away (mobile_app_notification_cleared)."""
        if not tag.startswith(TAG_PREFIX) or device_id is None:
            return
        n = self.notifications.get(tag.removeprefix(TAG_PREFIX))
        r = n["recipients"].get(device_id) if n else None
        if r and r["state"] == SENT:
            self._set(r, DISMISSED)
            self._changed()

    @callback
    def purge(self) -> None:
        limit = dt_util.utcnow() - timedelta(days=self.history_days)
        old = [
            nid
            for nid, n in self.notifications.items()
            if n["status"] == SENT and n["sent_at"] and datetime.fromisoformat(n["sent_at"]) < limit
        ]
        for nid in old:
            del self.notifications[nid]
        if old:
            self._changed()

    @callback
    def drop_device(self, device_id: str) -> None:
        """Remove a device from every scheduled notification; cancel those left with no recipients."""
        changed = False
        for nid, n in list(self.notifications.items()):
            if n["status"] == SCHEDULED and n["recipients"].pop(device_id, None) is not None:
                changed = True
                if not n["recipients"]:
                    if unsub := self._timers.pop(nid, None):
                        unsub()
                    del self.notifications[nid]
        if changed:
            self._changed()

    @callback
    def sync_issues(self) -> None:
        """One repair issue per device that scheduled notifications target but that cannot receive them."""
        if not self._started:
            return
        targets: dict[str, tuple[str, int]] = {}  # device id -> (name, scheduled notifications)
        for n in self.notifications.values():
            if n["status"] == SCHEDULED:
                for device_id, r in n["recipients"].items():
                    targets[device_id] = (r["name"], targets.get(device_id, ("", 0))[1] + 1)
        unreachable: set[str] = set()
        for device_id, (name, count) in targets.items():
            device = get_device(self.hass, device_id)
            if device is not None and device.push:
                continue
            placeholders = {"device": device.name if device else name, "count": str(count)}
            if device is not None:
                placeholders["service"] = f"notify.{device.service}"
            issue_id = f"unreachable_{device_id}"
            unreachable.add(issue_id)
            ir.async_create_issue(
                self.hass,
                DOMAIN,
                issue_id,
                data={"device_id": device_id},
                is_fixable=True,
                severity=ir.IssueSeverity.WARNING,
                translation_key="device_removed" if device is None else "no_push",
                translation_placeholders=placeholders,
            )
        for domain, issue_id in list(ir.async_get(self.hass).issues):
            if domain == DOMAIN and issue_id not in unreachable:
                ir.async_delete_issue(self.hass, DOMAIN, issue_id)

    @callback
    def snapshot(self) -> list[dict[str, Any]]:
        """Notifications for the admin panel, newest first, without the ack keys."""
        out: list[dict[str, Any]] = []
        for n in sorted(self.notifications.values(), key=lambda n: n["scheduled_at"], reverse=True):
            item: dict[str, Any] = {k: v for k, v in n.items() if k != "recipients"}
            item["recipients"] = [
                {"device_id": d, **{k: v for k, v in r.items() if k != "key"}} for d, r in n["recipients"].items()
            ]
            out.append(item)
        return out

    @staticmethod
    def _set(r: Recipient, state: str, error: str | None = None) -> None:
        r["state"] = state
        r["error"] = error
        r["updated_at"] = _now()
