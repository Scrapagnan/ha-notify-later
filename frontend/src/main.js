// Notify Later panels: the admin page (sidebar) and the ack page opened by a tap on the notification.
import { LitElement, css, html, nothing } from "lit";

const STRINGS = {
  en: {
    title: "Notify Later",
    compose: "New notification",
    recipients: "Recipients",
    all: "All",
    noDevices: "No Companion app device found.",
    noPush: "cannot receive push",
    when: "When",
    in: "In",
    at: "At",
    minutes: "minutes",
    hours: "hours",
    days: "days",
    subject: "Title",
    message: "Message",
    schedule: "Schedule",
    scheduled: "Scheduled",
    sent: "Sent",
    none: "Nothing here.",
    cancel: "Cancel",
    clear: "Remove from devices",
    clearHint:
      "On iOS removal may fail if the Companion app has not been used recently. Critical alerts sound even in silent mode.",
    pickDevice: "Select at least one device.",
    needMessage: "Write a message.",
    needTime: "Set when to send it.",
    inPast: "The time must be in the future.",
    confirmCancel: "Cancel this notification?",
    states: {
      scheduled: "scheduled",
      sent: "sent",
      sent_ios: "delivered, status unknown",
      opened: "opened",
      dismissed: "dismissed",
      cleared_remotely: "removed remotely",
      failed: "failed",
    },
    ackTitle: "Notification",
    ackFor: "Sent to",
    ackMissing: "This notification no longer exists.",
    loading: "Loading…",
  },
  it: {
    title: "Notify Later",
    compose: "Nuova notifica",
    recipients: "Destinatari",
    all: "Tutti",
    noDevices: "Nessun dispositivo Companion app trovato.",
    noPush: "non può ricevere push",
    when: "Quando",
    in: "Tra",
    at: "Il",
    minutes: "minuti",
    hours: "ore",
    days: "giorni",
    subject: "Oggetto",
    message: "Messaggio",
    schedule: "Programma",
    scheduled: "Programmate",
    sent: "Inviate",
    none: "Nessuna notifica.",
    cancel: "Annulla",
    clear: "Rimuovi dai dispositivi",
    clearHint:
      "Su iOS la rimozione può fallire se la Companion app non è stata usata di recente. Gli avvisi critici suonano anche in silenzioso.",
    pickDevice: "Seleziona almeno un dispositivo.",
    needMessage: "Scrivi un messaggio.",
    needTime: "Indica quando inviarla.",
    inPast: "L'orario deve essere nel futuro.",
    confirmCancel: "Annullare questa notifica?",
    states: {
      scheduled: "programmata",
      sent: "inviata",
      sent_ios: "consegnata, stato sconosciuto",
      opened: "aperta",
      dismissed: "scartata",
      cleared_remotely: "rimossa da remoto",
      failed: "errore",
    },
    ackTitle: "Notifica",
    ackFor: "Inviata a",
    ackMissing: "Questa notifica non esiste più.",
    loading: "Caricamento…",
  },
};

const UNIT_SECONDS = { minutes: 60, hours: 3600, days: 86400 };
const MENU_ICON = "M3,6H21V8H3V6M3,11H21V13H3V11M3,16H21V18H3V16Z";
const PLUS_ICON = "M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z";
const PHONE_ICON = "M17,19H7V5H17M17,1H7C5.89,1 5,1.89 5,3V21A2,2 0 0,0 7,23H17A2,2 0 0,0 19,21V3C19,1.89 18.1,1 17,1Z";

const t = (hass) => STRINGS[(hass?.language || "en").startsWith("it") ? "it" : "en"];

function fmt(hass, iso) {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat(hass.locale?.language || hass.language, {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: hass.config.time_zone, // HA local time, not the browser's
    }).format(new Date(iso));
  } catch {
    return new Date(iso).toLocaleString();
  }
}

const SHARED_CSS = css`
  :host {
    display: block;
    min-height: 100%;
    background: var(--primary-background-color);
    color: var(--primary-text-color);
    font-family: var(--ha-font-family-body, Roboto, sans-serif);
  }
  * {
    box-sizing: border-box;
  }
  header {
    display: flex;
    align-items: center;
    gap: 8px;
    height: var(--header-height, 56px);
    padding: 0 16px;
    background: var(--app-header-background-color, var(--primary-color));
    color: var(--app-header-text-color, var(--text-primary-color, #fff));
  }
  header h1 {
    margin: 0;
    font-size: 20px;
    font-weight: 400;
  }
  .menu {
    background: none;
    border: 0;
    color: inherit;
    padding: 8px;
    cursor: pointer;
    display: flex;
  }
  main {
    max-width: 760px;
    margin: 0 auto;
    padding: 16px;
  }
  .card {
    background: var(--ha-card-background, var(--card-background-color));
    border-radius: var(--ha-card-border-radius, 12px);
    border: 1px solid var(--divider-color);
    padding: 16px;
    margin-bottom: 16px;
  }
  h2 {
    margin: 0 0 12px;
    font-size: 18px;
    font-weight: 500;
  }
  .muted {
    color: var(--secondary-text-color);
    font-size: 14px;
  }
`;

