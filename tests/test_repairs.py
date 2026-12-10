"""Repair issues: one per unreachable device with scheduled notifications, and the fix flow that drops it."""

from homeassistant.components.repairs import repairs_flow_manager
from homeassistant.const import EVENT_HOMEASSISTANT_STARTED
from homeassistant.core import CoreState
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import issue_registry as ir
from homeassistant.setup import async_setup_component
from pytest_homeassistant_custom_component.common import async_mock_service

from custom_components.notify_later.const import DOMAIN

from .conftest import add_phone, in_minutes, setup_integration


def _issues(hass) -> dict[str, ir.IssueEntry]:
    return {issue_id: i for (domain, issue_id), i in ir.async_get(hass).issues.items() if domain == DOMAIN}


async def test_no_push_issue_follows_the_device(hass):
    pixel, _ = add_phone(hass, "Pixel")
    ghost, _ = add_phone(hass, "Ghost", push=False)
    manager = (await setup_integration(hass)).runtime_data
    manager.schedule([pixel.id, ghost.id], "T", "M", in_minutes(5))
    manager.schedule([ghost.id], "T", "M", in_minutes(6))
    await hass.async_block_till_done()

    issue = _issues(hass)[f"unreachable_{ghost.id}"]
    assert len(_issues(hass)) == 1
    assert issue.translation_key == "no_push" and issue.is_fixable
    assert issue.translation_placeholders == {"device": "Ghost", "count": "2", "service": "notify.mobile_app_ghost"}
    assert issue.data == {"device_id": ghost.id}

    # The app logs in again: mobile_app registers the notify action.
    async_mock_service(hass, "notify", "mobile_app_ghost")
    await hass.async_block_till_done()
    assert not _issues(hass)


async def test_removed_device_issue_goes_with_its_notifications(hass):
    pixel, _ = add_phone(hass, "Pixel")
    manager = (await setup_integration(hass)).runtime_data
    nid = manager.schedule([pixel.id], "T", "M", in_minutes(5))
    dr.async_get(hass).async_remove_device(pixel.id)
    await hass.async_block_till_done()

    issue = _issues(hass)[f"unreachable_{pixel.id}"]
    assert issue.translation_key == "device_removed"
    assert issue.translation_placeholders == {"device": "Pixel", "count": "1"}

    manager.cancel(nid)
    assert not _issues(hass)


async def test_fix_flow_drops_the_device(hass):
    assert await async_setup_component(hass, "repairs", {})
    pixel, _ = add_phone(hass, "Pixel")
    ghost, _ = add_phone(hass, "Ghost", push=False)
    manager = (await setup_integration(hass)).runtime_data
    shared = manager.schedule([pixel.id, ghost.id], "T", "M", in_minutes(5))
    alone = manager.schedule([ghost.id], "T", "M", in_minutes(6))

    flows = repairs_flow_manager(hass)
    result = await flows.async_init(DOMAIN, data={"issue_id": f"unreachable_{ghost.id}"})
    assert result["step_id"] == "confirm"
    result = await flows.async_configure(result["flow_id"], {})
    assert result["type"] == "create_entry"

    assert list(manager.notifications[shared]["recipients"]) == [pixel.id]
    assert alone not in manager.notifications
    assert not _issues(hass)


async def test_waits_for_start_and_clears_on_unload(hass):
    hass.set_state(CoreState.not_running)
    ghost, _ = add_phone(hass, "Ghost", push=False)
    entry = await setup_integration(hass)
    entry.runtime_data.schedule([ghost.id], "T", "M", in_minutes(5))
    await hass.async_block_till_done()
    assert not _issues(hass)  # mobile_app may still be registering its notify actions

    hass.bus.async_fire(EVENT_HOMEASSISTANT_STARTED)
    await hass.async_block_till_done()
    assert _issues(hass)

    assert await hass.config_entries.async_unload(entry.entry_id)
    assert not _issues(hass)


async def test_fix_flow_keeps_a_device_that_came_back(hass):
    assert await async_setup_component(hass, "repairs", {})
    ghost, _ = add_phone(hass, "Ghost", push=False)
    manager = (await setup_integration(hass)).runtime_data
    nid = manager.schedule([ghost.id], "T", "M", in_minutes(5))

    flows = repairs_flow_manager(hass)
    result = await flows.async_init(DOMAIN, data={"issue_id": f"unreachable_{ghost.id}"})
    async_mock_service(hass, "notify", "mobile_app_ghost")  # the app logs in while the dialog is open
    await hass.async_block_till_done()
    result = await flows.async_configure(result["flow_id"], {})
    assert result["type"] == "create_entry"
    assert list(manager.notifications[nid]["recipients"]) == [ghost.id]
