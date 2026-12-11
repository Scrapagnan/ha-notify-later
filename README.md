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

## Use cases

- **Medication reminder**: "Take the antibiotic" in 8 hours, critical so it rings even with the phone on silent;
  the list shows whether it was opened.
- **Wake-up or shift start**: a loud notification at a fixed time on one or more phones, without touching their alarms.
- **Deadline**: "Pay the electricity bill" on the due date at 09:00, sent to everyone in the house; remove it from the
  phones once one of you has paid.
- **Follow-up from an automation**: the washing machine finishes, then 30 minutes later remind whoever is home to
  empty it, and cancel the reminder if the door has been opened in the meantime (see [Examples](#examples)).

## Supported devices

| | Supported |
|---|---|
| Android | ✅ Home Assistant Companion app |
| iOS / iPadOS | ✅ Home Assistant Companion app; critical alerts need the permission granted in the app |
| Anything else | ❌ not offered |

Only devices registered by the Companion app (the **Mobile App** integration, `mobile_app`) are listed, because only
their `notify.mobile_app_<device>` actions accept the data that makes a notification critical, tagged and trackable.
Other notify targets (email, Telegram, notify groups, `notify.send_message` entities) are not offered in the page
and are rejected by `notify_later.schedule`.

There is no minimum app version: a device works as long as its Companion app is logged in to this Home Assistant and
mobile_app has registered its push notify action. A device without push (app logged out, notifications disabled at
registration, mobile_app entry disabled) is listed but cannot be selected.

## Supported functions

- **Notify Later page** (sidebar, admins only): compose a notification, pick the recipients and the time, and follow
  every notification with its per-device status. Cancel scheduled ones, remove sent ones from the devices.
- **Notification page** (`/notify-later-ack/...`, hidden, every user): opened by a tap on the notification; shows its
  text and records it as opened.
- **Actions**: `notify_later.schedule`, `notify_later.cancel`, `notify_later.clear` (see [Actions](#actions)).
- **Tracking**, per device:

  | Status | Meaning |
  |---|---|
  | Scheduled | Waiting for its time. |
  | Sent | Handed to the Companion app's notify action. |
  | Opened | Tapped on the device. |
  | Dismissed | Swiped away (Android only). |
  | Removed remotely | Removed from the device by "Remove" or `notify_later.clear`. |
  | Failed | Not sent: the device was removed, cannot receive pushes, or its notify action raised an error. The reason is shown. |

- **Repair issues** for scheduled notifications whose device was removed or lost push.
- **Diagnostics** (Settings → Devices & services → Notify Later → ⋮ → Download diagnostics): options, counts per
  status, notifications without title and message, and the Companion app devices seen.

## Installation

### Prerequisites

- Home Assistant **2026.11** or later.
- The Home Assistant Companion app on at least one Android or iOS device, logged in to this Home Assistant, with
  notifications allowed. On iOS, also allow **Critical Alerts** for the app (iOS asks the first time; otherwise
  Settings → Notifications → Home Assistant).
- An administrator account to see the Notify Later page.

### From the Marketplace

1. Open **Settings → Marketplace** and search for **Notify Later**. Until the integration is in the catalog, use
   **Add from link** with `https://github.com/Scrapagnan/ha-notify-later`.
2. Install it and restart Home Assistant.
3. Go to **Settings → Devices & services → Add integration → Notify Later**.

### Manual

Copy `custom_components/notify_later` into your `config/custom_components/` folder, restart, then add the
integration as above.

### Setup parameters

None. The setup step asks for nothing: submit it and the Notify Later page appears in the sidebar. Only one entry
can be added. Recipients are picked per notification, not at setup; the settings below are in the options.

## Options

**Settings → Devices & services → Notify Later → Configure**. Changes apply right away.

| Option | Default | Range | Meaning |
|---|---|---|---|
| History (days) (`history_days`) | 30 | 1 to 365 | Sent notifications older than this are deleted, with their status. Scheduled ones are never deleted. |
| iOS critical alert volume (`ios_critical_volume`) | 1.0 | 0 to 1 | Volume of the critical alert sound on iOS. Critical alerts sound even in silent mode and Do Not Disturb. `0` is accepted and makes them silent, but then the push counts against the Companion app's daily push rate limit. Android ignores it: the sound follows the device's notification channel. |

## Actions

### `notify_later.schedule`

Schedules a critical notification.

| Field | Required | Description |
|---|---|---|
| `device_id` | yes | One or more Companion app devices (1 to 50). |
| `title` | no | Title, up to 200 characters. |
| `message` | yes | Text, up to 2000 characters. |
| `at` | one of `at`, `delay` | Date and time in Home Assistant's time zone, e.g. `"2026-12-24 08:00:00"`. |
| `delay` | one of `at`, `delay` | Time from now, e.g. `{hours: 3}` or `"00:30:00"`. |

Response: `{"id": "<notification id>"}`, needed by `cancel` and `clear`.

### `notify_later.cancel`

Cancels a scheduled notification before it is sent. Field: `notification_id` (required). No response.

### `notify_later.clear`

Removes a sent notification from the devices that still show it (status **Sent**). Field: `notification_id`
(required). Response: `{"requested": <number of devices asked to remove it>}`.

### Errors

The actions fail with a message, so an automation step stops there unless it has `continue_on_error: true`:

| Error | When |
|---|---|
| Give either a time or a delay, exactly one of the two. | `schedule` with both or neither. |
| The time must be in the future. / The time must be within one year. | `schedule` with an `at` outside that range. |
| Device … is not a Companion app device. | `schedule` with a `device_id` that is not a Companion app device. |
| Notification not found. | Unknown `notification_id`, already cancelled, or deleted by the history limit. |
| Only scheduled notifications can be cancelled. | `cancel` after the notification was sent. |
| Only sent notifications can be removed from devices. | `clear` before the notification was sent. |
| The notification could not be removed from any device. | `clear` where every device failed (removed or no push). |
| Notify Later is not set up. | The integration is not loaded. |
| Home Assistant's validation message | Invalid data: no devices or more than 50, title or message too long, empty message, `delay` over 366 days, malformed `notification_id`. |

## Examples

Remind someone in 8 hours:

```yaml
action: notify_later.schedule
data:
  device_id: 8c1f2d9e0a7b4c3d5e6f708192a3b4c5   # Settings → Devices, the device's page URL ends with it
  title: Medicine
  message: Take the antibiotic.
  delay: {hours: 8}
```

Schedule a reminder when the washing machine finishes, and cancel it if the door is opened first. The id is kept in
an `input_text` helper (create it in Settings → Devices & services → Helpers):

```yaml
automation:
  - alias: Laundry reminder
    triggers:
      - trigger: state
        entity_id: sensor.washing_machine_status
        to: finished
    actions:
      - action: notify_later.schedule
        data:
          device_id: [8c1f2d9e0a7b4c3d5e6f708192a3b4c5, 5a2e7f1b9c3d4e5f60718293a4b5c6d7]
          title: Laundry
          message: The washing machine finished 30 minutes ago.
          delay: {minutes: 30}
        response_variable: scheduled
      - action: input_text.set_value
        target: {entity_id: input_text.laundry_reminder}
        data: {value: "{{ scheduled.id }}"}

  - alias: Laundry reminder not needed
    triggers:
      - trigger: state
        entity_id: binary_sensor.washing_machine_door
        to: "on"
    conditions:
      - condition: template
        value_template: "{{ states('input_text.laundry_reminder') not in ('', 'unknown') }}"
    actions:
      - action: notify_later.cancel
        data:
          notification_id: "{{ states('input_text.laundry_reminder') }}"
        continue_on_error: true   # already sent: nothing to cancel
      - action: input_text.set_value
        target: {entity_id: input_text.laundry_reminder}
        data: {value: ""}
```

Wake-up on a fixed date, from a script that keeps the id in `input_text.wake_up`:

```yaml
sequence:
  - action: notify_later.schedule
    data:
      device_id: 8c1f2d9e0a7b4c3d5e6f708192a3b4c5
      title: Wake up
      message: Flight at 09:40.
      at: "2026-12-24 06:00:00"
    response_variable: scheduled
  - action: input_text.set_value
    target: {entity_id: input_text.wake_up}
    data: {value: "{{ scheduled.id }}"}
```

Then, from a dashboard button or another script, remove it from the phones that still show it:

```yaml
action: notify_later.clear
data:
  notification_id: "{{ states('input_text.wake_up') }}"
```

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

## Data updates

- **Sending**: each scheduled notification has its own timer for its exact time; nothing is polled. It is sent to
  all its devices at once and each device gets its own status.
- **After a restart**: future notifications are armed again. Those that came due while Home Assistant was down are
  sent as soon as it has finished starting, so they arrive late rather than never.
- **Devices**: the list follows the device registry and mobile_app's notify actions live; added, removed and renamed
  devices and lost push show up right away, with no restart.
- **Status**: *sent* is set when the notify action succeeds; *opened* when the link in the notification is opened;
  *dismissed* when the Android app reports the swipe (`mobile_app_notification_cleared`); *removed remotely* after
  a successful `clear_notification`. The page updates live.
- **History**: sent notifications older than the history option are deleted at startup and every 6 hours.
- **Storage**: everything is saved in `.storage/notify_later.data` about a second after each change, and on shutdown.

## Known limitations

| | Android | iOS |
|---|---|---|
| Opened (tap) | ✅ via the link | ✅ via the link (if "Confirm before opening URL" is on in the app, after confirming) |
| Dismissed (swipe away) | ✅ `mobile_app_notification_cleared` event | ❌ the app ignores dismissals: shown as "delivered, status unknown" |
| Remove from devices | ✅ `clear_notification` with the tag | ⚠️ may fail if the app has not been used recently ([home-assistant/iOS#4304](https://github.com/home-assistant/iOS/issues/4304)); only the latest critical alert with a tag is removed |
| Sound in silent mode | depends on the device's channel settings | ✅ critical alerts (if allowed for the app) |
| Failed | when the device has no push, no longer exists, or its notify action raises an error | same |

- **"Failed" is incomplete.** mobile_app's notify actions log push relay errors (rate limit, expired token) instead
  of raising them. Notify Later cannot see those errors, so such a notification still shows as **sent**. Check the
  Home Assistant log if a device never receives it.
- **"Critical" on Android** means high priority, which wakes the phone; it does not use the alarm stream, so Do Not
  Disturb and the channel's sound settings still apply.
- **No action buttons**, no images, no per-notification sound: every notification is the same kind.
- **Limits**: 50 devices per notification, title 200 characters, message 2000 characters, at most one year ahead.
- **Late, not lost**: a notification due while Home Assistant is down is sent when it starts again.
- **The page is for administrators.** Other users can only open the notifications they receive.
- **One entry** per Home Assistant instance.

## Troubleshooting

**A device is not in the list.** Only Companion app devices are listed. Check that the device appears under
Settings → Devices & services → Mobile App. A device added a moment ago shows up
without a restart; reload the page if it does not.

**A device is greyed out ("no push"), or a repair issue says it cannot receive notifications.** Its
`notify.mobile_app_<device>` action is missing: the Companion app is logged out, was reinstalled, or its Mobile App
entry is disabled. Log in again in the app (or enable the entry); the device becomes selectable right away. The
repair's fix instead removes the device from the scheduled notifications.

**The notification is not critical on iOS** (no sound in silent mode). Allow critical alerts: Settings →
Notifications → Home Assistant → Critical Alerts. Check that the iOS critical alert volume option is not `0`.

**The notification is silent on Android.** The sound follows the app's notification channel: in Android's settings
for the Home Assistant app, check the channel's sound and whether it may override Do Not Disturb.

**Status "failed".** The reason is shown under the status: the device was removed, could not receive pushes, or
its notify action raised an error when the notification came due.

**Status "sent" but nothing arrived.** The push relay refused it (often the daily rate limit, or an expired token
after a reinstall). Look in Settings → System → Logs for errors from `mobile_app`.

**Logs.** Settings → System → Logs. Notify Later logs a warning, with the device and the reason, for each failed
send or removal. To see what mobile_app and the push relay answer, add to `configuration.yaml`:

```yaml
logger:
  logs:
    homeassistant.components.mobile_app: debug
```

**Diagnostics.** Settings → Devices & services → Notify Later → ⋮ → **Download diagnostics**, and attach the file to
an [issue](https://github.com/Scrapagnan/ha-notify-later/issues). Titles and messages are left out.

## Removal

1. **Settings → Devices & services → Notify Later → ⋮ → Delete.**
   - The Notify Later page goes away. The actions stay until the restart in step 3 and fail with "Notify Later is not
     set up."
   - Scheduled notifications are deleted and will **not** be sent, not even if you add the integration again.
   - The history and the file `.storage/notify_later.data` are deleted. Its repair issues are removed.
   - Notifications already shown on the phones stay there until dismissed.
2. Uninstall it: **Settings → Marketplace → Notify Later → Remove**, or for a manual install delete
   `config/custom_components/notify_later`.
3. Restart Home Assistant.

## Languages

English, Italian and German. The panel follows the Home Assistant user language (exact match, then the base
language, e.g. `pt-BR` → `pt`, then English); a missing string falls back to English. Some labels (Cancel,
Remove, Loading, Title, Message) and the time units come from Home Assistant and the browser, so they are
translated in every language Home Assistant supports.

To add a language, copy both `en.json` files and translate them, keeping the same keys:

- `custom_components/notify_later/translations/<lang>.json`: setup, options, actions and errors;
- `frontend/src/i18n/<lang>.json`: the panel; also add it to `STRINGS` in `frontend/src/main.js` and rebuild.

`tests/test_translations.py` fails if a file has missing or extra keys.

## Quality scale

Notify Later meets every rule of the Home Assistant
[Integration Quality Scale](https://contributors.home-assistant.io/core/quality-scale/), from Bronze
to Platinum. A rule is either done or exempt because it does not apply. For example, the integration has no
entities or devices of its own, polls nothing and needs no login.
[`quality_scale.yaml`](custom_components/notify_later/quality_scale.yaml) gives the status of each rule and the
reason for each exemption, and CI checks it with hassfest.

`manifest.json` claims no tier and has no `quality_scale` key: the manifest docs reserve its `custom` value for
special cases.

## Development

- Backend tests: `docker build -f Dockerfile.test -t notify-later-test . && docker run --rm -v "$PWD:/app" notify-later-test python -m pytest`
- Coverage (CI fails below 95%): `docker run --rm -v "$PWD:/app" notify-later-test python -m pytest --cov=custom_components.notify_later --cov-report=term-missing --cov-fail-under=95`
- Lint: `ruff check . && ruff format --check .`
- Frontend: `cd frontend && npm ci && npm run build`. The bundle in `custom_components/notify_later/frontend/` is
  committed, and CI checks that it matches the source.

Design notes and sources: [docs/design.md](docs/design.md).

Icon: [Material Design Icons](https://pictogrammers.com/library/mdi/) `bell-ring` (Apache 2.0).
