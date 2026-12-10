"""Every language file has exactly the keys of en.json, so a new string cannot be forgotten."""

import json
from pathlib import Path

import pytest

ROOT = Path(__file__).parent.parent
DIRS = [ROOT / "custom_components/notify_later/translations", ROOT / "frontend/src/i18n"]


def keys(data: dict, prefix: str = "") -> set[str]:
    out = set()
    for k, v in data.items():
        out |= keys(v, f"{prefix}{k}.") if isinstance(v, dict) else {prefix + k}
    return out


@pytest.mark.parametrize(
    "path", [p for d in DIRS for p in sorted(d.glob("*.json"))], ids=lambda p: f"{p.parent.name}/{p.name}"
)
def test_same_keys_as_english(path: Path) -> None:
    en = keys(json.loads((path.parent / "en.json").read_text(encoding="utf-8")))
    other = keys(json.loads(path.read_text(encoding="utf-8")))
    assert other == en, f"missing: {sorted(en - other)}, extra: {sorted(other - en)}"
