// Gas: per year the distribution price per MWh and the monthly capacity fee (stálý měsíční plat) per yearly-use band
// (households up to 63 MWh), the market operator's settlement price per MWh, the gas tax (households heating with
// gas are exempt) and VAT. All without VAT, as in the ERÚ decisions.
// EG.D's gas network passed to Gas Distribution s.r.o. in 2026; it stays under "egd" here.
export const REGULATED_GAS = {
  // Cenové rozhodnutí ERÚ č. 4/2023 – https://eru.gov.cz/sites/default/files/obsah/prilohy/erv062023.pdf
  2024: {
    vat: 0.21,
    tax: 0,
    otePerMWh: 1.49,
    oteMonthly: 0,
    distributors: {
      egd: [
        { fromMWh: 0, toMWh: 1.89, perMWh: 708.88, fixedPerYear: 1159.56 },
        { fromMWh: 1.89, toMWh: 7.56, perMWh: 479.5, fixedPerYear: 1590.24 },
        { fromMWh: 7.56, toMWh: 15, perMWh: 429.11, fixedPerYear: 1960.08 },
        { fromMWh: 15, toMWh: 25, perMWh: 403.42, fixedPerYear: 2323.32 },
        { fromMWh: 25, toMWh: 45, perMWh: 361.8, fixedPerYear: 3326.64 },
        { fromMWh: 45, toMWh: 63, perMWh: 324.88, fixedPerYear: 4921.56 },
      ],
      ppd: [
        { fromMWh: 0, toMWh: 1.89, perMWh: 665.24, fixedPerYear: 1243.56 },
        { fromMWh: 1.89, toMWh: 7.56, perMWh: 394.37, fixedPerYear: 1752.72 },
        { fromMWh: 7.56, toMWh: 15, perMWh: 358.27, fixedPerYear: 2014.44 },
        { fromMWh: 15, toMWh: 25, perMWh: 331.35, fixedPerYear: 2396.04 },
        { fromMWh: 25, toMWh: 45, perMWh: 272.64, fixedPerYear: 3826.68 },
        { fromMWh: 45, toMWh: 63, perMWh: 258.53, fixedPerYear: 4395.24 },
      ],
      gasnet: [
        { fromMWh: 0, toMWh: 1.89, perMWh: 654.46, fixedPerYear: 1159.20 },
        { fromMWh: 1.89, toMWh: 7.56, perMWh: 357.02, fixedPerYear: 1718.64 },
        { fromMWh: 7.56, toMWh: 15, perMWh: 322.84, fixedPerYear: 1965.84 },
        { fromMWh: 15, toMWh: 25, perMWh: 297.54, fixedPerYear: 2323.08 },
        { fromMWh: 25, toMWh: 45, perMWh: 248.19, fixedPerYear: 3519.84 },
        { fromMWh: 45, toMWh: 63, perMWh: 202.27, fixedPerYear: 5519.76 },
      ],
    },
  },
  // Cenové rozhodnutí ERÚ č. 10/2024 – https://eru.gov.cz/sites/default/files/obsah/prilohy/erv122024.pdf
  2025: {
    vat: 0.21,
    tax: 0,
    otePerMWh: 2.06,
    oteMonthly: 0,
    distributors: {
      egd: [
        { fromMWh: 0, toMWh: 1.89, perMWh: 794.03, fixedPerYear: 1298.76 },
        { fromMWh: 1.89, toMWh: 7.56, perMWh: 537.05, fixedPerYear: 1781.28 },
        { fromMWh: 7.56, toMWh: 15, perMWh: 480.91, fixedPerYear: 2192.52 },
        { fromMWh: 15, toMWh: 25, perMWh: 451.84, fixedPerYear: 2602.44 },
        { fromMWh: 25, toMWh: 45, perMWh: 405.65, fixedPerYear: 3713.64 },
        { fromMWh: 45, toMWh: 63, perMWh: 363.93, fixedPerYear: 5512.68 },
      ],
      ppd: [
        { fromMWh: 0, toMWh: 1.89, perMWh: 764.35, fixedPerYear: 1429.20 },
        { fromMWh: 1.89, toMWh: 7.56, perMWh: 453.28, fixedPerYear: 2013.84 },
        { fromMWh: 7.56, toMWh: 15, perMWh: 411.94, fixedPerYear: 2313.24 },
        { fromMWh: 15, toMWh: 25, perMWh: 380.75, fixedPerYear: 2755.08 },
        { fromMWh: 25, toMWh: 45, perMWh: 313.27, fixedPerYear: 4398.60 },
        { fromMWh: 45, toMWh: 63, perMWh: 297.39, fixedPerYear: 5034.84 },
      ],
      gasnet: [
        { fromMWh: 0, toMWh: 1.89, perMWh: 708.28, fixedPerYear: 1253.64 },
        { fromMWh: 1.89, toMWh: 7.56, perMWh: 386.18, fixedPerYear: 1859.16 },
        { fromMWh: 7.56, toMWh: 15, perMWh: 349.69, fixedPerYear: 2121.84 },
        { fromMWh: 15, toMWh: 25, perMWh: 321.94, fixedPerYear: 2512.08 },
        { fromMWh: 25, toMWh: 45, perMWh: 268.69, fixedPerYear: 3799.80 },
        { fromMWh: 45, toMWh: 63, perMWh: 219.24, fixedPerYear: 5946.48 },
      ],
    },
  },
  // Cenový výměr ERÚ č. 12/2025 – https://eru.gov.cz/sites/default/files/obsah/prilohy/erv162025.pdf
  2026: {
    vat: 0.21,
    tax: 0,
    otePerMWh: 1.86,
    oteMonthly: 0,
    distributors: {
      egd: [
        { fromMWh: 0, toMWh: 1.89, perMWh: 819.36, fixedPerYear: 1358.76 },
        { fromMWh: 1.89, toMWh: 7.56, perMWh: 559.08, fixedPerYear: 1849.20 },
        { fromMWh: 7.56, toMWh: 15, perMWh: 507.16, fixedPerYear: 2236.08 },
        { fromMWh: 15, toMWh: 25, perMWh: 468.9, fixedPerYear: 2798.52 },
        { fromMWh: 25, toMWh: 45, perMWh: 423.21, fixedPerYear: 3921.72 },
        { fromMWh: 45, toMWh: 63, perMWh: 378.62, fixedPerYear: 5894.28 },
      ],
      ppd: [
        { fromMWh: 0, toMWh: 1.89, perMWh: 799.79, fixedPerYear: 1496.52 },
        { fromMWh: 1.89, toMWh: 7.56, perMWh: 474.75, fixedPerYear: 2109.36 },
        { fromMWh: 7.56, toMWh: 15, perMWh: 426.2, fixedPerYear: 2470.68 },
        { fromMWh: 15, toMWh: 25, perMWh: 395.95, fixedPerYear: 2913.00 },
        { fromMWh: 25, toMWh: 45, perMWh: 327.85, fixedPerYear: 4596.60 },
        { fromMWh: 45, toMWh: 63, perMWh: 310.66, fixedPerYear: 5336.04 },
      ],
      gasnet: [
        { fromMWh: 0, toMWh: 1.89, perMWh: 751.81, fixedPerYear: 1331.28 },
        { fromMWh: 1.89, toMWh: 7.56, perMWh: 407.27, fixedPerYear: 1981.08 },
        { fromMWh: 7.56, toMWh: 15, perMWh: 369.11, fixedPerYear: 2263.80 },
        { fromMWh: 15, toMWh: 25, perMWh: 341.52, fixedPerYear: 2666.28 },
        { fromMWh: 25, toMWh: 45, perMWh: 284.49, fixedPerYear: 4072.92 },
        { fromMWh: 45, toMWh: 63, perMWh: 230.17, fixedPerYear: 6483.12 },
      ],
    },
  },
  // Cenový výměr ERÚ č. 10/2026 – https://eru.gov.cz/sites/default/files/obsah/prilohy/erv122026.pdf
  2027: {
    vat: 0.21,
    tax: 0,
    otePerMWh: 1.51,
    oteMonthly: 0,
    distributors: {
      egd: [
        { fromMWh: 0, toMWh: 1.89, perMWh: 830.37, fixedPerYear: 1376.64 },
        { fromMWh: 1.89, toMWh: 7.56, perMWh: 566.55, fixedPerYear: 1873.68 },
        { fromMWh: 7.56, toMWh: 15, perMWh: 513.91, fixedPerYear: 2265.60 },
        { fromMWh: 15, toMWh: 25, perMWh: 475.09, fixedPerYear: 2835.60 },
        { fromMWh: 25, toMWh: 45, perMWh: 428.75, fixedPerYear: 3973.92 },
        { fromMWh: 45, toMWh: 63, perMWh: 383.53, fixedPerYear: 5972.28 },
      ],
      ppd: [
        { fromMWh: 0, toMWh: 1.89, perMWh: 839.76, fixedPerYear: 1571.52 },
        { fromMWh: 1.89, toMWh: 7.56, perMWh: 498.55, fixedPerYear: 2214.84 },
        { fromMWh: 7.56, toMWh: 15, perMWh: 447.56, fixedPerYear: 2594.28 },
        { fromMWh: 15, toMWh: 25, perMWh: 415.78, fixedPerYear: 3058.68 },
        { fromMWh: 25, toMWh: 45, perMWh: 344.26, fixedPerYear: 4826.40 },
        { fromMWh: 45, toMWh: 63, perMWh: 326.2, fixedPerYear: 5602.80 },
      ],
      gasnet: [
        { fromMWh: 0, toMWh: 1.89, perMWh: 781.58, fixedPerYear: 1383.72 },
        { fromMWh: 1.89, toMWh: 7.56, perMWh: 423.38, fixedPerYear: 2059.08 },
        { fromMWh: 7.56, toMWh: 15, perMWh: 383.7, fixedPerYear: 2352.96 },
        { fromMWh: 15, toMWh: 25, perMWh: 355, fixedPerYear: 2771.28 },
        { fromMWh: 25, toMWh: 45, perMWh: 295.71, fixedPerYear: 4233.48 },
        { fromMWh: 45, toMWh: 63, perMWh: 239.22, fixedPerYear: 6738.96 },
      ],
    },
  },
};
