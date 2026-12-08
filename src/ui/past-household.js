import { setConfig } from "../data.js";
import { fmtMonthLong, t } from "../i18n.js";
import { update } from "../store.js";
import { esc, parseNumber, toast } from "./dom.js";
import { currentMonth } from "./month-picker.js";

// Settings: earlier households (until a month, how many people and small children), a list and a form.

export function pastHouseholdHtml(state) {
  const list = state.config.pastHousehold ?? [];
  const now = currentMonth();
  const year = Number(now.slice(0, 4));
  const rows = list
    .map(
      (e, i) => `
      <div class="offer-row indoor-row">
        <span>${esc(t("pastUntil", { month: fmtMonthLong(e.to) }))}</span>
        <strong class="offer-cost">${esc(t("pastPeople", { people: e.people }))}${e.children ? esc(t("pastChildren", { children: e.children })) : ""}</strong>
        <button type="button" class="mp-link" data-past-delete="${i}">${esc(t("delete"))}</button>
      </div>`,
    )
    .join("");
  return `
      <h3 class="bulk-sub">${esc(t("pastTitle"))}</h3>
      <p class="hint">${esc(t("pastHint"))}</p>
      ${rows}
      <form id="past-add" class="past-add" novalidate>
        <select id="past-month" aria-label="${esc(t("month"))}">${t("monthsLong").map((name, i) => `<option value="${String(i + 1).padStart(2, "0")}" ${i + 1 === Number(now.slice(5)) ? "selected" : ""}>${esc(name)}</option>`).join("")}</select>
        <select id="past-year" aria-label="${esc(t("year"))}">${Array.from({ length: 30 }, (_, i) => year - i).map((y) => `<option value="${y}">${y}</option>`).join("")}</select>
        <input type="text" inputmode="numeric" id="past-people" aria-label="${esc(t("housePeople"))}" placeholder="${esc(t("pastPeoplePh"))}" />
        <input type="text" inputmode="numeric" id="past-children" aria-label="${esc(t("houseChildren"))}" placeholder="${esc(t("pastChildrenPh"))}" />
        <button type="submit" class="btn">${esc(t("indoorAdd"))}</button>
      </form>`;
}

export function bindPastHousehold(view) {
  const form = view.querySelector("#past-add");
  if (!form) return;
  view.querySelectorAll("[data-past-delete]").forEach((b) =>
    b.addEventListener("click", () => update((s) => setConfig(s, { pastHousehold: s.config.pastHousehold.filter((_, i) => i !== Number(b.dataset.pastDelete)) }))),
  );
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const to = `${form.querySelector("#past-year").value}-${form.querySelector("#past-month").value}`;
    const people = parseNumber(form.querySelector("#past-people").value);
    const children = parseNumber(form.querySelector("#past-children").value) ?? 0;
    if (!Number.isInteger(people) || people < 1 || !Number.isInteger(children) || children < 0 || children > people) return toast(t("pastInvalid"));
    update((s) =>
      setConfig(s, { pastHousehold: [...(s.config.pastHousehold ?? []).filter((e) => e.to !== to), { to, people, children }].sort((a, b) => a.to.localeCompare(b.to)) }),
    );
  });
}
