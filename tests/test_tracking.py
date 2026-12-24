"""Per-device tracking: ack (opened), Android cleared event (dismissed), remote clear."""

import asyncio
from datetime import timedelta

import pytest
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers import device_registry as dr
from pytest_homeassistant.common import MockConfigEntry, async_fire_time_changed

from custom_components.notify_later.const import DOMAIN

from .conftest import add_phone, in_minutes, setup_integration


@pytest.fixture
async def sent(hass, freezer):
    pixel, pixel_calls = add_phone(hass, "Pixel")
    iphone, iphone_calls = add_phone(hass, "iPhone", apple=True)
    manager = (await setup_integration(hass)).runtime_data
    nid = manager.schedule([pixel.id, iphone.id], "T", "M", in_minutes(1))
    freezer.tick(timedelta(minutes=2))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    return manager, nid, pixel, iphone, pixel_calls, iphone_calls


def _state(manager, nid, device):
    return manager.notifications[nid]["recipients"][device.id]["state"]


async def test_ack_marks_opened(hass, sent):
    manager, nid, pixel, iphone, *_ = sent
    key = manager.notifications[nid]["recipients"][iphone.id]["key"]
    result = manager.ack(nid, key)
    assert result["title"] == "T" and result["message"] == "M" and result["device"] == "iPhone"
    assert _state(manager, nid, iphone) == "opened"
    assert _state(manager, nid, pixel) == "sent"
    with pytest.raises(ServiceValidationError):
        manager.ack(nid, "wrong-key-wrong-key")


async def test_android_cleared_event_marks_dismissed(hass, sent):
    manager, nid, pixel, iphone, *_ = sent
    # Payload as the Android app sends it: the notification data plus its own registration id as device_id.
    hass.bus.async_fire(
        "mobile_app_notification_cleared",
        {"message": "M", "tag": f"notify_later_{nid}", "device_id": "reg-pixel", "server_id": "1"},
    )
    hass.bus.async_fire("mobile_app_notification_cleared", {"tag": "other", "device_id": "reg-iphone"})
    await hass.async_block_till_done()
    assert _state(manager, nid, pixel) == "dismissed"
    assert _state(manager, nid, iphone) == "sent"
    # Final: a later tap does not reopen it.
    manager.ack(nid, manager.notifications[nid]["recipients"][pixel.id]["key"])
    assert _state(manager, nid, pixel) == "dismissed"


async def test_clear_skips_opened_devices(hass, sent):
    manager, nid, pixel, iphone, pixel_calls, iphone_calls = sent
    manager.ack(nid, manager.notifications[nid]["recipients"][pixel.id]["key"])
    assert await manager.async_clear(nid) == 1
    assert len(pixel_calls) == 1
    assert iphone_calls[-1].data == {
        "message": "clear_notification",
        "data": {"tag": f"notify_later_{nid}", "priority": "high", "ttl": 0},
    }
    assert _state(manager, nid, iphone) == "cleared_remotely"
    assert _state(manager, nid, pixel) == "opened"


async def test_clear_raises_when_every_device_fails(hass, sent):
    manager, nid, pixel, iphone, *_ = sent
    hass.services.async_remove("notify", "mobile_app_pixel")
    hass.services.async_remove("notify", "mobile_app_iphone")
    with pytest.raises(HomeAssistantError) as exc:
        await manager.async_clear(nid)
    assert exc.value.translation_key == "clear_failed"
    recipients = manager.notifications[nid]["recipients"]
    assert "notify.mobile_app_pixel" in recipients[pixel.id]["error"]
    assert _state(manager, nid, pixel) == "sent"


async def test_clear_skips_removed_device(hass, sent):
    manager, nid, pixel, iphone, *_ = sent
    dr.async_get(hass).async_remove_device(pixel.id)
    assert await manager.async_clear(nid) == 1
    assert _state(manager, nid, pixel) == "sent" and manager.notifications[nid]["recipients"][pixel.id]["error"]
    assert _state(manager, nid, iphone) == "cleared_remotely"


async def test_cleared_event_from_unknown_registration_is_ignored(hass, sent):
    manager, nid, pixel, *_ = sent
    add_phone(hass, "Tablet")  # known registration, not a recipient
    for data in (
        {"tag": f"notify_later_{nid}", "device_id": "reg-unknown"},
        {"tag": f"notify_later_{nid}"},
        {"tag": f"notify_later_{nid}", "device_id": "reg-tablet"},
    ):
        hass.bus.async_fire("mobile_app_notification_cleared", data)
    await hass.async_block_till_done()
    assert _state(manager, nid, pixel) == "sent"


async def test_unload_does_not_wait_for_the_caller_of_clear(hass, sent):
    """An unload waits for a clear in flight, not for the script that called it and then went on waiting."""
    manager, nid, *_ = sent
    entry = hass.config_entries.async_entries(DOMAIN)[0]
    release, resume = asyncio.Event(), asyncio.Event()

    async def _slow(_call) -> None:
        await release.wait()

    hass.services.async_register("notify", "mobile_app_pixel", _slow)

    async def _script() -> None:
        await manager.async_clear(nid)
        await resume.wait()

    script = hass.async_create_task(_script())
    for _ in range(5):
        await asyncio.sleep(0)
    unload = hass.async_create_task(hass.config_entries.async_unload(entry.entry_id))
    for _ in range(5):
        await asyncio.sleep(0)
    release.set()
    for _ in range(20):
        await asyncio.sleep(0)
    assert unload.done() and unload.result()
    resume.set()
    await script


async def test_cleared_event_ignores_a_foreign_device_with_the_same_identifier(hass, freezer):
    other = MockConfigEntry(domain="other")
    other.add_to_hass(hass)
    dr.async_get(hass).async_get_or_create(
        config_entry_id=other.entry_id, identifiers={("mobile_app", "reg-pixel")}, name="Other"
    )
    pixel, _ = add_phone(hass, "Pixel")
    manager = (await setup_integration(hass)).runtime_data
    nid = manager.schedule([pixel.id], "T", "M", in_minutes(1))
    freezer.tick(timedelta(minutes=2))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    hass.bus.async_fire("mobile_app_notification_cleared", {"tag": f"notify_later_{nid}", "device_id": "reg-pixel"})
    await hass.async_block_till_done()
    assert _state(manager, nid, pixel) == "dismissed"
