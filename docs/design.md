# Notify Later — design

Stato: **approvato** (2026-12-10), con due pannelli. Target: Home Assistant ≥ 2026.11.0.

## 1. Fonti consultate

| # | Fonte | Usata per |
|---|-------|-----------|
| D1 | developers.home-assistant (Context7 `/home-assistant/developers.home-assistant`): `docs/integration_listen_events.md` | `async_track_point_in_utc_time` |
| D2 | idem, blog `2025-11-25-storage-helper-opt-in-serialize-in-executor.md`, `2022-07-08-generic-store.md` | `Store[T]`, `async_delay_save`, serializzazione nel loop |
| D3 | idem, `docs/auth_permissions.md`, `docs/frontend/extending/websocket-api.md` | comandi websocket, `@require_admin` |
| D4 | idem, `docs/frontend/custom-ui/creating-custom-panels.md`, blog `2021-01-29-custom-integration-changes.md`, `2026-07-31-frontend-component-updates-2026.8.md` | pannello custom, `async_register_static_paths`, `handle_safe_area` |
| D5 | idem, blog `2026-07-21-device-registry-single-config-entry.md`, `2026-08-19-device-registry-websocket-api-changes.md` | `EVENT_DEVICE_REGISTRY_UPDATED` (un device = un config entry; perdita entry = `remove`) |
| D6 | idem, `docs/core/integration/options_flow.md`, `docs/creating_integration_manifest.md` | `OptionsFlowWithReload`, `single_config_entry` |
| D7 | idem, `docs/core/integration-quality-scale/rules/action-setup.md`, `docs/dev_101_services.md` | servizi in `async_setup`, `ServiceValidationError`, `SupportsResponse` |
| D8 | idem, blog `2026-09-30-probatio-validation-engine.md` | dal 2026.9 la validazione è Probatio; `import voluptuous as vol` resta valido (alias) |
| H1 | home-assistant.io (Context7 `/home-assistant/home-assistant.io`): `_actions/notify.send_message.markdown`, `_posts/2026-05-06-release-20265.markdown` | entità notify mobile_app (dal 2026.5) |
| C1 | core `homeassistant/components/mobile_app/notify.py` @d2fb4ba (L78-127, L146-156, L193-275) | entità senza `data`; action legacy; gestione errori |
| C2 | core `homeassistant/components/notify/legacy.py` L127, L283; `notify/const.py` L65-73 | nome servizio `mobile_app_<slugify(device_name)>`, `data` ammesso |
| C3 | core `mobile_app/__init__.py` L200-217, `util.py` L69-78, `webhook.py` L317-333 | device registry ↔ config entry ↔ webhook_id; `fire_event` non aggiunge dati |
| A1 | Companion docs `notifications/basic.md` (L59-67, L134, L151, L160-164), `cleared.md` L8, `critical.md` L65-96, L121-143, `commands.md` L21-34 | comportamento documentato |
| A2 | android @866392a `MessagingManager.kt` (L427-430, L1488-1493, L1583-1586, L2035-2078), `NotificationFunctions.kt` (L260-289), `NotificationDeleteReceiver.kt` L60, `IntegrationRepositoryImpl.kt` L316-325, `WebsocketManager.kt` L249-275 | clickAction, cleared, clear_notification |
| A3 | relay `home-assistant/mobile-apps-fcm-push` `functions/android.js` L40-185, `functions/ios.js` L98-111, L126-127, L231-233, L274-283 | cosa arriva davvero al telefono |
| I1 | iOS @b5588fe `NotificationManager.swift` L337-377, `UNNotificationContent+Additions.swift` L55-66, `ConnectionInfo+WebView.swift` L55-67, `NotificationsCommandManager.swift` L110-116, `LocalPushEvent.swift` L105-195, `HAAPI.swift` L896-992 | url al tocco, dismiss ignorato, clear |
| I2 | home-assistant/iOS#4304 (aperta) | clear_notification inaffidabile su iOS a telefono inattivo |
| P1 | Apple, "Generating a remote notification" (sound dictionary) | `volume` 0…1, 0 = silenzioso |
| M1 | Release 2026.11 "Welcome to the Marketplace"; contributors.home-assistant.io `marketplace/guides/{integrations,releases,catalog}`, `marketplace/reference/{hacs-json,validation,repository-structure}`, `core/integrations/{manifest,brands}` | requisiti di pubblicazione |
| R1 | `Scrapagnan/ha-diet` (v0.5.7), `Scrapagnan/SP108E_HA` (0.4.2) | convenzioni repo |

