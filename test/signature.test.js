import test from "node:test";
import assert from "node:assert/strict";
import { energySignature, fitLine, seasonLabel, seasonOf } from "../src/signature.js";

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

test("a line through points, null when x does not vary", () => {
  const f = fitLine([[0, 10], [5, 5], [10, 0]]);
  near(f.a, 10);
  near(f.b, -1);
  assert.equal(fitLine([[1, 2], [1, 3]]), null);
});

test("seasons run July to June", () => {
  assert.equal(seasonOf("2025-07"), 2025);
  assert.equal(seasonOf("2026-06"), 2025);
  assert.equal(seasonLabel(2025), "2025/26");
});

test("signature per season: slope, base and balance point, estimated months left out", () => {
  const days = { "2025-07": 31, "2025-08": 31, "2025-10": 31, "2025-11": 30, "2025-12": 31, "2026-01": 31 };
  // 1 m³ a day in summer; heating months on perDay = 10 − 0.5·temp.
  const temps = { "2025-07": 19, "2025-08": 18, "2025-10": 8, "2025-11": 4, "2025-12": 0, "2026-01": -2 };
  const used = new Map();
  const raw = new Map();
  for (const [m, temp] of Object.entries(temps)) {
    const perDay = temp > 12 ? 1 : 10 - 0.5 * temp;
    used.set(m, { total: perDay * days[m], estimated: false });
    raw.set(m, { mean: temp });
  }
  used.set("2026-02", { total: 999, estimated: true });
  raw.set("2026-02", { mean: 1 });
  const [s] = energySignature(used, raw);
  assert.equal(s.season, 2025);
  assert.equal(s.heatingMonths, 4);
  assert.equal(s.points.length, 6);
  near(s.slope, 0.5);
  near(s.base, 1);
  near(s.balance, 18);
});

test("no line from fewer than three heating months", () => {
  const used = new Map([["2025-11", { total: 300 }], ["2025-12", { total: 400 }]]);
  const raw = new Map([["2025-11", { mean: 4 }], ["2025-12", { mean: 0 }]]);
  const [s] = energySignature(used, raw);
  assert.equal(s.fit, null);
  assert.equal(s.slope, null);
});
