import test from "node:test";
import assert from "node:assert/strict";
import { heatingFactors } from "../src/heating-factors.js";

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

// Two summers using 20 a month, and an October and November each year.
function data({ before, after, ddBefore, ddAfter, days = 30 }) {
  const used = new Map();
  for (const y of [2025, 2026]) for (const m of ["06", "07", "08"]) used.set(`${y}-${m}`, { total: 20 });
  const raw = new Map();
  for (const [i, m] of ["10", "11"].entries()) {
    used.set(`2025-${m}`, { total: 20 + before[i] });
    used.set(`2026-${m}`, { total: 20 + after[i] });
    raw.set(`2025-${m}`, { dd: ddBefore[i], days });
    raw.set(`2026-${m}`, { dd: ddAfter[i], days });
  }
  return { used, raw };
}

test("the parts add up to the change in heating", () => {
  const { used, raw } = data({ before: [100, 200], after: [110, 190], ddBefore: [300, 450], ddAfter: [270, 480] });
  const f = heatingFactors(used, raw, [{ from: "2025-01", temp: 21 }, { from: "2026-02", temp: 22 }], "2026-11");
  assert.equal(f.months, 2);
  assert.equal(f.from, "2026-10");
  near(f.before, 300);
  near(f.after, 300);
  near(f.weather + f.indoor + f.house, f.after - f.before);
  // Same weather total, so only the warmer house: one degree on 60 heating days over (750 + 2·60) degree days.
  near(f.weather, 0);
  near(f.indoor, (300 * 60) / 870);
  assert.ok(f.house < 0);
  assert.deepEqual(f.tempBefore, [21]);
  assert.deepEqual(f.tempAfter, [22]);
});

test("a colder autumn counts as weather, the same indoor temperature as nothing", () => {
  const { used, raw } = data({ before: [100, 100], after: [120, 120], ddBefore: [300, 300], ddAfter: [360, 360] });
  const f = heatingFactors(used, raw, [], "2026-11");
  near(f.weather, 40);
  near(f.indoor, 0);
  near(f.house, 0);
  near(f.coldChange, 0.2);
});

test("nothing without a summer or a heating month a year before", () => {
  const { used, raw } = data({ before: [100, 100], after: [100, 100], ddBefore: [30, 30], ddAfter: [300, 300] });
  assert.equal(heatingFactors(used, raw, [], "2026-11"), null);
  used.delete("2025-06");
  used.delete("2025-07");
  assert.equal(heatingFactors(used, new Map([["2026-10", { dd: 300, days: 30 }]]), [], "2026-11"), null);
});
