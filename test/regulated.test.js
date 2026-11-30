import test from "node:test";
import assert from "node:assert/strict";
import { electricityPrice, gasPrice, regulatedYears } from "../src/regulated.js";

const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} ≈ ${b}`);

test("the tables cover 2024 to 2027", () => {
  assert.deepEqual(regulatedYears("electricity"), [2024, 2025, 2026, 2027]);
  assert.deepEqual(regulatedYears("gas"), [2024, 2025, 2026, 2027]);
  assert.deepEqual(regulatedYears("water"), []);
});

test("electricity: supplier price plus distribution, system services, tax, fees and VAT", () => {
  // ČEZ Distribuce 2026, D02d, 3×25 A: distribution 2078.58/MWh, breaker 256, system services 164.24, tax 28.3,
  // supply point fee 12.87, no POZE.
  const p = electricityPrice({ year: 2026, distributor: "cez", tariff: "D02d", breaker: "3×25 A", supplier: { vt: 2400, monthly: 100 } });
  close(p.unit, ((2400 + 2078.58 + 164.24 + 28.3) * 1.21) / 1000);
  assert.equal(p.unitNt, null);
  close(p.monthly, (100 + 256 + 12.87) * 1.21);
});

test("electricity: two-tariff rates price the low tariff too", () => {
  const p = electricityPrice({ year: 2026, distributor: "cez", tariff: "D25d", breaker: "3×25 A", supplier: { vt: 2400, nt: 2000, monthly: 0 } });
  close(p.unitNt, ((2000 + 116.5 + 164.24 + 28.3) * 1.21) / 1000);
  // Without the supplier's own low-tariff price the high one counts.
  const same = electricityPrice({ year: 2026, distributor: "cez", tariff: "D25d", breaker: "3×25 A", supplier: { vt: 2400 } });
  close(same.unitNt, ((2400 + 116.5 + 164.24 + 28.3) * 1.21) / 1000);
});

test("electricity: POZE per MWh in 2025, the supply point fee changing in July 2024", () => {
  const p = electricityPrice({ year: 2025, distributor: "cez", tariff: "D02d", breaker: "3×25 A", supplier: { vt: 0 }, annualMWh: 3 });
  close(p.unit, ((2099.63 + 170.92 + 495 + 28.3) * 1.21) / 1000);
  const jan = electricityPrice({ year: 2024, month: 1, distributor: "cez", tariff: "D02d", breaker: "3×25 A", supplier: { vt: 0 } });
  const jul = electricityPrice({ year: 2024, month: 7, distributor: "cez", tariff: "D02d", breaker: "3×25 A", supplier: { vt: 0 } });
  close(jan.monthly, (205 + 4.14) * 1.21);
  close(jul.monthly, (205 + 9.24) * 1.21);
});

test("electricity: single-phase breakers fall in the lowest band", () => {
  const p = electricityPrice({ year: 2026, distributor: "cez", tariff: "D02d", breaker: "1×25 A", supplier: { vt: 0 } });
  close(p.monthly, (102 + 12.87) * 1.21);
});

test("electricity: what the table cannot price", () => {
  const base = { year: 2026, distributor: "cez", tariff: "D02d", breaker: "3×25 A", supplier: { vt: 0 } };
  assert.equal(electricityPrice({ ...base, year: 2019 }).error, "year");
  assert.equal(electricityPrice({ ...base, distributor: "x" }).error, "distributor");
  assert.equal(electricityPrice({ ...base, tariff: "" }).error, "tariff");
  assert.equal(electricityPrice({ ...base, breaker: "" }).error, "breaker");
  // D56d was abolished for 2027.
  assert.equal(electricityPrice({ ...base, year: 2027, tariff: "D56d" }).error, "tariff");
});

test("gas: the band by yearly use, the fixed fee per month", () => {
  // GasNet 2026, 7.56–15 MWh: 369.11/MWh, 188.65/month; OTE 1.86/MWh.
  const p = gasPrice({ year: 2026, distributor: "gasnet", supplier: { perMWh: 1000, monthly: 100 }, annualMWh: 12 });
  close(p.unit, ((1000 + 369.11 + 1.86) * 1.21) / 1000);
  close(p.monthly, (100 + 188.65) * 1.21);
  // A band's upper bound is in it; the lowest band takes no use at all too.
  assert.equal(gasPrice({ year: 2026, distributor: "gasnet", supplier: { perMWh: 0 }, annualMWh: 15 }).parts.distribution, 369.11);
  assert.equal(gasPrice({ year: 2026, distributor: "gasnet", supplier: { perMWh: 0 }, annualMWh: 0 }).parts.distribution, 751.81);
});

test("gas: what the table cannot price", () => {
  const base = { year: 2026, distributor: "gasnet", supplier: { perMWh: 0 }, annualMWh: 12 };
  assert.equal(gasPrice({ ...base, annualMWh: null }).error, "usage");
  assert.equal(gasPrice({ ...base, annualMWh: 80 }).error, "band");
  assert.equal(gasPrice({ ...base, distributor: "cez" }).error, "distributor");
});
