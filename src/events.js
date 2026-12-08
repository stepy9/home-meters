// Events in the household: time away from home (a holiday, say), whose months are left out of comparisons since
// their use says nothing about the house, and notes (a new appliance, guests) that only mark the charts.
// Kept in the settings as config.events: [{ id, kind: "away" | "note", from, to (months), text }].
import { isMonth, monthAdd } from "./data.js";

export const EVENT_KINDS = ["away", "note"];

export function cleanEvents(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((e) => e && typeof e.id === "string" && EVENT_KINDS.includes(e.kind) && isMonth(e.from))
    .map((e) => ({
      id: e.id.slice(0, 40),
      kind: e.kind,
      from: e.from,
      to: e.kind === "away" && isMonth(e.to) && e.to >= e.from ? e.to : e.from,
      text: typeof e.text === "string" ? e.text.trim().slice(0, 120) : "",
    }))
    .sort((a, b) => a.from.localeCompare(b.from))
    .slice(0, 200);
}

export const eventsOf = (state) => state.config.events ?? [];

// Months with time away from home.
export function awayMonths(state) {
  const out = new Set();
  for (const e of eventsOf(state)) if (e.kind === "away") for (let m = e.from; m <= e.to; m = monthAdd(m, 1)) out.add(m);
  return out;
}

// A consumption map without the months away.
export const withoutAway = (state, used) => {
  const away = awayMonths(state);
  return away.size ? new Map([...used].filter(([m]) => !away.has(m))) : used;
};