## 2. Punti in cui le fonti contraddicono o precisano il prompt — **serve una tua decisione**

1. **Pannello solo admin vs. ack dal telefono.** Il tocco apre `/notify-later/ack/...` con l'utente HA del telefono. Se quell'utente non è admin, un pannello con `require_admin=True` non si apre e l'ack si perde.
   **Proposta:** due pannelli. `notify-later`: admin, in sidebar. `notify-later-ack`: per tutti, senza `sidebar_title`, quindi fuori dalla sidebar, e mostra solo la notifica. La route diventa `/notify-later-ack/<notification_id>/<device_key>`.
   Il comando websocket di ack è aperto a ogni utente autenticato. È protetto da `device_key`, un token casuale per destinatario (`secrets.token_urlsafe(16)`): chi non ha il link non può fare ack e non legge nulla.
   Alternativa: tengo la route `/notify-later/ack/...` come chiesto, ma l'ack funziona solo per gli utenti admin.
2. **Android "critica" = `priority: high` + `ttl: 0`.** Lo dice la doc (A1 `critical.md` L94-96). Il relay però scarta `ttl: 0`: `if (req.body.data.ttl)` vale falso per 0 (A3 `android.js` L40-42). Conta solo `priority: high`, cioè la priorità FCM che sveglia il telefono dal Doze. L'app Android non ha un concetto di "critica". Invio comunque entrambi i campi, come da doc.
   `clear_notification` funziona su qualsiasi notifica Android con `tag` (A2 L427-430). Senza `tag` l'app mostra una notifica con testo "clear_notification": il tag sarà quindi sempre presente.
3. **iOS `volume: 0`.** È accettato: Apple (P1) dice "0 (silent)" e il relay lo lascia passare. Due effetti però:
   - la notifica arriva come critica ma **senza suono**;
   - il relay esenta dal limite giornaliero di push solo se `critical && volume > 0` (A3 `ios.js` L281-283), quindi con volume 0 la push **consuma il rate limit**.

   Opzione `ios_critical_volume`: 0.0–1.0, passo 0.05, default 1.0, con questo avviso nella descrizione.
4. **iOS, critiche e tag.** "Le critiche ignorano la sostituzione per tag" e "clear rimuove solo l'ultima critica del tag" sono nella doc (A1 L134, L164). Nel codice dell'app non c'è nulla di specifico (I1): è comportamento di iOS/APNs, non verificabile nel sorgente. Lo riporto come da doc. Nessun impatto: ogni notifica ha un tag unico e non viene mai sostituita.
5. **Lo stato `failed` non può essere completo.** L'action legacy `notify.mobile_app_*` cattura gli errori del relay (rate limit, token scaduto, HTTP) e li scrive **solo nel log** (C1 L266-274). Solleva eccezione solo se il dispositivo non ha né push remoto né canale locale (C1 L243-255).
   Quindi `failed` copre: dispositivo rimosso, dispositivo senza push, servizio inesistente, eccezioni. Un errore del relay risulterà `sent`. README e UI lo dicono.
   L'entità notify solleva gli errori, ma non accetta `data`: punto 6.
6. **`notify.send_message` non supporta `data`.** Le entità notify di mobile_app esistono dal 2026.5 (H1), ma `MobileAppNotifyEntity.async_send_message(message, title)` non ha `data` e lo schema di `notify.send_message` accetta solo `message`/`title` (C1 L78-127). Senza `data` non si possono passare tag, clickAction, url o push.
   → **Uso le action legacy**, come previsto dal prompt.
