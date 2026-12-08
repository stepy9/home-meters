// Why gas for heating changed against a year before: the weather, the indoor temperature, and the rest (the house
// itself, habits). The heating season so far (from July) is compared with the same months a year earlier, heating
// months only. Hot water and cooking (a summer month's use, each season its own summer) are taken off first.
// Heating is taken to follow degree days, so the parts are worked out one after another and add up to the change:
//   weather: last year's heating scaled to this year's degree days, last year's indoor temperature kept;
//   indoor:  the same, now with this year's indoor temperature;
//   house:   what is left, the actual heating against that expectation.
import { monthAdd } from "./data.js";
import { INDOOR, MIN_DEGREE_DAYS, indoorAt } from "./weather.js";

const SUMMER = ["06", "07", "08"];

// A month's use outside heating, from the summer of the year or the one before; null without two summer months.
function baseOf(used, year) {
  for (const y of [year, year - 1]) {
    const rows = SUMMER.map((m) => used.get(`${y}-${m}`)).filter((r) => r && r.total >= 0);
    if (rows.length >= 2) return rows.reduce((s, r) => s + r.total, 0) / rows.length;
  }
  return null;
}

const ddAt = (w, temp) => Math.max(0, w.dd + (temp - INDOOR) * w.days);

function compareSeason(used, raw, indoor, start, latest) {
  const baseNow = baseOf(used, start);
  const baseBefore = baseOf(used, start - 1);
  if (baseNow == null || baseBefore == null) return null;
  let before = 0;
  let after = 0;
  let ddBefore = 0;
  let ddWeather = 0;
  let ddBoth = 0;
  const months = [];
  const temps = { before: new Set(), after: new Set() };
  for (let k = 0; k < 12; k++) {
    const m = monthAdd(`${start}-07`, k);
    if (m > latest) break;
    const p = monthAdd(m, -12);
    const [rNow, rBefore, wNow, wBefore] = [used.get(m), used.get(p), raw.get(m), raw.get(p)];
    if (!rNow || !rBefore || !wNow || !wBefore) continue;
    if (wNow.dd < MIN_DEGREE_DAYS || wBefore.dd < MIN_DEGREE_DAYS) continue;
    const tBefore = indoorAt(indoor, p);
    const tNow = indoorAt(indoor, m);
    after += Math.max(0, rNow.total - baseNow);
    before += Math.max(0, rBefore.total - baseBefore);
    ddBefore += ddAt(wBefore, tBefore);
    ddWeather += ddAt(wNow, tBefore);
    ddBoth += ddAt(wNow, tNow);
    temps.before.add(tBefore);
    temps.after.add(tNow);
    months.push(m);
  }
  if (!months.length || before <= 0 || ddBefore <= 0) return null;
  const byWeather = (before * ddWeather) / ddBefore;
  const expected = (before * ddBoth) / ddBefore;
  return {
    from: months[0],
    to: months.at(-1),
    months: months.length,
    before,
    after,
    weather: byWeather - before,
    indoor: expected - byWeather,
    house: after - expected,
    houseChange: expected > 0 ? after / expected - 1 : null,
    coldChange: ddWeather / ddBefore - 1,
    tempBefore: [...temps.before],
    tempAfter: [...temps.after],
  };
}

// used: month -> { total } of gas; raw: month -> { dd, days } (weather.js); latest: the last month to count.
// The current season, else the one before when the current has no heating month yet; null without enough data.
export function heatingFactors(used, raw, indoor, latest) {
  if (!raw?.size || !latest) return null;
  const year = Number(latest.slice(0, 4));
  const start = Number(latest.slice(5)) >= 7 ? year : year - 1;
  return compareSeason(used, raw, indoor, start, latest) ?? compareSeason(used, raw, indoor, start - 1, latest);
}