class NotifyLaterPanel extends LitElement {
  static properties = {
    hass: { attribute: false },
    narrow: { type: Boolean },
    route: { attribute: false },
    panel: { attribute: false },
    _devices: { state: true },
    _items: { state: true },
    _sel: { state: true },
    _mode: { state: true },
    _amount: { state: true },
    _unit: { state: true },
    _at: { state: true },
    _title: { state: true },
    _message: { state: true },
    _error: { state: true },
    _busy: { state: true },
  };

  constructor() {
    super();
    this._devices = [];
    this._items = [];
    this._sel = new Set();
    this._mode = "in";
    this._amount = 30;
    this._unit = "minutes";
    this._at = "";
    this._title = "";
    this._message = "";
    this._error = "";
    this._busy = false;
  }

  updated(changed) {
    if (changed.has("hass") && this.hass && !this._unsub) this._subscribe();
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.hass && !this._unsub) this._subscribe();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._unsub?.then((unsub) => unsub()).catch(() => {});
    this._unsub = undefined;
  }

  _subscribe() {
    this._unsub = this.hass.connection.subscribeMessage(
      (state) => {
        this._devices = state.devices;
        this._items = state.notifications;
        const ids = new Set(state.devices.filter((d) => d.push).map((d) => d.id));
        this._sel = new Set([...this._sel].filter((id) => ids.has(id)));
      },
      { type: "notify_later/subscribe" },
    );
    this._unsub.catch((err) => (this._error = err.message));
  }

  _toggle(id, on) {
    const sel = new Set(this._sel);
    on ? sel.add(id) : sel.delete(id);
    this._sel = sel;
  }

  _toggleAll(on) {
    this._sel = new Set(on ? this._devices.filter((d) => d.push).map((d) => d.id) : []);
  }

  async _schedule(e) {
    e.preventDefault();
    const s = t(this.hass);
    if (!this._sel.size) return (this._error = s.pickDevice);
    if (!this._message.trim()) return (this._error = s.needMessage);
    const msg = {
      type: "notify_later/schedule",
      device_ids: [...this._sel],
      title: this._title,
      message: this._message,
    };
    if (this._mode === "in") {
      const amount = Number(this._amount);
      if (!Number.isInteger(amount) || amount < 1) return (this._error = s.needTime);
      msg.delay = amount * UNIT_SECONDS[this._unit];
    } else {
      if (!this._at) return (this._error = s.needTime);
      msg.at = this._at; // naive: the server reads it in HA's time zone
    }
    this._busy = true;
    this._error = "";
    try {
      await this.hass.callWS(msg);
      this._title = "";
      this._message = "";
    } catch (err) {
      this._error = err.code === "in_the_past" ? s.inPast : err.message;
    } finally {
      this._busy = false;
    }
  }

  _clearError() {
    this._error = "";
  }

  async _call(type, id) {
    if (type === "notify_later/cancel" && !confirm(t(this.hass).confirmCancel)) return;
    try {
      await this.hass.callWS({ type, notification_id: id });
    } catch (err) {
      this._error = err.message;
    }
  }

  _stateLabel(r) {
    const states = t(this.hass).states;
    if (r.state === "sent" && r.platform === "ios") return states.sent_ios;
    return states[r.state] || r.state;
  }

  render() {
    if (!this.hass) return nothing;
    const s = t(this.hass);
    const scheduled = this._items.filter((n) => n.status === "scheduled");
    const sent = this._items.filter((n) => n.status === "sent");
    const error = this._error || (this._sel.size ? "" : s.pickDevice);
    const pushable = this._devices.filter((d) => d.push);
    const picked = pushable.filter((d) => this._sel.has(d.id)).length;
    const all = picked === pushable.length;
    return html`
      <header>
        ${this.narrow
          ? html`<button class="menu" aria-label="menu" @click=${this._menu}>
              <svg viewBox="0 0 24 24" width="24" height="24"><path fill="currentColor" d=${MENU_ICON}></path></svg>
            </button>`
          : nothing}
        <h1>${s.title}</h1>
      </header>
      <main>
        <form class="card" @submit=${this._schedule} @input=${this._clearError}>
          <h2 class="compose">
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d=${PLUS_ICON}></path></svg>
            ${s.compose}
          </h2>
          <fieldset>
            <legend>${s.recipients}</legend>
            ${pushable.length > 1
              ? html`<label class="device all">
                  <input
                    type="checkbox"
                    .checked=${all}
                    .indeterminate=${picked > 0 && !all}
                    @change=${() => this._toggleAll(!all)}
                  />
                  <span>${s.all}</span>
                </label>`
              : nothing}
            ${this._devices.length
              ? this._devices.map(
                  (d) => html`<label class="device">
                    <input
                      type="checkbox"
                      .checked=${this._sel.has(d.id)}
                      ?disabled=${!d.push}
                      @change=${(e) => this._toggle(d.id, e.target.checked)}
                    />
                    <span>${d.name}</span>
                    <span class="badge ${d.platform}">${d.platform === "ios" ? "iOS" : "Android"}</span>
                    ${d.push ? nothing : html`<span class="muted">${s.noPush}</span>`}
                  </label>`,
                )
              : html`<p class="muted">${s.noDevices}</p>`}
          </fieldset>
          <fieldset>
            <legend>${s.when}</legend>
            <div class="row">
              <label><input type="radio" name="mode" .checked=${this._mode === "in"} @change=${() => (this._mode = "in")} /> ${s.in}</label>
              <input
                type="number"
                min="1"
                step="1"
                inputmode="numeric"
                .value=${String(this._amount)}
                ?disabled=${this._mode !== "in"}
                @input=${(e) => (this._amount = e.target.value)}
              />
              <select ?disabled=${this._mode !== "in"} @change=${(e) => (this._unit = e.target.value)}>
                ${["minutes", "hours", "days"].map((u) => html`<option value=${u} ?selected=${this._unit === u}>${s[u]}</option>`)}
              </select>
            </div>
            <div class="row">
              <label><input type="radio" name="mode" .checked=${this._mode === "at"} @change=${() => (this._mode = "at")} /> ${s.at}</label>
              <input
                type="datetime-local"
                .value=${this._at}
                ?disabled=${this._mode !== "at"}
                @input=${(e) => (this._at = e.target.value)}
              />
              <span class="muted">${this.hass.config.time_zone}</span>
            </div>
          </fieldset>
          <label class="field">${s.subject}<input maxlength="200" .value=${this._title} @input=${(e) => (this._title = e.target.value)} /></label>
          <label class="field"
            >${s.message}<textarea rows="3" maxlength="2000" .value=${this._message} @input=${(e) => (this._message = e.target.value)}></textarea
          ></label>
          <div class="actions">
            ${error ? html`<p class="error" role="alert">${error}</p>` : nothing}
            <button class="primary" type="submit" ?disabled=${this._busy || !!error}>${s.schedule}</button>
          </div>
        </form>

        <section class="card">
          <h2>${s.scheduled}</h2>
          ${scheduled.length ? scheduled.map((n) => this._item(n, true)) : html`<p class="muted">${s.none}</p>`}
        </section>
        <section class="card">
          <h2>${s.sent}</h2>
          <p class="muted">${s.clearHint}</p>
          ${sent.length ? sent.map((n) => this._item(n, false)) : html`<p class="muted">${s.none}</p>`}
        </section>
      </main>
    `;
  }

  _item(n, pending) {
    const s = t(this.hass);
    const clearable = n.recipients.some((r) => r.state === "sent");
    return html`<article class="item">
      <div class="head">
        <div>
          <div class="muted">${fmt(this.hass, pending ? n.scheduled_at : n.sent_at)}</div>
          <strong>${n.title || n.message}</strong>
        </div>
        ${pending
          ? html`<button @click=${() => this._call("notify_later/cancel", n.id)}>${s.cancel}</button>`
          : clearable
            ? html`<button @click=${() => this._call("notify_later/clear", n.id)}>${s.clear}</button>`
            : nothing}
      </div>
      ${n.title ? html`<p class="body">${n.message}</p>` : nothing}
      <ul>
        ${n.recipients.map(
          (r) => html`<li>
            <span class="recipient">
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d=${PHONE_ICON}></path></svg>
              ${r.name}
            </span>
            <span class="state ${r.state}" title=${r.error || ""}>${this._stateLabel(r)}</span>
            ${r.error ? html`<div class="muted">${r.error}</div>` : nothing}
          </li>`,
        )}
      </ul>
    </article>`;
  }

  _menu() {
    this.dispatchEvent(new Event("hass-toggle-menu", { bubbles: true, composed: true }));
  }

  static styles = [
    SHARED_CSS,
    css`
      fieldset {
        border: 0;
        padding: 0;
        margin: 0 0 16px;
      }
      legend {
        font-weight: 500;
        margin-bottom: 8px;
      }
      .device,
      .row {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
        min-height: 40px;
      }
      .device.all {
        border-bottom: 1px solid var(--divider-color);
        margin-bottom: 4px;
      }
      fieldset .row + .row {
        margin-top: 8px;
      }
      h2.compose {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      h2.compose svg {
        flex: none;
      }
      .actions {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .actions .error {
        flex: 1;
        margin: 0;
      }
      .actions button {
        margin-left: auto;
      }
      .badge {
        font-size: 12px;
        padding: 2px 8px;
        border-radius: 10px;
        background: var(--secondary-background-color);
        color: var(--secondary-text-color);
      }
      .field {
        display: flex;
        flex-direction: column;
        gap: 4px;
        margin-bottom: 12px;
      }
      input,
      select,
      textarea,
      button {
        font: inherit;
        font-size: 16px;
        color: var(--primary-text-color);
      }
      input:not([type="checkbox"]):not([type="radio"]),
      select,
      textarea {
        padding: 8px;
        border: 1px solid var(--divider-color);
        border-radius: 8px;
        background: var(--card-background-color);
        min-width: 0;
      }
      input[type="number"] {
        width: 90px;
      }
      input[type="checkbox"],
      input[type="radio"] {
        width: 20px;
        height: 20px;
        accent-color: var(--primary-color);
      }
      button {
        min-height: 40px;
        padding: 6px 14px;
        border-radius: 8px;
        border: 1px solid var(--divider-color);
        background: var(--card-background-color);
        cursor: pointer;
      }
      button.primary {
        background: var(--primary-color);
        color: var(--text-primary-color, #fff);
        border-color: var(--primary-color);
      }
      button:disabled {
        opacity: 0.5;
      }
      .error {
        color: var(--error-color);
      }
      .item {
        border-top: 1px solid var(--divider-color);
        padding: 12px 0;
      }
      .head {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 8px;
        flex-wrap: wrap;
      }
      .head > div,
      .recipient {
        min-width: 0;
        overflow-wrap: anywhere;
      }
      .recipient {
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
      .recipient svg {
        flex: none;
        color: var(--secondary-text-color);
      }
      .body {
        white-space: pre-wrap;
        margin: 8px 0;
      }
      ul {
        list-style: none;
        padding: 0;
        margin: 8px 0 0;
      }
      li {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        gap: 4px 8px;
        padding: 4px 0;
      }
      li .muted {
        flex-basis: 100%;
      }
      .state {
        font-size: 14px;
        color: var(--secondary-text-color);
      }
      .state.opened,
      .state.cleared_remotely {
        color: var(--success-color);
      }
      .state.failed {
        color: var(--error-color);
      }
      .state.dismissed {
        color: var(--warning-color);
      }
    `,
  ];
}

