"""Scheduling, sending, per-platform payloads, cancel, persistence and recovery at startup."""

import asyncio
from datetime import timedelta

import pytest
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers import device_registry as dr
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import async_fire_time_changed

from custom_components.notify_later.const import DOMAIN, STORAGE_KEY

from .conftest import add_phone, in_minutes, setup_integration


async def _advance(hass, freezer, minutes):
    freezer.tick(timedelta(minutes=minutes))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()


async def test_sends_at_time_with_platform_payloads(hass, freezer):
    pixel, pixel_calls = add_phone(hass, "Pixel")
    iphone, iphone_calls = add_phone(hass, "iPhone", apple=True)
    manager = (await setup_integration(hass, {"ios_critical_volume": 0.4})).runtime_data
    nid = manager.schedule([pixel.id, iphone.id], "Hi", "Body", in_minutes(10))

    await _advance(hass, freezer, 9)
    assert not pixel_calls and not iphone_calls

    await _advance(hass, freezer, 2)
    n = manager.notifications[nid]
    keys = {d: r["key"] for d, r in n["recipients"].items()}
    assert pixel_calls[0].data == {
        "title": "Hi",
        "message": "Body",
        "data": {
            "tag": f"notify_later_{nid}",
            "priority": "high",
            "ttl": 0,
            "clickAction": f"/notify-later-ack/{nid}/{keys[pixel.id]}",
        },
    }
    assert iphone_calls[0].data["data"] == {
        "tag": f"notify_later_{nid}",
        "url": f"/notify-later-ack/{nid}/{keys[iphone.id]}",
        "push": {"interruption-level": "critical", "sound": {"name": "default", "critical": 1, "volume": 0.4}},
    }
    assert "channel" not in pixel_calls[0].data["data"]
    assert n["status"] == "sent" and n["sent_at"]
    assert {r["state"] for r in n["recipients"].values()} == {"sent"}


async def test_send_failures_mark_failed_without_crash(hass, freezer):
    ok, ok_calls = add_phone(hass, "Ok")
    nopush, _ = add_phone(hass, "No Push", push=False)
    broken, _ = add_phone(hass, "Broken", push=False)

    async def _raise(call):
        raise HomeAssistantError("relay said no")

    hass.services.async_register("notify", "mobile_app_broken", _raise)
    manager = (await setup_integration(hass)).runtime_data
    nid = manager.schedule([ok.id, nopush.id, broken.id], "", "x", in_minutes(1))
    await _advance(hass, freezer, 2)

    r = manager.notifications[nid]["recipients"]
    assert r[ok.id]["state"] == "sent" and len(ok_calls) == 1
    assert r[nopush.id]["state"] == "failed" and r[nopush.id]["error"]
    assert r[broken.id]["state"] == "failed" and "relay said no" in r[broken.id]["error"]


async def test_validation(hass):
    phone, _ = add_phone(hass, "Pixel")
    manager = (await setup_integration(hass)).runtime_data
    for args in (
        ([phone.id], dt_util.utcnow() - timedelta(seconds=1)),
        ([phone.id], dt_util.utcnow() + timedelta(days=400)),
        (["not-a-device"], in_minutes(5)),
        ([], in_minutes(5)),
    ):
        try:
            manager.schedule(args[0], "", "x", args[1])
        except ServiceValidationError:
            continue
        raise AssertionError(f"accepted {args}")
    assert manager.notifications == {}


async def test_cancel(hass, freezer):
    phone, calls = add_phone(hass, "Pixel")
    manager = (await setup_integration(hass)).runtime_data
    nid = manager.schedule([phone.id], "", "x", in_minutes(5))
    manager.cancel(nid)
    await _advance(hass, freezer, 10)
    assert not calls and nid not in manager.notifications


async def test_cancel_errors(hass, freezer):
    phone, calls = add_phone(hass, "Pixel")
    manager = (await setup_integration(hass)).runtime_data
    with pytest.raises(ServiceValidationError) as exc:
        manager.cancel("0" * 12)
    assert exc.value.translation_key == "not_found"
    nid = manager.schedule([phone.id], "", "x", in_minutes(1))
    await _advance(hass, freezer, 2)
    with pytest.raises(ServiceValidationError) as exc:
        manager.cancel(nid)
    assert exc.value.translation_key == "not_scheduled"
    await manager.async_send(nid)  # already sent: a second send does nothing
    await manager.async_send("0" * 12)
    assert len(calls) == 1


async def test_device_removed_before_send(hass, freezer):
    phone, calls = add_phone(hass, "Pixel")
    manager = (await setup_integration(hass)).runtime_data
    nid = manager.schedule([phone.id], "", "x", in_minutes(1))
    dr.async_get(hass).async_remove_device(phone.id)
    await _advance(hass, freezer, 2)
    r = manager.notifications[nid]["recipients"][phone.id]
    assert not calls and r["state"] == "failed" and r["error"]


