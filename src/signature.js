// The house's energy signature: each month a point, its mean outdoor temperature against the gas it used a day.
// Over the months that heat, the points lie close to a line, one per heating season (July to June):
//   slope: what each degree colder outside costs a day, the house itself (the indoor temperature only shifts the
//          line up, so a lower slope after new windows is the windows);
//   balance: the outdoor temperature at which heating stops, where the line meets the summer's use a day.
// Months shared out between two readings (estimated) are left out: their use is an average, not the month's.
import { monthAdd } from "./data.js";

// Months with a mean below this heat for most of their days, so they fit the line.
export const SIGNATURE_LIMIT = 12;
const MIN_POINTS = 3;
const SUMMER = ["06", "07", "08"];

const daysIn = (month) => new Date(Number(month.slice(0, 4)), Number(month.slice(5)), 0).getDate();
export const seasonOf = (month) => (Number(month.slice(5)) >= 7 ? Number(month.slice(0, 4)) : Number(month.slice(0, 4)) - 1);

// Least squares through [x, y]: { a, b } for y = a + b·x, or null when x does not vary.
export function fitLine(points) {
  const n = points.length;
  const mx = points.reduce((s, [x]) => s + x, 0) / n;
  const my = points.reduce((s, [, y]) => s + y, 0) / n;
  let sxx = 0;
  let sxy = 0;
  for (const [x, y] of points) {
    sxx += (x - mx) ** 2;
    sxy += (x - mx) * (y - my);
  }
  if (!sxx) return null;
  const b = sxy / sxx;
  return { a: my - b * mx, b };
}

// used: month -> { total, estimated }; raw: month -> { mean } (weather.js).
// [{ season, points: [{ month, temp, perDay }], fit, slope, balance, base }] newest season first.
export function energySignature(used, raw) {
  const seasons = new Map();
  for (const [month, row] of used) {
    const w = raw?.get(month);
    if (!w || w.mean == null || row.estimated || row.total < 0) continue;
    const season = seasonOf(month);
    if (!seasons.has(season)) seasons.set(season, []);
    seasons.get(season).push({ month, temp: w.mean, perDay: row.total / daysIn(month) });
  }
  const out = [];
  for (const [season, points] of seasons) {
    points.sort((a, b) => a.month.localeCompare(b.month));
    const heating = points.filter((p) => p.temp < SIGNATURE_LIMIT);
    const fit = heating.length >= MIN_POINTS ? fitLine(heating.map((p) => [p.temp, p.perDay])) : null;
    // The summer that opens the season, else the one that ends it: hot water and cooking a day.
    const summer = [season, season + 1]
      .map((y) => SUMMER.map((m) => `${y}-${m}`).map((m) => points.find((p) => p.month === m) ?? null).filter(Boolean))
      .find((list) => list.length >= 2);
    const base = summer ? summer.reduce((s, p) => s + p.perDay, 0) / summer.length : null;
    const valid = fit && fit.b < 0;
    out.push({
      season,
      points,
      heatingMonths: heating.length,
      fit: valid ? fit : null,
      slope: valid ? -fit.b : null,
      balance: valid && base != null ? (base - fit.a) / fit.b : null,
      base,
    });
  }
  return out.sort((a, b) => b.season - a.season);
}

// The first month of a season, for labels: 2025 -> "2025/26".
export const seasonLabel = (season) => `${season}/${String(season + 1).slice(2)}`;
export const seasonMonths = (season) => Array.from({ length: 12 }, (_, k) => monthAdd(`${season}-07`, k));
