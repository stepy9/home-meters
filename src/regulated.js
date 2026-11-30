// Regulated parts of Czech household electricity and gas prices, as the Energy Regulatory Office (ERÚ) sets them
// for each calendar year: distribution, system services, the renewables fee (POZE) and the market operator's fee,
// plus the electricity tax and VAT. With the supplier's own price added, they give the full price per kWh and the
// fixed monthly fees the price list keeps, so only the supplier's part has to be typed in.
// Every amount in the tables is without VAT, in Kč per MWh, per month or per year as named, with its source per year.
import { REGULATED_ELECTRICITY } from "./regulated-electricity.js";
import { REGULATED_GAS } from "./regulated-gas.js";

// The distribution companies, named with the region they cover and the old name people still know; the
// distributor is given by the address, whoever the supplier is. hint is an i18n key.
export const DISTRIBUTORS = {
  electricity: [
    { id: "cez", name: "ČEZ Distribuce", hint: "dist.cez" },
    { id: "egd", name: "EG.D", hint: "dist.egd" },
    { id: "pre", name: "PREdistribuce", hint: "dist.pre" },
  ],
  gas: [
    { id: "gasnet", name: "GasNet", hint: "dist.gasnet" },
    { id: "egd", name: "EG.D / Gas Distribution", hint: "dist.egdGas" },
    { id: "ppd", name: "Pražská plynárenská Distribuce", hint: "dist.ppd" },
  ],
};

// The years the table covers for a commodity, oldest first.
export const regulatedYears = (commodity) =>
  Object.keys(commodity === "electricity" ? REGULATED_ELECTRICITY : commodity === "gas" ? REGULATED_GAS : {})
    .map(Number)
    .sort((a, b) => a - b);

// The breaker as an index into a year's breaker bands: up to 3×10 A (single phase up to 1×25 A), up to 3×16 A,
// 3×20 A, 3×25 A, 3×32 A, 3×40 A, 3×50 A and 3×63 A. -1 for a breaker not known.
const BAND_OF_BREAKER = {
  "1×10 A": 0,
  "1×16 A": 0,
  "1×20 A": 0,
  "1×25 A": 0,
  "3×10 A": 0,
  "3×16 A": 1,
  "3×20 A": 2,
  "3×25 A": 3,
  "3×32 A": 4,
  "3×40 A": 5,
  "3×50 A": 6,
  "3×63 A": 7,
};
// Amperes the per-ampere renewables fee counts: each phase's.
const amps = (breaker) => {
  const m = /^([13])×(\d+) A$/.exec(breaker ?? "");
  return m ? Number(m[1]) * Number(m[2]) : null;
};

const withVat = (value, vat) => (value * (1 + vat));

// The full electricity price from the supplier's part: { unit, unitNt, monthly } with VAT (per kWh and per month)
// and parts (without VAT) to show how it is made up; or { error } with "year", "distributor", "tariff" or "breaker"
// when the table cannot price it. supplier: { vt, nt, monthly } without VAT, vt and nt per MWh, monthly per month.
// annualMWh: the yearly use, to pick the cheaper way of paying the renewables fee when it applies. month (1–12):
// when in the year the price list starts, for a fee that changed during the year.
export function electricityPrice({ year, month = 1, distributor, tariff, breaker, supplier, annualMWh = null }) {
  const y = REGULATED_ELECTRICITY[year];
  if (!y) return { error: "year" };
  const d = y.distributors[distributor];
  if (!d) return { error: "distributor" };
  const rate = d[tariff];
  if (!rate || rate.vt == null) return { error: "tariff" };
  const band = BAND_OF_BREAKER[breaker] ?? -1;
  const breakerFee = band >= 0 ? rate.breakers[band] : null;
  if (breakerFee == null) return { error: "breaker" };
  // The renewables fee is the lower of a fee per MWh and one per ampere of the breaker; without the yearly use the
  // per-MWh one counts.
  let pozeMWh = y.poze.perMWh;
  let pozeMonthly = 0;
  const a = amps(breaker);
  if (y.poze.perAmp > 0 && a && annualMWh != null && a * y.poze.perAmp * 12 < annualMWh * y.poze.perMWh) {
    pozeMWh = 0;
    pozeMonthly = a * y.poze.perAmp;
  }
  const perMWh = y.systemServices + pozeMWh + y.otePerMWh + y.tax;
  const twoTariff = rate.nt != null;
  const vt = supplier.vt + rate.vt + perMWh;
  const nt = twoTariff ? (supplier.nt ?? supplier.vt) + rate.nt + perMWh : null;
  const ote = month >= 7 && y.oteMonthlyFromJuly != null ? y.oteMonthlyFromJuly : y.oteMonthly;
  const monthly = (supplier.monthly ?? 0) + breakerFee + ote + pozeMonthly;
  return {
    unit: withVat(vt, y.vat) / 1000,
    unitNt: nt == null ? null : withVat(nt, y.vat) / 1000,
    monthly: withVat(monthly, y.vat),
    parts: { distributionVt: rate.vt, distributionNt: twoTariff ? rate.nt : null, perMWh, breaker: breakerFee, ote, pozeMonthly, vat: y.vat },
  };
}

// The full gas price from the supplier's part: { unit, monthly } with VAT (per kWh and per month) and parts, or
// { error } with "year", "distributor", "usage" or "band". supplier: { perMWh, monthly } without VAT. annualMWh
// (the yearly use) picks the consumption band: a band covers use above its from up to its to.
export function gasPrice({ year, distributor, supplier, annualMWh = null }) {
  const y = REGULATED_GAS[year];
  if (!y) return { error: "year" };
  const bands = y.distributors[distributor];
  if (!bands) return { error: "distributor" };
  if (annualMWh == null) return { error: "usage" };
  const band = bands.find((b, i) => (i === 0 || annualMWh > b.fromMWh) && (b.toMWh == null || annualMWh <= b.toMWh));
  if (!band || band.perMWh == null || band.fixedPerYear == null) return { error: "band" };
  const perMWh = supplier.perMWh + band.perMWh + y.otePerMWh + y.tax;
  const monthly = (supplier.monthly ?? 0) + band.fixedPerYear / 12 + y.oteMonthly;
  return {
    unit: withVat(perMWh, y.vat) / 1000,
    monthly: withVat(monthly, y.vat),
    parts: { distribution: band.perMWh, fixedPerYear: band.fixedPerYear, band: { from: band.fromMWh, to: band.toMWh }, ote: y.oteMonthly, vat: y.vat },
  };
}
