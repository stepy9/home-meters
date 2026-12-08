import test from "node:test";
import assert from "node:assert/strict";
import {
  byYear,
  change,
  commodityConsumption,
  deleteReading,
  emptyState,
  meterConsumption,
  mergeStates,
  monthAdd,
  normalizeState,
  setConfig,
  setReading,
  stateText,
} from "../src/data.js";

const withReadings = (list) => list.reduce((state, r, i) => setReading(state, r, i + 1), emptyState());

test("months add across years", () => {
  assert.equal(monthAdd("2025-12", 1), "2026-01");
  assert.equal(monthAdd("2026-01", -1), "2025-12");
  assert.equal(monthAdd("2026-03", 14), "2027-05");
});

test("consumption is the difference between readings", () => {
  const state = withReadings([
    { meter: "water", month: "2026-01", value: 100 },
    { meter: "water", month: "2026-02", value: 104.5 },
    { meter: "water", month: "2026-03", value: 110 },
  ]);
  const used = meterConsumption(state, "water");
  assert.deepEqual([...used.keys()], ["2026-02", "2026-03"]);
  assert.equal(used.get("2026-02").value, 4.5);
  assert.equal(used.get("2026-03").estimated, false);
});

test("a gap between readings is shared evenly and marked estimated", () => {
  const state = withReadings([
    { meter: "gas", month: "2026-01", value: 1000 },
    { meter: "gas", month: "2026-04", value: 1090 },
  ]);
  const used = meterConsumption(state, "gas");
  assert.deepEqual([...used.keys()], ["2026-02", "2026-03", "2026-04"]);
  for (const v of used.values()) assert.deepEqual(v, { value: 30, estimated: true });
});

test("a meter swap counts the old meter's end and the new meter's start", () => {
  const state = withReadings([
    { meter: "water", month: "2026-01", value: 980 },
    { meter: "water", month: "2026-02", value: 3, oldFinal: 990, newStart: 0 },
  ]);
  assert.equal(meterConsumption(state, "water").get("2026-02").value, 13);
});

test("electricity sums VT and NT; gas converts to kWh", () => {
  let state = withReadings([
    { meter: "el-vt", month: "2026-01", value: 100 },
    { meter: "el-vt", month: "2026-02", value: 300 },
    { meter: "el-nt", month: "2026-01", value: 50 },
    { meter: "el-nt", month: "2026-02", value: 100 },
    { meter: "gas", month: "2026-01", value: 10 },
    { meter: "gas", month: "2026-02", value: 20 },
  ]);
  const el = commodityConsumption(state, "electricity").get("2026-02");
  assert.equal(el.total, 250);
  assert.deepEqual(el.parts, { "el-vt": 200, "el-nt": 50 });
  state = setConfig(state, { gasKwhFactor: 10 });
  assert.equal(commodityConsumption(state, "gas", { gasInKwh: true }).get("2026-02").total, 100);
});

test("years are tabled by month and compared", () => {
  const state = withReadings([
    { meter: "water", month: "2024-12", value: 0 },
    { meter: "water", month: "2025-01", value: 10 },
    { meter: "water", month: "2025-12", value: 100 },
    { meter: "water", month: "2026-01", value: 112 },
  ]);
  const { years, table } = byYear(commodityConsumption(state, "water"));
  assert.deepEqual(years, [2026, 2025]);
  assert.equal(table.get(2026)[0].total, 12);
  assert.ok(Math.abs(change(table.get(2026)[0], table.get(2025)[0]) - 0.2) < 1e-9);
});

test("merging keeps the newer record and deletions travel", () => {
  const base = setReading(emptyState(), { meter: "gas", month: "2026-01", value: 1 }, 10);
  const here = setReading(base, { meter: "gas", month: "2026-01", value: 2 }, 20);
  const there = deleteReading(base, "gas", "2026-01", 30);
  const merged = mergeStates(here, there);
  assert.equal(merged.readings["gas|2026-01"].deleted, true);
  assert.equal(meterConsumption(merged, "gas").size, 0);
  assert.equal(stateText(mergeStates(there, here)), stateText(merged));
});

test("normalizing drops what does not fit and round-trips", () => {
  const state = setReading(emptyState(), { meter: "water", month: "2026-05", value: 7 }, 5);
  assert.equal(stateText(normalizeState(JSON.parse(stateText(state)))), stateText(state));
  const dirty = normalizeState({ readings: { x: { meter: "nope", month: "2026-01", value: 1 } }, config: { gasKwhFactor: -1 } });
  assert.deepEqual(dirty.readings, {});
  assert.equal(dirty.config.gasKwhFactor, 10.6);
  assert.throws(() => normalizeState({ version: 4 }));
  assert.doesNotThrow(() => normalizeState({ version: 1 }));
});

test("months sum into quarters, partial ones marked", async () => {
  const { toQuarters } = await import("../src/data.js");
  const m = (total, extra = {}) => ({ total, parts: { a: total }, estimated: false, ...extra });
  const q = toQuarters([m(1), m(2), m(3), m(4), null, m(6, { estimated: true }), null, null, null, m(10), null, null]);
  assert.deepEqual(q[0], { total: 6, parts: { a: 6 }, estimated: false, months: 3 });
  assert.equal(q[1].total, 10);
  assert.equal(q[1].months, 2);
  assert.equal(q[1].estimated, true);
  assert.equal(q[2], null);
  assert.equal(q[3].months, 1);
});