class NotifyLaterAck extends LitElement {
  static properties = {
    hass: { attribute: false },
    narrow: { type: Boolean },
    route: { attribute: false },
    _data: { state: true },
    _failed: { state: true },
  };

  updated() {
    if (!this.hass || !this.route || this._sentFor === this.route.path) return;
    this._sentFor = this.route.path; // ack once per link
    const [id, key] = this.route.path.split("/").filter(Boolean);
    this._data = undefined;
    this._failed = false;
    this.hass
      .callWS({ type: "notify_later/ack", notification_id: id || "", key: key || "" })
      .then((data) => (this._data = data))
      .catch(() => (this._failed = true));
  }

  render() {
    if (!this.hass) return nothing;
    const s = t(this.hass);
    return html`
      <header>
        ${this.narrow
          ? html`<button class="menu" aria-label="menu" @click=${this._menu}>
              <svg viewBox="0 0 24 24" width="24" height="24"><path fill="currentColor" d=${MENU_ICON}></path></svg>
            </button>`
          : nothing}
        <h1>${s.ackTitle}</h1>
      </header>
      <main>
        <div class="card">
          ${this._failed
            ? html`<p>${s.ackMissing}</p>`
            : this._data
              ? html`${this._data.title ? html`<h2>${this._data.title}</h2>` : nothing}
                  <p class="body">${this._data.message}</p>
                  <p class="muted">${s.ackFor} ${this._data.device} · ${fmt(this.hass, this._data.sent_at)}</p>`
              : html`<p class="muted">${s.loading}</p>`}
        </div>
      </main>
    `;
  }

  _menu() {
    this.dispatchEvent(new Event("hass-toggle-menu", { bubbles: true, composed: true }));
  }

  static styles = [
    SHARED_CSS,
    css`
      .body {
        white-space: pre-wrap;
        font-size: 18px;
      }
    `,
  ];
}

// A page left open across an update loads the new bundle (new URL) next to the old one: keep the first definition.
for (const [name, cls] of [
  ["notify-later-panel", NotifyLaterPanel],
  ["notify-later-ack", NotifyLaterAck],
]) {
  if (!customElements.get(name)) customElements.define(name, cls);
}
