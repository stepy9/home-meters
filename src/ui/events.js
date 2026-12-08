import { setConfig } from "../data.js";
import { eventsOf } from "../events.js";
import { fmtMonth, t } from "../i18n.js";
import { update } from "../store.js";
import { esc, toast } from "./dom.js";
import { tipHeading } from "./info.js";
import { currentMonth } from "./month-picker.js";

// Settings: time away from home and notes, a list and one form to add another.

const monthSelects = (prefix, label) => {
  const now = currentMonth();
  const year = Number(now.slice(0, 4));
  return `
    <select id="${prefix}-month" aria-label="${esc(`${label}: ${t("month")}`)}">${t("monthsLong").map((name, i) => `<option value="${String(i + 1).padStart(2, "0")}" ${i + 1 === Number(now.slice(5)) ? "selected" : ""}>${esc(name)}</option>`).join("")}</select>
    <select id="${prefix}-year" aria-label="${esc(`${label}: ${t("year")}`)}">${Array.from({ length: 15 }, (_, i) => year - i).map((y) => `<option value="${y}">${y}</option>`).join("")}</select>`;
};

const period = (e) => (e.to !== e.from ? `${fmtMonth(e.from)} – ${fmtMonth(e.to)}` : fmtMonth(e.from));

export function eventsHtml(state) {
  const rows = eventsOf(state)
    .map(
      (e) => `
      <div class="offer-row indoor-row">
        <div class="offer-main"><strong>${esc(e.text || t(`event.${e.kind}`))}</strong><div class="hint">${esc(`${t(`event.${e.kind}`)} · ${period(e)}`)}</div></div>
        <span></span>
        <button type="button" class="mp-link" data-event-delete="${esc(e.id)}">${esc(t("delete"))}</button>
      </div>`,
    )
    .join("");
  return `
    <section class="card" id="events">
      ${tipHeading("h2", t("eventsTitle"), t("eventsHint"))}
      ${rows}
      <form id="event-add" class="event-add" novalidate>
        <label class="field" for="event-kind">${esc(t("eventKind"))}</label>
        <select id="event-kind">${["away", "note"].map((k) => `<option value="${k}">${esc(t(`event.${k}`))}</option>`).join("")}</select>
        <label class="field">${esc(t("eventFrom"))}</label>
        <div class="two-cols">${monthSelects("event-from", t("eventFrom"))}</div>
        <div id="event-to-box">
          <label class="field">${esc(t("eventTo"))}</label>
          <div class="two-cols">${monthSelects("event-to", t("eventTo"))}</div>
        </div>
        <label class="field" for="event-text">${esc(t("eventText"))}</label>
        <div class="weather-search">
          <input type="text" id="event-text" maxlength="120" placeholder="${esc(t("eventTextPlaceholder"))}" />
          <button type="submit" class="btn">${esc(t("indoorAdd"))}</button>
        </div>
      </form>
    </section>`;
}

export function bindEvents(view) {
  const form = view.querySelector("#event-add");
  if (!form) return;
  const kind = () => form.querySelector("#event-kind").value;
  const toBox = form.querySelector("#event-to-box");
  form.querySelector("#event-kind").addEventListener("change", () => (toBox.hidden = kind() !== "away"));
  view.querySelectorAll("[data-event-delete]").forEach((b) =>
    b.addEventListener("click", () => update((s) => setConfig(s, { events: eventsOf(s).filter((e) => e.id !== b.dataset.eventDelete) }))),
  );
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const month = (p) => `${form.querySelector(`#${p}-year`).value}-${form.querySelector(`#${p}-month`).value}`;
    const k = kind();
    const from = month("event-from");
    const to = k === "away" ? month("event-to") : from;
    if (to < from) return toast(t("eventInvalid"));
    const text = form.querySelector("#event-text").value.trim().slice(0, 120);
    if (k === "note" && !text) return toast(t("eventNoText"));
    const id = `ev-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    update((s) => setConfig(s, { events: [...eventsOf(s), { id, kind: k, from, to, text }].sort((a, b) => a.from.localeCompare(b.from)) }));
  });
}