7. **Il repo privato non è installabile dal Marketplace.** Il Marketplace legge solo repo pubblici (M1, guida catalog). Lo sviluppo da privato va bene; per installarlo, anche "Add from link", serve il repo pubblico.

8. **`mdi:bell-clock` non esiste** (né in MDI 7.4.47 né nel frontend di HA 2026.12.1). Decisione: `mdi:bell-ring`.

## 3. Architettura

```
custom_components/notify_later/
  __init__.py        setup, pannelli, static path, listener (registry, evento cleared), timer
  config_flow.py     flow utente (istanza singola) + OptionsFlowWithReload
  const.py
  devices.py         lettura device registry → elenco dispositivi mobile_app
  manager.py         modello, Store, scheduler, invio, transizioni di stato
  websocket.py       comandi WS + subscription
  services.yaml, translations/{en,it}.json
  brand/icon.png     (richiesto dal check "brands" dell'action HACS, M1)
  frontend/notify-later-panel.js   bundle Lit (generato, committato)
frontend/            sorgente Lit + package.json + esbuild (fuori dalla cartella installata)
tests/
.github/workflows/validate.yml   pytest + ruff + hassfest + hacs/action
hacs.json, README.md, pyproject.toml, requirements_test.txt
```

### manifest.json
`domain`, `name` e poi le altre chiavi in ordine alfabetico (hassfest, M1):

```json
{
  "domain": "notify_later",
  "name": "Notify Later",
  "after_dependencies": ["mobile_app"],
  "codeowners": ["@Scrapagnan"],
  "config_flow": true,
  "dependencies": ["frontend", "http", "panel_custom", "websocket_api"],
  "documentation": "https://github.com/Scrapagnan/ha-notify-later",
  "integration_type": "service",
  "iot_class": "local_push",
  "issue_tracker": "https://github.com/Scrapagnan/ha-notify-later/issues",
  "single_config_entry": true,
  "version": "0.1.0"
}
```

- `after_dependencies` e non `dependencies` per mobile_app: non forzo il caricamento di mobile_app; se manca, l'elenco dispositivi è vuoto.
- `hacs.json`: `{"name": "Notify Later", "homeassistant": "2026.11.0"}`.
- Tag di release `v0.1.0`, come ha-diet.

### Dispositivi (`devices.py`)
- Sorgente: `dr.async_get(hass)`. Per ogni config entry di dominio `mobile_app`, prendo i device con `async_entries_for_config_entry`.
- Per ogni device espongo:
  - `device_id`: id del device registry, chiave stabile salvata nello Store;
  - `name`: `name_by_user or name`;
  - `platform`: `android`/`ios` da `entry.data["os_name"]`, con fallback `manufacturer == "Apple"`, lo stesso test che usa core (C1 L262);
  - `push`: l'action `notify.mobile_app_<nome>` esiste. mobile_app la registra solo per le registrazioni con push (`push_registrations`, C1 L146-156), quindi è la stessa verità senza importare mobile_app. Se manca, la checkbox è disabilitata con una nota.
- Aggiornamento live:
  - `hass.bus.async_listen(EVENT_DEVICE_REGISTRY_UPDATED)` filtrato su device mobile_app; con un `remove` il device non è più nel registry e basta rileggere;
  - `EVENT_SERVICE_REGISTERED`/`EVENT_SERVICE_REMOVED` del dominio `notify`, per le nuove registrazioni e la disponibilità push.

  Entrambi notificano i subscriber WS. Niente cache: la lista si ricalcola a ogni richiesta, costa O(dispositivi).
- Servizio di invio: `notify.mobile_app_<slugify(entry.data["device_name"])>`. È lo stesso schema di nome che usa core (C2). Se il servizio non esiste → `failed`.

  `entry.data["device_name"]` è il nome di registrazione: una rinomina nel registry non cambia il servizio. Per questo il servizio si risolve all'invio a partire da `device_id` e non viene mai salvato.

