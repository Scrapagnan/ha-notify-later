from datetime import timedelta

from homeassistant.components.diagnostics import REDACTED
from pytest_homeassistant_custom_component.common import async_fire_time_changed
from pytest_homeassistant_custom_component.components.diagnostics import get_diagnostics_for_config_entry

from .conftest import add_phone, in_minutes, setup_integration


async def test_diagnostics(hass, hass_client, freezer):
    pixel, _ = add_phone(hass, "Pixel")
    iphone, _ = add_phone(hass, "iPhone", apple=True, push=False)
    entry = await setup_integration(hass, {"history_days": 7})
    manager = entry.runtime_data
    sent = manager.schedule([pixel.id, iphone.id], "Secret title", "Secret message", in_minutes(1))
    freezer.tick(timedelta(minutes=2))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    manager.schedule([pixel.id], "", "Later", in_minutes(10))

    diag = await get_diagnostics_for_config_entry(hass, hass_client, entry)

    assert diag["options"] == {"history_days": 7}
    assert diag["notifications_by_status"] == {"sent": 1, "scheduled": 1}
    assert diag["recipients_by_state"] == {"sent": 1, "failed": 1, "scheduled": 1}
    assert "Secret" not in str(diag) and "Later" not in str(diag)
    keys = [r["key"] for n in manager.notifications.values() for r in n["recipients"].values()]
    assert keys and not any(k in str(diag) for k in keys)  # ack keys never leave the manager
    n = next(n for n in diag["notifications"] if n["id"] == sent)
    assert n["title"] == n["message"] == REDACTED
    assert {r["name"]: r["state"] for r in n["recipients"]} == {"Pixel": "sent", "iPhone": "failed"}
    assert {r["name"]: r["error"] for r in n["recipients"]} == {"Pixel": None, "iPhone": REDACTED}
    assert diag["devices"] == [
        {"id": iphone.id, "name": "iPhone", "platform": "ios", "push": False, "service": "notify.mobile_app_iphone"},
        {"id": pixel.id, "name": "Pixel", "platform": "android", "push": True, "service": "notify.mobile_app_pixel"},
    ]