test("projectYear: missing months from last year at this year's pace", async () => {
  const { projectYear } = await import("../src/data.js");
  const m = (v) => ({ total: v });
  const prev = Array.from({ length: 12 }, () => m(100));
  const cur = [m(110), m(110), m(110), ...Array(9).fill(null)];
  const p = projectYear(cur, prev);
  assert.equal(p.known, 3);
  assert.equal(Math.round(p.total), 1320);
  assert.equal(projectYear(prev, prev), null);
  assert.equal(projectYear(cur, null), null);
});

test("indoor temperatures survive saving and loading, sorted, bad entries dropped", () => {
  const s = setConfig(emptyState(), { indoor: [{ from: "2026-02", temp: 22 }, { from: "2024-10", temp: 21 }, { from: "2026-13", temp: 20 }, { from: "2025-01", temp: 50 }] });
  assert.deepEqual(normalizeState(JSON.parse(JSON.stringify(s))).config.indoor, [{ from: "2024-10", temp: 21 }, { from: "2026-02", temp: 22 }]);
});

test("settings a newer version added are kept through loading, a change and a merge", () => {
  const raw = JSON.parse(JSON.stringify(emptyState()));
  Object.assign(raw.config, { futureSetting: { a: [1, 2] }, updatedAt: 5 });
  const loaded = normalizeState(raw);
  assert.deepEqual(loaded.config.futureSetting, { a: [1, 2] });
  const changed = setConfig(loaded, { currency: "EUR" }, 10);
  assert.deepEqual(changed.config.futureSetting, { a: [1, 2] });
  assert.deepEqual(normalizeState(JSON.parse(stateText(mergeStates(emptyState(), changed)))).config.futureSetting, { a: [1, 2] });
});

test("events: cleaned on loading, and months away left out", async () => {
  const { awayMonths, withoutAway } = await import("../src/events.js");
  const raw = JSON.parse(JSON.stringify(emptyState()));
  raw.config.events = [
    { id: "a", kind: "away", from: "2025-12", to: "2026-01", text: " Hory " },
    { id: "b", kind: "note", from: "2025-11", to: "2026-05", text: "Myčka" },
    { id: "c", kind: "party", from: "2025-11" },
    { id: "d", kind: "away", from: "2025-10", to: "2025-09" },
  ];
  const s = normalizeState(raw);
  assert.deepEqual(s.config.events.map((e) => [e.id, e.from, e.to, e.text]), [["d", "2025-10", "2025-10", ""], ["b", "2025-11", "2025-11", "Myčka"], ["a", "2025-12", "2026-01", "Hory"]]);
  assert.deepEqual([...awayMonths(s)].sort(), ["2025-10", "2025-12", "2026-01"]);
  const used = new Map([["2025-11", { total: 1 }], ["2025-12", { total: 2 }]]);
  assert.deepEqual([...withoutAway(s, used).keys()], ["2025-11"]);
});

test("readings with a date: use spread by day into calendar months, only months fully covered", () => {
  let s = emptyState();
  // Read on 3 Nov (for October), 3 Dec (for November) and 2 Jan (for December).
  for (const [month, value, date] of [["2025-10", 0, "2025-11-03"], ["2025-11", 300, "2025-12-03"], ["2025-12", 610, "2026-01-02"]])
    s = setReading(s, { meter: "gas", month, value, date });
  const used = meterConsumption(s, "gas");
  // 10 a day from 3 Nov to 3 Dec, then 310 over 30 days.
  assert.deepEqual([...used.keys()], ["2025-12"]);
  assert.ok(Math.abs(used.get("2025-12").value - (3 * 10 + 28 * (310 / 30))) < 1e-9);
  assert.equal(used.get("2025-12").estimated, false);
  // November is covered only from the 4th: no value. A reading at the end of September (no date) fills it.
  s = setReading(s, { meter: "gas", month: "2025-09", value: -30 });
  const all = meterConsumption(s, "gas");
  // 27 days at 10 a day, and 1–3 November from the 30 used over 34 days since the end of September.
  assert.ok(Math.abs(all.get("2025-11").value - (270 + (30 * 3) / 34)) < 1e-9);
  assert.equal(all.get("2025-10").estimated, false);
});

test("a reading's date must fall in its month or early in the next, and unknown fields are kept", () => {
  const s = setReading(emptyState(), { meter: "gas", month: "2025-11", value: 1, date: "2025-12-25" });
  assert.equal(s.readings["gas|2025-11"].date, undefined);
  const raw = JSON.parse(JSON.stringify(setReading(emptyState(), { meter: "gas", month: "2025-11", value: 1, date: "2025-12-03" })));
  raw.readings["gas|2025-11"].photo = "x";
  const loaded = normalizeState(raw);
  assert.equal(loaded.readings["gas|2025-11"].date, "2025-12-03");
  assert.equal(loaded.readings["gas|2025-11"].photo, "x");
});
