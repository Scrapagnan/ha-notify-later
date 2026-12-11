"""Notify Later: schedule critical notifications to Companion app devices from a sidebar panel."""

from __future__ import annotations

import hashlib
from collections.abc import Mapping
from datetime import datetime, timedelta
from pathlib import Path
from typing import Any

import probatio as vol
from homeassistant.components import frontend
from homeassistant.components.http import StaticPathConfig
from homeassistant.components.panel_custom import async_register_panel
from homeassistant.const import EVENT_SERVICE_REGISTERED, EVENT_SERVICE_REMOVED
from homeassistant.core import Event, HomeAssistant, ServiceCall, ServiceResponse, SupportsResponse, callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.helpers.start import async_at_started
from homeassistant.helpers.storage import Store
from homeassistant.helpers.typing import ConfigType
from homeassistant.util.hass_dict import HassKey

from . import websocket
from .const import (
    ACK_PANEL_URL,
    CONF_HISTORY_DAYS,
    CONF_IOS_VOLUME,
    DEFAULT_HISTORY_DAYS,
    DEFAULT_IOS_VOLUME,
    DOMAIN,
    MAX_DELAY_DAYS,
    MAX_DEVICES,
    PANEL_URL,
    SIGNAL_CHANGED,
    STATIC_URL,
    STORAGE_KEY,
    STORAGE_VERSION,
)
from .devices import MOBILE_APP, device_id_for_registration
from .manager import Manager, NotifyLaterConfigEntry, loaded_manager

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)
FRONTEND_DIR = Path(__file__).parent / "frontend"
STATIC_KEY: HassKey[str] = HassKey(f"{DOMAIN}_static")
PURGE_INTERVAL = timedelta(hours=6)

SCHEDULE_SCHEMA = vol.Schema(
    {
        vol.Required("device_id"): vol.All(cv.ensure_list, [cv.string], vol.Length(min=1, max=MAX_DEVICES)),
        vol.Optional("title", default=""): websocket.TITLE,
        vol.Required("message"): websocket.MESSAGE,
        vol.Optional("at"): cv.datetime,
        vol.Optional("delay"): vol.All(cv.positive_time_period, vol.Range(max=timedelta(days=MAX_DELAY_DAYS))),
    }
)
ID_SCHEMA = vol.Schema({vol.Required("notification_id"): websocket.ID})


def _frontend_digest() -> str:
    """Hash of the frontend bundle, part of its URL: browsers never run a stale panel after an update."""
    h = hashlib.sha256()
    for path in sorted(FRONTEND_DIR.glob("*.js")):
        h.update(path.name.encode() + b"\0" + path.read_bytes())
    return h.hexdigest()[:12]


