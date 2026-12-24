"""Companion app devices, read live from the device registry.

mobile_app is not imported: its notify services and config entries are enough, and they keep this module
independent of mobile_app's own (heavy) imports.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import device_registry as dr
from homeassistant.util import slugify

MOBILE_APP = "mobile_app"


@dataclass(frozen=True, slots=True)
class Device:
    id: str  # device registry id
    name: str
    platform: str  # "android" | "ios"
    service: str  # legacy notify action, without the "notify." domain
    push: bool  # the action exists: mobile_app registers it only for push-capable registrations

    def as_dict(self) -> dict[str, Any]:
        return {"id": self.id, "name": self.name, "platform": self.platform, "push": self.push}


def _platform(entry: ConfigEntry) -> str:
    # Same test core uses to pick the Apple push path (mobile_app/notify.py, MANUFACTURER_APPLE).
    return "ios" if entry.data.get("manufacturer") == "Apple" else "android"


def _service(entry: ConfigEntry) -> str:
    # Name built by the legacy notify platform: slugify(f"{prefix}_{target}"), target = registration device_name.
    return slugify(f"{MOBILE_APP}_{entry.data.get('device_name', '')}")


def _device(hass: HomeAssistant, entry: ConfigEntry, dev: dr.BaseDeviceEntry) -> Device:
    service = _service(entry)
    return Device(
        id=dev.id,
        name=dev.name_by_user or dev.name or entry.title,
        platform=_platform(entry),
        service=service,
        push=hass.services.has_service("notify", service),
    )


@callback
def list_devices(hass: HomeAssistant) -> list[Device]:
    reg = dr.async_get(hass)
    devices = [
        _device(hass, entry, dev)
        for entry in hass.config_entries.async_entries(MOBILE_APP)
        for dev in dr.async_entries_for_config_entry(reg, entry.entry_id)
    ]
    return sorted(devices, key=lambda d: d.name.casefold())


@callback
def get_device(hass: HomeAssistant, device_id: str) -> Device | None:
    dev, entry = dr.async_get_device_and_config_entry_for_domain(hass, device_id, domain=MOBILE_APP)
    if dev is None or entry is None:
        return None
    return _device(hass, entry, dev)


@callback
def device_id_for_registration(hass: HomeAssistant, registration_id: str) -> str | None:
    """Registry id of the device whose Companion app registration id is given (the device_id in app events)."""
    # Identifiers are unique only within a config entry: keep the device that mobile_app owns.
    devices = dr.async_get(hass).async_get_devices(identifiers={(MOBILE_APP, registration_id)})
    return next((dev.id for dev in devices if get_device(hass, dev.id)), None)
