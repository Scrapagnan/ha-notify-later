"""Websocket API, services, panels and flows."""

from datetime import timedelta

from homeassistant.data_entry_flow import FlowResultType
from homeassistant.helpers import device_registry as dr
from pytest_homeassistant_custom_component.common import async_fire_time_changed

from custom_components.notify_later.const import DOMAIN

from .conftest import add_phone, in_minutes, setup_integration


async def test_panels(hass):
    await setup_integration(hass)
    panels = hass.data["frontend_panels"]
    assert panels["notify-later"].require_admin is True
    assert panels["notify-later"].sidebar_icon == "mdi:bell-ring"
    assert panels["notify-later-ack"].require_admin is False
    assert panels["notify-later-ack"].sidebar_title is None


async def test_ws_schedule_list_cancel(hass, hass_ws_client):
    phone, _ = add_phone(hass, "Pixel", push=True)
    entry = await setup_integration(hass)
    ws = await hass_ws_client(hass)

    await ws.send_json({"id": 1, "type": "notify_later/devices"})
    devices = (await ws.receive_json())["result"]
    assert devices == [{"id": phone.id, "name": "Pixel", "platform": "android", "push": True}]

    await ws.send_json(
        {"id": 2, "type": "notify_later/schedule", "device_ids": [phone.id], "message": "x", "delay": 3600}
    )
    res = await ws.receive_json()
    assert res["success"], res
    nid = res["result"]["id"]

    await ws.send_json({"id": 3, "type": "notify_later/list"})
    listed = (await ws.receive_json())["result"]
    assert listed[0]["id"] == nid and "key" not in listed[0]["recipients"][0]

    await ws.send_json({"id": 4, "type": "notify_later/schedule", "device_ids": [phone.id], "message": "x"})
    assert (await ws.receive_json())["error"]["code"] == "invalid_format"

    await ws.send_json(
        {"id": 5, "type": "notify_later/schedule", "device_ids": [phone.id], "message": "x", "at": "2000-01-01T10:00"}
    )
    assert (await ws.receive_json())["error"]["code"] == "in_the_past"

    await ws.send_json({"id": 6, "type": "notify_later/cancel", "notification_id": nid})
    assert (await ws.receive_json())["success"]
    assert entry.runtime_data.notifications == {}

    assert await hass.config_entries.async_unload(entry.entry_id)
    await ws.send_json({"id": 7, "type": "notify_later/list"})
    assert (await ws.receive_json())["error"]["code"] == "not_loaded"


async def test_ws_admin_only_except_ack(hass, hass_ws_client, hass_read_only_access_token):
    phone, _ = add_phone(hass, "Pixel")
    manager = (await setup_integration(hass)).runtime_data
    nid = manager.schedule([phone.id], "", "x", in_minutes(5))
    key = manager.notifications[nid]["recipients"][phone.id]["key"]
    ws = await hass_ws_client(hass, hass_read_only_access_token)

    await ws.send_json({"id": 1, "type": "notify_later/list"})
    assert (await ws.receive_json())["error"]["code"] == "unauthorized"

    await ws.send_json({"id": 2, "type": "notify_later/ack", "notification_id": nid, "key": "x" * 22})
    assert (await ws.receive_json())["error"]["code"] == "not_found"

    await ws.send_json({"id": 3, "type": "notify_later/ack", "notification_id": nid, "key": key})
    res = await ws.receive_json()
    assert res["success"] and res["result"]["message"] == "x"


async def test_subscribe_follows_device_registry(hass, hass_ws_client):
    phone, _ = add_phone(hass, "Pixel")
    await setup_integration(hass)
    ws = await hass_ws_client(hass)
    await ws.send_json({"id": 1, "type": "notify_later/subscribe"})
    assert (await ws.receive_json())["success"]
    first = (await ws.receive_json())["event"]
    assert [d["name"] for d in first["devices"]] == ["Pixel"]

    dr.async_get(hass).async_update_device(phone.id, name_by_user="Phone of Ann")
    await hass.async_block_till_done()
    event = (await ws.receive_json())["event"]
    assert [d["name"] for d in event["devices"]] == ["Phone of Ann"]

    add_phone(hass, "Tablet")
    await hass.async_block_till_done()
    names = None
    while names != ["Phone of Ann", "Tablet"]:
        names = [d["name"] for d in (await ws.receive_json())["event"]["devices"]]

    dr.async_get(hass).async_remove_device(phone.id)
    await hass.async_block_till_done()
    while names != ["Tablet"]:
        names = [d["name"] for d in (await ws.receive_json())["event"]["devices"]]


async def test_subscription_survives_reload(hass, hass_ws_client, freezer):
    """A reload purges old history while the entry is still setting up: the open subscription still hears it."""
    phone, _ = add_phone(hass, "Pixel")
    entry = await setup_integration(hass)
    nid = entry.runtime_data.schedule([phone.id], "T", "x", in_minutes(1))
    freezer.tick(timedelta(minutes=2))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()

    ws = await hass_ws_client(hass)
    await ws.send_json({"id": 1, "type": "notify_later/subscribe"})
    assert (await ws.receive_json())["success"]
    assert [n["id"] for n in (await ws.receive_json())["event"]["notifications"]] == [nid]

    freezer.tick(timedelta(days=3))
    hass.config_entries.async_update_entry(entry, options={"history_days": 2})
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert (await ws.receive_json())["event"]["notifications"] == []


async def test_services(hass):
    phone, _ = add_phone(hass, "Pixel")
    manager = (await setup_integration(hass)).runtime_data
    res = await hass.services.async_call(
        DOMAIN,
        "schedule",
        {"device_id": phone.id, "message": "x", "delay": {"minutes": 5}},
        blocking=True,
        return_response=True,
    )
    nid = res["id"]
    assert manager.notifications[nid]["status"] == "scheduled"
    await hass.services.async_call(DOMAIN, "cancel", {"notification_id": nid}, blocking=True)
    assert nid not in manager.notifications


async def test_config_and_options_flow(hass):
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"})
    assert result["type"] is FlowResultType.FORM
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done()
    entry = hass.config_entries.async_entries(DOMAIN)[0]

    result = await hass.config_entries.options.async_init(entry.entry_id)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {"history_days": 7, "ios_critical_volume": 0}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done()
    assert entry.options == {"history_days": 7, "ios_critical_volume": 0.0}
    assert entry.runtime_data.ios_volume == 0.0 and entry.runtime_data.history_days == 7

    again = await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"})
    assert again["type"] is FlowResultType.ABORT