def _get_manager(hass: HomeAssistant) -> Manager:
    if (manager := loaded_manager(hass)) is None:
        raise ServiceValidationError(translation_domain=DOMAIN, translation_key="not_loaded")
    return manager


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    websocket.async_register(hass)
    # Registered once: aiohttp rejects duplicate routes on entry reloads.
    base = f"{STATIC_URL}/{await hass.async_add_executor_job(_frontend_digest)}"
    hass.data[STATIC_KEY] = base
    await hass.http.async_register_static_paths([StaticPathConfig(base, str(FRONTEND_DIR), False)])

    async def _schedule(call: ServiceCall) -> ServiceResponse:
        try:
            when = websocket.parse_when(call.data.get("at"), call.data.get("delay"))
        except vol.Invalid as err:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="at_or_delay") from err
        nid = _get_manager(hass).schedule(call.data["device_id"], call.data["title"], call.data["message"], when)
        return {"id": nid}

    async def _cancel(call: ServiceCall) -> None:
        _get_manager(hass).cancel(call.data["notification_id"])

    async def _clear(call: ServiceCall) -> ServiceResponse:
        return {"requested": await _get_manager(hass).async_clear(call.data["notification_id"])}

    hass.services.async_register(
        DOMAIN, "schedule", _schedule, schema=SCHEDULE_SCHEMA, supports_response=SupportsResponse.OPTIONAL
    )
    hass.services.async_register(DOMAIN, "cancel", _cancel, schema=ID_SCHEMA)
    hass.services.async_register(DOMAIN, "clear", _clear, schema=ID_SCHEMA, supports_response=SupportsResponse.OPTIONAL)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: NotifyLaterConfigEntry) -> bool:
    manager = Manager(
        hass,
        history_days=int(entry.options.get(CONF_HISTORY_DAYS, DEFAULT_HISTORY_DAYS)),
        ios_volume=float(entry.options.get(CONF_IOS_VOLUME, DEFAULT_IOS_VOLUME)),
    )
    await manager.async_load()
    entry.runtime_data = manager

    module_url = f"{hass.data[STATIC_KEY]}/notify-later.js"
    await async_register_panel(
        hass,
        webcomponent_name="notify-later-panel",
        frontend_url_path=PANEL_URL,
        module_url=module_url,
        sidebar_title="Notify Later",
        sidebar_icon="mdi:bell-ring",
        require_admin=True,
    )
    # Opened by a tap on the notification, by whichever HA user the phone uses: hidden from the sidebar (no title),
    # open to every user; the key in the URL is what authorizes the ack.
    await async_register_panel(
        hass,
        webcomponent_name="notify-later-ack",
        frontend_url_path=ACK_PANEL_URL,
        module_url=module_url,
        require_admin=False,
    )

    @callback
    def _devices_changed(_event: Event[Any]) -> None:
        manager.sync_issues()
        async_dispatcher_send(hass, SIGNAL_CHANGED, manager)

    @callback
    def _is_mobile_app_device(event_data: dr.EventDeviceRegistryUpdatedData) -> bool:
        if event_data["action"] == "remove":
            return True  # the removed device can no longer be inspected; refreshing costs little
        device = dr.async_get(hass).async_get(event_data["device_id"])
        return device is not None and any(
            e.entry_id == device.config_entry_id for e in hass.config_entries.async_entries(MOBILE_APP)
        )

    @callback
    def _cleared(event: Event[dict[str, Any]]) -> None:
        # Android only. The app adds its registration id as device_id; core's fire_event webhook adds nothing.
        registration = event.data.get("device_id")
        device_id = device_id_for_registration(hass, registration) if isinstance(registration, str) else None
        tag = event.data.get("tag")
        if isinstance(tag, str):
            manager.cleared(tag, device_id)

    entry.async_on_unload(
        hass.bus.async_listen(dr.EVENT_DEVICE_REGISTRY_UPDATED, _devices_changed, event_filter=_is_mobile_app_device)
    )

    # A device can receive pushes once mobile_app registers its notify action: that is the "push" flag.
    @callback
    def _is_notify(event_data: Mapping[str, Any]) -> bool:
        return bool(event_data["domain"] == "notify")

    for event_type in (EVENT_SERVICE_REGISTERED, EVENT_SERVICE_REMOVED):
        entry.async_on_unload(hass.bus.async_listen(event_type, _devices_changed, event_filter=_is_notify))
    entry.async_on_unload(hass.bus.async_listen("mobile_app_notification_cleared", _cleared))

    @callback
    def _purge(_now: datetime) -> None:
        manager.purge()

    @callback
    def _started(_hass: HomeAssistant) -> None:
        manager.start()

    entry.async_on_unload(async_track_time_interval(hass, _purge, PURGE_INTERVAL))
    # After start: mobile_app and its notify actions are ready for notifications that came due while HA was down.
    entry.async_on_unload(async_at_started(hass, _started))
    return True


async def async_unload_entry(hass: HomeAssistant, entry: NotifyLaterConfigEntry) -> bool:
    frontend.async_remove_panel(hass, PANEL_URL)
    frontend.async_remove_panel(hass, ACK_PANEL_URL)
    await entry.runtime_data.async_stop()
    return True


async def async_remove_entry(hass: HomeAssistant, entry: NotifyLaterConfigEntry) -> None:
    """Delete the stored notifications: added again later, the integration must not send stale ones."""
    await Store(hass, STORAGE_VERSION, STORAGE_KEY).async_remove()
