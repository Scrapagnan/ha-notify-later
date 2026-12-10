"""Every language file matches en.json, so a new string cannot be forgotten."""

import json
import re
from pathlib import Path

import pytest

ROOT = Path(__file__).parent.parent
PANEL = ROOT / "frontend/src/i18n"
DIRS = [ROOT / "custom_components/notify_later/translations", PANEL]


def flat(data: dict, prefix: str = "") -> dict[str, object]:
    out = {}
    for k, v in data.items():
        out |= flat(v, f"{prefix}{k}.") if isinstance(v, dict) else {prefix + k: v}
    return out


def load(path: Path) -> dict[str, object]:
    return flat(json.loads(path.read_text(encoding="utf-8")))


@pytest.mark.parametrize(
    "path", [p for d in DIRS for p in sorted(d.glob("*.json"))], ids=lambda p: f"{p.parent.name}/{p.name}"
)
def test_matches_english(path: Path) -> None:
    en, other = load(path.parent / "en.json"), load(path)
    assert other.keys() == en.keys(), (
        f"missing: {sorted(en.keys() - other.keys())}, extra: {sorted(other.keys() - en.keys())}"
    )
    for key, text in other.items():
        assert isinstance(text, str) and text.strip(), f"{key} is empty"
        assert set(re.findall(r"{\w+}", text)) == set(re.findall(r"{\w+}", en[key])), f"{key}: placeholders differ"


def test_panel_languages_are_bundled() -> None:
    main = (ROOT / "frontend/src/main.js").read_text(encoding="utf-8")
    for path in PANEL.glob("*.json"):
        assert f'from "./i18n/{path.name}"' in main, f"{path.name} is not imported in main.js"
