"""Diagnostics: options, notification states and the Companion devices, without the text of the notifications.

Device names stay: they tell which phone fails. Error texts go: they are free-form and could quote the payload.
"""

from __future__ import annotations

from collections import Counter
from typing import Any

from homeassistant.components.diagnostics import async_redact_data
from homeassistant.core import HomeAssistant

from .devices import list_devices
from .manager import NotifyLaterConfigEntry

TO_REDACT = {"title", "message", "error"}


async def async_get_config_entry_diagnostics(hass: HomeAssistant, entry: NotifyLaterConfigEntry) -> dict[str, Any]:
    notifications = entry.runtime_data.snapshot()  # already without the ack keys
    return {
        "options": dict(entry.options),
        "notifications_by_status": Counter(n["status"] for n in notifications),
        "recipients_by_state": Counter(r["state"] for n in notifications for r in n["recipients"]),
        "notifications": async_redact_data(notifications, TO_REDACT),
        "devices": [{**d.as_dict(), "service": f"notify.{d.service}"} for d in list_devices(hass)],
    }