### Modello dati (Store `notify_later.data`, versione 1)
```json
{"notifications": {
  "<id>": {
    "id": "<uuid hex 12>", "title": "...", "message": "...",
    "created_at": "UTC ISO", "scheduled_at": "UTC ISO", "sent_at": "UTC ISO|null",
    "status": "scheduled|sent",
    "recipients": {
      "<device_id>": {"key": "<token>", "name": "<nome al momento>", "platform": "android|ios",
                      "state": "scheduled|sent|opened|dismissed|cleared_remotely|failed",
                      "error": null, "updated_at": "UTC ISO"}}}}}
```
- Le date sono salvate in UTC; il frontend le mostra nel fuso di HA (`hass.config.time_zone`).
- Salvataggio con `async_delay_save(..., 1)` dopo ogni modifica e `async_save` esplicito allo stop. Serializzazione nel loop, il default (D2).
- Ack e `clear` sono idempotenti; le transizioni ammesse sono indicate sotto.

### Scheduler e persistenza
- Un `async_track_point_in_utc_time` per ogni notifica `scheduled` (D1). L'annullamento chiama l'unsub.
- All'avvio (`async_setup_entry`) carico lo Store:
  - le notifiche future vengono ripianificate;
  - quelle già scadute vengono inviate dopo `async_at_started`, così mobile_app e i servizi notify sono pronti. Sono "inviate subito", come da requisito.
- Annullare elimina la notifica: non esiste uno stato `cancelled`.
- Pulizia dello storico con `async_track_time_interval` ogni 6 h e all'avvio. Elimina le notifiche `sent` con `sent_at` più vecchio di `history_days` (default 30).

### Payload per piattaforma
Il tag è unico: `notify_later_<id>`.

Android:
```yaml
title: ...
message: ...
data:
  tag: notify_later_<id>
  priority: high
  ttl: 0
  clickAction: /notify-later-ack/<id>/<key>
```
- Niente `channel: alarm_stream`.
- Nessun campo custom: sul percorso FCM il relay tiene solo i campi della whitelist (A3 L50-142). `tag` e `clickAction` sono nella whitelist.
- Un `clickAction` relativo si apre nel frontend HA del server che ha inviato la notifica (A2 L2035-2078).

iOS:
```yaml
data:
  tag: notify_later_<id>
  url: /notify-later-ack/<id>/<key>
  push:
    interruption-level: critical
    sound: {name: default, critical: 1, volume: <opzione>}
```
- Un `url` relativo viene aggiunto alla webview URL del server (I1 `ConnectionInfo+WebView.swift` L55-67).
- Se l'utente ha attivato "conferma prima di aprire URL", l'app chiede prima conferma.

### Stati per dispositivo
| Da → a | Trigger |
|---|---|
| scheduled → sent | invio senza eccezioni |
| scheduled → failed | dispositivo/servizio mancante, eccezione (con messaggio) |
| sent → opened | ack via WS con `key` corretta (`opened`, `dismissed`, `cleared_remotely`, `failed` sono finali) |
| sent → dismissed | Android: evento `mobile_app_notification_cleared` con `tag` = `notify_later_<id>` |
| sent → cleared_remotely | "Rimuovi dai dispositivi": `message: clear_notification` + `data.tag` (+ `priority: high`, `ttl: 0` per Android) |

- Corrispondenza del device nell'evento cleared: il `device_id` dell'evento è l'id di registrazione dell'app, non quello del device registry (A2 `IntegrationRepositoryImpl.kt` L316-325). Lo risolvo con `async_get_devices(identifiers={("mobile_app", event.data["device_id"])})`.
- L'evento non scatta al tocco né dopo `clear_notification` (A1 `cleared.md`, Android `deleteIntent`). Quindi `dismissed` = solo swipe o "Cancella tutto".
- iOS: dismiss ignorato (I1 L373-377) e nessun evento al tocco (I1 `HAAPI.swift` L989-992). La UI mostra `sent` come "consegnata, stato sconosciuto".
- "Rimuovi dai dispositivi" vale per i destinatari in stato `sent`. Su iOS può fallire se l'app non è stata usata di recente (A1 L162, I2): avviso in UI e README.

