# Notify Later

Schedule **critical** notifications to your Home Assistant Companion app devices (Android and iOS) from a
dedicated page in the sidebar, then follow what happened on each device.

![Compose](docs/images/panel-compose.jpg)

## Features

- **Notify Later** page in the sidebar, admins only, registered by the integration itself (no `panel_custom` in
  `configuration.yaml`).
- Recipients: one checkbox per Companion app device, read live from the device registry. Added, removed and
  renamed devices show up right away, with no restart.
- When: in X minutes, hours or days, or at a date and time in Home Assistant's time zone. Past times are rejected.
- Every notification is **critical** and has **no action buttons**.
- Per-device status: scheduled, sent, opened, dismissed (Android), removed remotely, failed.
- Cancel a notification before it is sent, or remove a sent one from the devices still showing it.
- A repair issue (Settings → System → Repairs) warns when scheduled notifications target a device that was removed or
  cannot receive pushes (Companion app logged out). Its fix removes the device from them.
- Stored in `.storage/notify_later.data`. Future notifications survive restarts; notifications that came due while
  Home Assistant was down are sent as soon as it starts.
- Sent notifications are kept for a configurable number of days (default 30), then deleted.
- Actions for automations: `notify_later.schedule`, `notify_later.cancel`, `notify_later.clear`.

![Status per device](docs/images/panel-list.jpg)

<img src="docs/images/panel-mobile.jpg" alt="Mobile layout" width="320">

## Installation

Requires Home Assistant **2026.11** or later and the Companion app on at least one device.

### From the Marketplace

1. Open **Settings → Marketplace** and search for **Notify Later**. Until the integration is in the catalog, use
   **Add from link** with `https://github.com/Scrapagnan/ha-notify-later`.
2. Install it and restart Home Assistant.
3. Go to **Settings → Devices & services → Add integration → Notify Later**.

### Manual

Copy `custom_components/notify_later` into your `config/custom_components/` folder, restart, then add the
integration as above.

## Options

**Settings → Devices & services → Notify Later → Configure**:

| Option | Default | Meaning |
|---|---|---|
| History (days) | 30 | Sent notifications older than this are deleted. |
| iOS critical alert volume | 1.0 | 0 to 1. Critical alerts sound even in silent mode and Do Not Disturb. `0` is accepted and makes them silent, but then the push counts against the daily push rate limit. |

## How it works

Notifications go out through the `notify.mobile_app_<device>` actions, worked out from the device registry.
mobile_app's notify entities (`notify.send_message`) only take a message and a title, so they cannot carry the
`data` that makes a notification critical, tagged and trackable.

Each notification has a unique tag, `notify_later_<id>`.

| | Android | iOS |
|---|---|---|
| Critical | `priority: high`, `ttl: 0` (no `alarm_stream` channel) | `push: interruption-level: critical`, `sound: {critical: 1, volume}` |
| Tap | `clickAction` → `/notify-later-ack/<id>/<key>` | `url` → `/notify-later-ack/<id>/<key>` |

A tap opens a page in the Home Assistant app that shows the notification and records it as **opened**. That page is
hidden from the sidebar and open to every user: the random key in the link, unique to each recipient, is what
authorizes it.

## Platform limits

| | Android | iOS |
|---|---|---|
| Opened (tap) | ✅ via the link | ✅ via the link (if "Confirm before opening URL" is on in the app, after confirming) |
| Dismissed (swipe away) | ✅ `mobile_app_notification_cleared` event | ❌ the app ignores dismissals: shown as "delivered, status unknown" |
| Remove from devices | ✅ `clear_notification` with the tag | ⚠️ may fail if the app has not been used recently ([home-assistant/iOS#4304](https://github.com/home-assistant/iOS/issues/4304)); only the latest critical alert with a tag is removed |
| Sound in silent mode | depends on the device's channel settings | ✅ critical alerts (if allowed for the app) |
| Failed | only when the device has no push or no longer exists | same |

**About "failed":** mobile_app's notify actions log push relay errors (rate limit, expired token) instead of raising
them. Notify Later cannot see those errors, so such a notification still shows as **sent**. Check the Home Assistant
log if a device never receives it.

## Actions

```yaml
action: notify_later.schedule
data:
  device_id: [8c1f..., 5a2e...]   # Companion app devices
  title: Bins
  message: Put the recycling bin out tonight.
  delay: {hours: 3}               # or: at: "2026-12-24 08:00:00"
response_variable: scheduled      # {"id": "..."}
```

`notify_later.cancel` and `notify_later.clear` take `notification_id`.

## Languages

English, Italian and German. The panel follows the Home Assistant user language (exact match, then the base
language, e.g. `pt-BR` → `pt`, then English); a missing string falls back to English. Some labels (Cancel,
Remove, Loading, Title, Message) and the time units come from Home Assistant and the browser, so they are
translated in every language Home Assistant supports.

To add a language, copy both `en.json` files and translate them, keeping the same keys:

- `custom_components/notify_later/translations/<lang>.json`: setup, options, actions and errors;
- `frontend/src/i18n/<lang>.json`: the panel; also add it to `STRINGS` in `frontend/src/main.js` and rebuild.

`tests/test_translations.py` fails if a file has missing or extra keys.

## Development

- Backend tests: `docker build -f Dockerfile.test -t notify-later-test . && docker run --rm -v "$PWD:/app" notify-later-test python -m pytest`
- Coverage (CI fails below 95%): `docker run --rm -v "$PWD:/app" notify-later-test python -m pytest --cov=custom_components.notify_later --cov-report=term-missing --cov-fail-under=95`
- Lint: `ruff check . && ruff format --check .`
- Frontend: `cd frontend && npm ci && npm run build`. The bundle in `custom_components/notify_later/frontend/` is
  committed, and CI checks that it matches the source.

Design notes and sources: [docs/design.md](docs/design.md).

Icon: [Material Design Icons](https://pictogrammers.com/library/mdi/) `bell-ring` (Apache 2.0).
