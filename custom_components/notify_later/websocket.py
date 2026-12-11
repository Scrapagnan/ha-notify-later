"""Websocket API. Everything is admin-only except ack, which the recipient's link key authorizes."""

from __future__ import annotations

from datetime import datetime, timedelta
from typing import Any

import probatio as vol
from homeassistant.components import websocket_api
from homeassistant.components.websocket_api import ActiveConnection
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.util import dt as dt_util

from .const import DOMAIN, MAX_DELAY_DAYS, MAX_DEVICES, MAX_MESSAGE, MAX_TITLE, SIGNAL_CHANGED
from .devices import list_devices
from .manager import Manager, loaded_manager

ID = vol.All(str, vol.Match(r"^[0-9a-f]{12}$"))
KEY = vol.All(str, vol.Match(r"^[A-Za-z0-9_-]{16,64}$"))
DEVICE_IDS = vol.All([str], vol.Length(min=1, max=MAX_DEVICES))
TITLE = vol.All(str, vol.Length(max=MAX_TITLE))
MESSAGE = vol.All(str, vol.Strip, vol.Length(min=1, max=MAX_MESSAGE))
DELAY = vol.All(int, vol.Range(min=1, max=MAX_DELAY_DAYS * 86400))


def parse_when(at: str | None, delay: int | timedelta | None) -> datetime:
    """Absolute time (a naive time is HA local time) or delay from now. Exactly one must be given."""
    if (at is None) == (delay is None):
        raise vol.Invalid("give exactly one of 'at' and 'delay'")
    if delay is not None:
        return dt_util.utcnow() + (delay if isinstance(delay, timedelta) else timedelta(seconds=delay))
    when = dt_util.parse_datetime(at) if isinstance(at, str) else at
    if when is None:
        raise vol.Invalid("invalid date and time")
    if when.tzinfo is None:
        when = when.replace(tzinfo=dt_util.get_default_time_zone())
    return when


def _manager(hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]) -> Manager | None:
    manager = loaded_manager(hass)
    if manager is None:
        connection.send_error(msg["id"], "not_loaded", "Notify Later is not loaded")
    return manager


def _state(hass: HomeAssistant, manager: Manager) -> dict[str, Any]:
    return {"devices": [d.as_dict() for d in list_devices(hass)], "notifications": manager.snapshot()}


@callback
def async_register(hass: HomeAssistant) -> None:
    for handler in (ws_devices, ws_list, ws_subscribe, ws_schedule, ws_cancel, ws_clear, ws_ack):
        websocket_api.async_register_command(hass, handler)


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/devices"})
@callback
def ws_devices(hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]) -> None:
    connection.send_result(msg["id"], [d.as_dict() for d in list_devices(hass)])


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/list"})
@callback
def ws_list(hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]) -> None:
    if manager := _manager(hass, connection, msg):
        connection.send_result(msg["id"], manager.snapshot())


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/subscribe"})
@callback
def ws_subscribe(hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]) -> None:
    """Full state now and after every change: devices and notifications are small, so no diffs."""
    if not (manager := _manager(hass, connection, msg)):
        return

    @callback
    def _send(changed: Manager) -> None:
        # Prefer the loaded entry's manager: a stopped one may still finish a send after a reload. While the entry
        # sets up there is no loaded manager yet, and the one that changed is the new one.
        current = loaded_manager(hass) or changed
        connection.send_message(websocket_api.event_message(msg["id"], _state(hass, current)))

    connection.subscriptions[msg["id"]] = async_dispatcher_connect(hass, SIGNAL_CHANGED, _send)
    connection.send_result(msg["id"])
    connection.send_message(websocket_api.event_message(msg["id"], _state(hass, manager)))


@websocket_api.require_admin
@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/schedule",
        vol.Required("device_ids"): DEVICE_IDS,
        vol.Optional("title", default=""): TITLE,
        vol.Required("message"): MESSAGE,
        vol.Optional("at"): str,
        vol.Optional("delay"): DELAY,
    }
)
@callback
def ws_schedule(hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]) -> None:
    if not (manager := _manager(hass, connection, msg)):
        return
    try:
        when = parse_when(msg.get("at"), msg.get("delay"))
        nid = manager.schedule(msg["device_ids"], msg["title"].strip(), msg["message"], when)
    except vol.Invalid as err:
        connection.send_error(msg["id"], "invalid_format", str(err))
    except HomeAssistantError as err:
        connection.send_error(msg["id"], err.translation_key or "error", str(err))
    else:
        connection.send_result(msg["id"], {"id": nid})


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/cancel", vol.Required("notification_id"): ID})
@callback
def ws_cancel(hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]) -> None:
    if not (manager := _manager(hass, connection, msg)):
        return
    try:
        manager.cancel(msg["notification_id"])
    except HomeAssistantError as err:
        connection.send_error(msg["id"], err.translation_key or "error", str(err))
    else:
        connection.send_result(msg["id"])


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/clear", vol.Required("notification_id"): ID})
@websocket_api.async_response
async def ws_clear(hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]) -> None:
    if not (manager := _manager(hass, connection, msg)):
        return
    try:
        count = await manager.async_clear(msg["notification_id"])
    except HomeAssistantError as err:
        connection.send_error(msg["id"], err.translation_key or "error", str(err))
    else:
        connection.send_result(msg["id"], {"requested": count})


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/ack", vol.Required("notification_id"): ID, vol.Required("key"): KEY}
)
@callback
def ws_ack(hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]) -> None:
    if not (manager := _manager(hass, connection, msg)):
        return
    try:
        result = manager.ack(msg["notification_id"], msg["key"])
    except HomeAssistantError as err:
        connection.send_error(msg["id"], "not_found", str(err))
    else:
        connection.send_result(msg["id"], result)
