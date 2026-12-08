import test from "node:test";
import assert from "node:assert/strict";
import { degreeDays, degreeDaysAt, heatingDays, indoorAt, perDegreeDays } from "../src/weather.js";

test("degree days count only days below 13 °C, as 19 °C minus the mean", () => {
  const dd = degreeDays([
    { date: "2026-01-01", mean: -1 },
    { date: "2026-01-02", mean: 4 },
    { date: "2026-01-03", mean: 13 },
    { date: "2026-02-01", mean: 12.9 },
    { date: "2026-02-02", mean: null },
  ]);
  assert.equal(dd.get("2026-01"), 20 + 15);
  assert.ok(Math.abs(dd.get("2026-02") - 6.1) < 1e-9);
});

test("gas per 100 degree days, heating months only", () => {
  const use = new Map([
    ["2026-01", { total: 120, parts: { gas: 120 }, estimated: false }],
    ["2026-07", { total: 25, parts: { gas: 25 }, estimated: false }],
  ]);
  const per = perDegreeDays(use, new Map([["2026-01", 600], ["2026-07", 5]]));
  assert.equal(per.get("2026-01").total, 20);
  assert.equal(per.get("2026-01").degreeDays, 600);
  assert.equal(per.has("2026-07"), false);
});

test("degree days follow the indoor temperature of each month", () => {
  const raw = heatingDays([
    { date: "2026-01-01", mean: -1 },
    { date: "2026-01-02", mean: 15 },
    { date: "2026-02-01", mean: 4 },
    { date: "2026-02-02", mean: 6 },
  ]);
  assert.deepEqual(raw.get("2026-01"), { dd: 20, days: 1, mean: 7 });
  const indoor = [{ from: "2026-02", temp: 22 }, { from: "2025-10", temp: 21 }];
  assert.equal(indoorAt(indoor, "2025-01"), 21);
  assert.equal(indoorAt(indoor, "2026-01"), 21);
  assert.equal(indoorAt(indoor, "2026-03"), 22);
  assert.equal(indoorAt([], "2026-03"), 19);
  const dd = degreeDaysAt(raw, indoor);
  assert.equal(dd.get("2026-01"), 22);
  assert.equal(dd.get("2026-02"), 18 + 16);
  assert.equal(degreeDaysAt(raw, []).get("2026-02"), 15 + 13);
});
