"""quality_scale.yaml follows hassfest's schema.

hassfest only checks this file for core integrations, so the same checks run here.
The rule list comes from script/hassfest/quality_scale.py in home-assistant/core.
"""

import re
from pathlib import Path

import yaml

FILE = Path(__file__).parent.parent / "custom_components/notify_later/quality_scale.yaml"

RULES = [
    "action-setup",
    "appropriate-polling",
    "brands",
    "common-modules",
    "config-flow",
    "config-flow-test-coverage",
    "dependency-transparency",
    "docs-actions",
    "docs-conditions",
    "docs-high-level-description",
    "docs-installation-instructions",
    "docs-removal-instructions",
    "docs-triggers",
    "entity-event-setup",
    "entity-unique-id",
    "has-entity-name",
    "runtime-data",
    "test-before-configure",
    "test-before-setup",
    "unique-config-entry",
    "action-exceptions",
    "config-entry-unloading",
    "docs-configuration-parameters",
    "docs-installation-parameters",
    "entity-unavailable",
    "integration-owner",
    "log-when-unavailable",
    "parallel-updates",
    "reauthentication-flow",
    "test-coverage",
    "devices",
    "diagnostics",
    "discovery",
    "discovery-update-info",
    "docs-data-update",
    "docs-examples",
    "docs-known-limitations",
    "docs-supported-devices",
    "docs-supported-functions",
    "docs-troubleshooting",
    "docs-use-cases",
    "dynamic-devices",
    "entity-category",
    "entity-device-class",
    "entity-disabled-by-default",
    "entity-translations",
    "exception-translations",
    "icon-translations",
    "reconfiguration-flow",
    "repair-issues",
    "stale-devices",
    "async-dependency",
    "inject-websession",
    "strict-typing",
]

# Same pattern as hassfest: a comment that points to a pull request goes stale.
PULL_REQUEST = re.compile(
    r"github\.com/[\w.-]+/[\w.-]+/pull/\d+|[\w.-]+/[\w.-]+#\d+|\bPR\s*#?\d+|(?<![\w&/])#\d{3,}\b", re.IGNORECASE
)


def test_quality_scale() -> None:
    data = yaml.safe_load(FILE.read_text(encoding="utf-8"))
    assert data.keys() == {"rules"}, f"unexpected top-level keys: {sorted(data)}"
    rules = data["rules"]
    assert len(RULES) == 54
    assert rules.keys() == set(RULES), (
        f"missing: {sorted(set(RULES) - rules.keys())}, extra: {sorted(rules.keys() - set(RULES))}"
    )
    for name, value in rules.items():
        if isinstance(value, str):
            assert value in ("todo", "done"), f"{name}: {value!r}; exempt needs a comment"
            continue
        assert isinstance(value, dict), f"{name}: {value!r}"
        assert value.keys() == {"status", "comment"}, f"{name}: {sorted(value)}"
        assert value["status"] in ("todo", "done", "exempt"), f"{name}: {value['status']!r}"
        assert isinstance(value["comment"], str) and value["comment"].strip(), f"{name}: empty comment"
        assert not PULL_REQUEST.search(value["comment"]), f"{name}: comment refers to a pull request"
