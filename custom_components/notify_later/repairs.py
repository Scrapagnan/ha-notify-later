"""Fix flow for unreachable devices: take the device off the scheduled notifications."""

from __future__ import annotations

from homeassistant.components.repairs import ConfirmRepairFlow, RepairsFlow, RepairsFlowResult
from homeassistant.core import HomeAssistant
from homeassistant.helpers import issue_registry as ir

from .const import DOMAIN
from .manager import loaded_manager


class DropDeviceFlow(ConfirmRepairFlow):
    def __init__(self, device_id: str) -> None:
        self.device_id = device_id

    async def async_step_confirm(self, user_input: dict[str, str] | None = None) -> RepairsFlowResult:
        # The issue is gone if the device became reachable while the dialog was open: then nothing is dropped.
        # Issues exist only while the entry is loaded: async_stop deletes them.
        if (
            user_input is not None
            and ir.async_get(self.hass).async_get_issue(DOMAIN, self.issue_id) is not None
            and (manager := loaded_manager(self.hass)) is not None
        ):
            manager.drop_device(self.device_id)
        return await super().async_step_confirm(user_input)


async def async_create_fix_flow(
    hass: HomeAssistant, issue_id: str, data: dict[str, str | int | float | None] | None
) -> RepairsFlow:
    return DropDeviceFlow(str((data or {})["device_id"]))
