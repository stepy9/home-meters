import { setConfig } from "../data.js";
import { fmtMonthLong, t } from "../i18n.js";
import { update } from "../store.js";
import { esc, parseNumber, toast } from "./dom.js";
import { tipHeading } from "./info.js";
import { currentMonth } from "./month-picker.js";

// Settings: who lives in the house from which month (people and small children), a list and one form.

export function householdListHtml(state) {
  const list = state.config.household ?? [];
  const now = currentMonth();
  const year = Number(now.slice(0, 4));
  const rows = list
    .map(
      (e, i) => `
      <div class="offer-row indoor-row">
        <span>${esc(i === 0 ? t("peopleFromStart") : t("peopleFrom", { month: fmtMonthLong(e.from) }))}</span>
        <strong class="offer-cost">${esc(t("pastPeople", { people: e.people }))}${e.children ? esc(t("pastChildren", { children: e.children })) : ""}</strong>
        <button type="button" class="mp-link" data-people-delete="${i}">${esc(t("delete"))}</button>
      </div>`,
    )
    .join("");
  return `
      ${tipHeading("h3", t("peopleTitle"), t("peopleHint")).replace('class="with-tip"', 'class="bulk-sub with-tip"')}
      ${rows}
      <form id="people-add" class="past-add" novalidate>
        <select id="people-month" aria-label="${esc(t("month"))}">${t("monthsLong").map((name, i) => `<option value="${String(i + 1).padStart(2, "0")}" ${i + 1 === Number(now.slice(5)) ? "selected" : ""}>${esc(name)}</option>`).join("")}</select>
        <select id="people-year" aria-label="${esc(t("year"))}">${Array.from({ length: 30 }, (_, i) => year - i).map((y) => `<option value="${y}">${y}</option>`).join("")}</select>
        <input type="text" inputmode="numeric" id="people-count" aria-label="${esc(t("housePeople"))}" placeholder="${esc(t("pastPeoplePh"))}" />
        <input type="text" inputmode="numeric" id="people-children" aria-label="${esc(t("houseChildren"))}" placeholder="${esc(t("pastChildrenPh"))}" />
        <button type="submit" class="btn">${esc(t("indoorAdd"))}</button>
      </form>`;
}

export function bindHouseholdList(view) {
  const form = view.querySelector("#people-add");
  if (!form) return;
  view.querySelectorAll("[data-people-delete]").forEach((b) =>
    b.addEventListener("click", () => update((s) => setConfig(s, { household: s.config.household.filter((_, i) => i !== Number(b.dataset.peopleDelete)) }))),
  );
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const from = `${form.querySelector("#people-year").value}-${form.querySelector("#people-month").value}`;
    const people = parseNumber(form.querySelector("#people-count").value);
    const children = parseNumber(form.querySelector("#people-children").value) ?? 0;
    if (!Number.isInteger(people) || people < 1 || !Number.isInteger(children) || children < 0 || children > people) return toast(t("pastInvalid"));
    update((s) => setConfig(s, { household: [...(s.config.household ?? []).filter((e) => e.from !== from), { from, people, children }].sort((a, b) => a.from.localeCompare(b.from)) }));
  });
}