async def test_recovery_after_restart(hass, hass_storage, freezer):
    """Future notifications are re-armed; those that came due while HA was down are sent right away."""
    phone, calls = add_phone(hass, "Pixel")

    def _stored(nid, when):
        return {
            "id": nid,
            "title": "",
            "message": nid,
            "created_at": dt_util.utcnow().isoformat(),
            "scheduled_at": when.isoformat(),
            "sent_at": None,
            "status": "scheduled",
            "recipients": {
                phone.id: {
                    "key": "k" * 22,
                    "name": "Pixel",
                    "platform": "android",
                    "state": "scheduled",
                    "error": None,
                    "updated_at": dt_util.utcnow().isoformat(),
                }
            },
        }

    hass_storage[STORAGE_KEY] = {
        "version": 1,
        "key": STORAGE_KEY,
        "data": {
            "notifications": {
                "aaaaaaaaaaaa": _stored("aaaaaaaaaaaa", in_minutes(-30)),
                "bbbbbbbbbbbb": _stored("bbbbbbbbbbbb", in_minutes(30)),
            }
        },
    }
    await setup_integration(hass)
    assert [c.data["message"] for c in calls] == ["aaaaaaaaaaaa"]
    await _advance(hass, freezer, 31)
    assert [c.data["message"] for c in calls] == ["aaaaaaaaaaaa", "bbbbbbbbbbbb"]


async def test_persisted_and_reloaded(hass, hass_storage):
    phone, _ = add_phone(hass, "Pixel")
    entry = await setup_integration(hass)
    nid = entry.runtime_data.schedule([phone.id], "T", "x", in_minutes(30))
    assert await hass.config_entries.async_unload(entry.entry_id)
    with pytest.raises(ServiceValidationError) as err:
        await hass.services.async_call(DOMAIN, "cancel", {"notification_id": nid}, blocking=True)
    assert err.value.translation_key == "not_loaded"
    assert hass_storage[STORAGE_KEY]["data"]["notifications"][nid]["status"] == "scheduled"
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert entry.runtime_data.notifications[nid]["title"] == "T"


async def test_remove_entry_deletes_stored_data(hass, hass_storage):
    """Removing the integration deletes its notifications: added again, it sends nothing stale."""
    phone, calls = add_phone(hass, "Pixel")
    entry = await setup_integration(hass)
    entry.runtime_data.schedule([phone.id], "T", "x", in_minutes(30))
    await hass.async_block_till_done()
    assert await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()
    assert STORAGE_KEY not in hass_storage
    entry = await setup_integration(hass)
    assert entry.runtime_data.notifications == {}
    assert calls == []


async def test_unload_waits_for_send_in_flight(hass, hass_storage, freezer):
    """An unload during a send saves the send's result, not the half-done state."""
    phone, _ = add_phone(hass, "Pixel", push=False)
    release = asyncio.Event()

    async def _slow(_call) -> None:
        await release.wait()

    hass.services.async_register("notify", "mobile_app_pixel", _slow)
    entry = await setup_integration(hass)
    nid = entry.runtime_data.schedule([phone.id], "T", "x", in_minutes(1))
    freezer.tick(timedelta(minutes=2))
    async_fire_time_changed(hass)
    for _ in range(5):
        await asyncio.sleep(0)  # the send reaches the notify action and waits there

    unload = hass.async_create_task(hass.config_entries.async_unload(entry.entry_id))
    await asyncio.sleep(0)
    release.set()
    assert await unload
    saved = hass_storage[STORAGE_KEY]["data"]["notifications"][nid]
    assert saved["recipients"][phone.id]["state"] == "sent"


async def test_stopped_manager_never_saves_again(hass, hass_storage, freezer):
    """A send that outlives the unload wait must not overwrite the file the next manager owns."""
    entry = await setup_integration(hass)
    manager = entry.runtime_data
    assert await hass.config_entries.async_unload(entry.entry_id)
    saved = hass_storage[STORAGE_KEY]
    manager._changed()  # what a late send does when it finally returns
    freezer.tick(timedelta(seconds=5))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert hass_storage[STORAGE_KEY] is saved


async def test_history_purged(hass, freezer):
    phone, _ = add_phone(hass, "Pixel")
    manager = (await setup_integration(hass, {"history_days": 2})).runtime_data
    nid = manager.schedule([phone.id], "", "x", in_minutes(1))
    await _advance(hass, freezer, 2)
    await _advance(hass, freezer, 60 * 24)
    assert nid in manager.notifications
    await _advance(hass, freezer, 60 * 24 + 6 * 60)
    assert nid not in manager.notifications