### Websocket API (`notify_later/...`)
| Comando | Permesso | Payload |
|---|---|---|
| `devices` | admin | → lista dispositivi |
| `list` | admin | → notifiche |
| `subscribe` | admin | snapshot iniziale di dispositivi e notifiche, poi un evento a ogni cambiamento (`connection.subscriptions[msg_id] = unsub`) |
| `schedule` | admin | `device_ids` (1-50, esistenti), `title` (≤ 200), `message` (1-2000), oppure `at` (ISO; senza fuso = ora locale di HA) oppure `delay` (secondi ≥ 1); risultato ≤ 366 giorni e non nel passato |
| `cancel` | admin | `id` (solo se `scheduled`) |
| `clear` | admin | `id` (solo se `sent`) |
| `ack` | qualsiasi utente autenticato | `id`, `key` → restituisce titolo, messaggio e ora d'invio |

La validazione usa `vol` (risolto su Probatio, D8) con limiti espliciti.

### Servizi
- `notify_later.schedule`: `device_id` (lista), `title`, `message`, `at` (datetime) o `delay` (durata); risponde con `{id}` (`SupportsResponse.OPTIONAL`).
- `notify_later.cancel` e `notify_later.clear`: campo `notification_id`.

Sono registrati in `async_setup` (D7). Gli errori usano `ServiceValidationError` tradotti.

### Frontend
- Web component Lit (`notify-later-panel` e `notify-later-ack`), bundlato con esbuild in un unico file JS, committato. Niente import di componenti interni HA.
- Usa solo le variabili CSS del tema e layout responsive. `hass`, `route` e `narrow` arrivano dal frontend (D4).
- Static path con l'hash dei file nell'URL, come ha-diet: nessun problema di cache.
- Sezioni del pannello:
  1. **Componi:** checkbox dispositivi con badge Android/iOS; toggle "tra X" (numero + unità) / "data e ora" (`<input type="datetime-local">` interpretato nel fuso di HA); titolo; messaggio.
  2. **Programmate:** azione Annulla.
  3. **Inviate:** stato per dispositivo e azione "Rimuovi dai dispositivi".

### Config flow e opzioni
- Flow utente con un solo passo di conferma; `single_config_entry` (D6).
- `OptionsFlowWithReload` con:
  - `history_days` (1-365, default 30);
  - `ios_critical_volume` (0-1, default 1.0).

## 4. Test, lint, CI
- pytest + `pytest-homeassistant-custom-component`; il tempo è simulato con `async_fire_time_changed` e freezer.
- Casi coperti:
  - scheduler: invio all'ora giusta, payload per piattaforma;
  - persistenza: riavvio con notifica futura (ripianificata) e scaduta (inviata subito);
  - annullamento;
  - ack: key giusta e sbagliata;
  - evento cleared: device risolto per identifier;
  - clear remoto;
  - stato `failed`;
  - purge dello storico;
  - validazione WS e permessi admin;
  - config/options flow.
- `ruff check` e `ruff format --check`.
- `.github/workflows/validate.yml` con job: test, ruff, `home-assistant/actions/hassfest@master`, `hacs/action@main` (`category: integration`).
  - L'action HACS fallirà finché il repo è privato e senza descrizione, topic e licenza (M1).
  - Prima della pubblicazione: aggiungere descrizione, topic e licenza.

## 5. Fuori scope (YAGNI)
- Ricorrenze, modifica di una notifica programmata, allegati e immagini.
- Destinatari diversi da mobile_app.
- Lingue oltre `en`/`it`.
