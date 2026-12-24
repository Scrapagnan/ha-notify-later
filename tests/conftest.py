from datetime import timedelta

import pytest
from homeassistant.helpers import device_registry as dr
from homeassistant.util import dt as dt_util
from pytest_homeassistant.common import MockConfigEntry, async_mock_service

from custom_components.notify_later.const import DOMAIN


@pytest.fixture(autouse=True, scope="session")
def mock_bluetooth_adapters():
    """Replace the plugin's autouse mock: it patches habluetooth internals, which this integration never uses."""


@pytest.fixture(autouse=True)
def no_deprecated_ha_api(caplog):
    """Home Assistant only logs a custom integration's use of a deprecated API: make it a failure."""
    yield
    # Fixtures run integration code too, and HA reports each call site only once: read the setup phase as well.
    messages = [r.getMessage() for when in ("setup", "call") for r in caplog.get_records(when)]
    reports = [
        m
        for m in messages
        if "Detected that custom integration" in m or ("The deprecated " in m and f"from {DOMAIN}" in m)
    ]
    assert not reports, reports


def add_phone(hass, name: str, apple: bool = False, push: bool = True):
    """A Companion app registration as mobile_app leaves it: config entry, registry device, legacy notify action."""
    slug = name.lower().replace(" ", "_")
    entry = MockConfigEntry(
        domain="mobile_app",
        title=name,
        data={
            "device_name": name,
            "device_id": f"reg-{slug}",
            "webhook_id": f"hook-{slug}",
            "manufacturer": "Apple" if apple else "Google",
            "os_name": "iOS" if apple else "Android",
        },
    )
    entry.add_to_hass(hass)
    device = dr.async_get(hass).async_get_or_create(
        config_entry_id=entry.entry_id, identifiers={("mobile_app", f"reg-{slug}")}, name=name
    )
    calls = async_mock_service(hass, "notify", f"mobile_app_{slug}") if push else []
    return device, calls


async def setup_integration(hass, options=None) -> MockConfigEntry:
    entry = MockConfigEntry(domain=DOMAIN, options=options or {})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


def in_minutes(minutes: int):
    return dt_util.utcnow() + timedelta(minutes=minutes)
