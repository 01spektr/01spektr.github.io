export type RoofType = "gable" | "hip" | "shed" | "mansard";
export type RoofMaterialId =
  | "tile"
  | "profile"
  | "shingle"
  | "standing_seam"
  | "ondulin"
  | "ceramic";
export type CurrencyCode = "UZS" | "USD" | "RUB" | "EUR";
export type Point = [number, number, number];
export type Panel = { name: string; points: [number, number][] };

export type RoofInput = {
  type: RoofType;
  mode: "angle" | "height";
  length: number;
  width: number;
  angle: number;
  height: number;
  eaves: number;
  gable: number;
  lowerAngle: number;
  breakRun: number;
  material: RoofMaterialId;
  sheetWidth: number;
  sheetLength: number;
  overlap: number;
  waste: number;
  screws: number;
  sheetPrice: number;
  ridgePrice: number;
  screwPrice: number;
  lumberPrice: number;
  membranePrice: number;
  gutterPrice: number;
  roofColor: string;
  currency: CurrencyCode;
};

export type Geometry = {
  area: number;
  projection: number;
  ridge: number;
  hips: number;
  height: number;
  angle: number;
  slope: number;
  faces: Point[][];
  panels: Panel[];
  profile: [number, number][];
  roofLength: number;
};

export const ROOF_NAMES: Record<RoofType, string> = {
  gable: "Двускатная",
  hip: "Вальмовая",
  shed: "Односкатная",
  mansard: "Мансардная",
};

export const MATERIALS: Record<
  RoofMaterialId,
  {
    name: string;
    sheetWidth: number;
    sheetLength: number;
    overlap: number;
    screws: number;
    minAngle: number;
    battenStep: number;
    unitKind: "sheet" | "pack" | "panel" | "tile";
  }
> = {
  tile: {
    name: "Металлочерепица",
    sheetWidth: 1.1,
    sheetLength: 4.5,
    overlap: 0.2,
    screws: 8,
    minAngle: 14,
    battenStep: 0.35,
    unitKind: "sheet",
  },
  profile: {
    name: "Профнастил",
    sheetWidth: 1.05,
    sheetLength: 3,
    overlap: 0.2,
    screws: 7,
    minAngle: 12,
    battenStep: 0.4,
    unitKind: "sheet",
  },
  shingle: {
    name: "Гибкая черепица",
    sheetWidth: 1.0,
    sheetLength: 3.0,
    overlap: 0.0,
    screws: 8,
    minAngle: 11,
    battenStep: 0.3,
    unitKind: "pack",
  },
  standing_seam: {
    name: "Кликфальц",
    sheetWidth: 0.51,
    sheetLength: 6.0,
    overlap: 0.0,
    screws: 6,
    minAngle: 16,
    battenStep: 0.3,
    unitKind: "panel",
  },
  ondulin: {
    name: "Ондулин / Еврошифер",
    sheetWidth: 0.76,
    sheetLength: 1.65,
    overlap: 0.17,
    screws: 10,
    minAngle: 10,
    battenStep: 0.45,
    unitKind: "sheet",
  },
  ceramic: {
    name: "Натуральная черепица",
    sheetWidth: 0.3,
    sheetLength: 0.34,
    overlap: 0.08,
    screws: 2,
    minAngle: 22,
    battenStep: 0.32,
    unitKind: "tile",
  },
};

export const ROOF_COLORS = [
  { hex: "#9a3b26", ral: "RAL 8004", label: { ru: "Терракота", en: "Terracotta", uz: "Terrakota" } },
  { hex: "#4b2e26", ral: "RAL 8017", label: { ru: "Шоколад", en: "Chocolate", uz: "Shokolad" } },
  { hex: "#374151", ral: "RAL 7024", label: { ru: "Графит", en: "Graphite", uz: "Grafit" } },
  { hex: "#1e4d3b", ral: "RAL 6005", label: { ru: "Зелёный мох", en: "Moss Green", uz: "Yashil" } },
  { hex: "#6b1d2f", ral: "RAL 3005", label: { ru: "Вишня", en: "Wine Red", uz: "Gilos" } },
  { hex: "#1e40af", ral: "RAL 5005", label: { ru: "Синий", en: "Cobalt Blue", uz: "Ko‘k" } },
] as const;

export const CURRENCIES: Record<CurrencyCode, { symbol: string; label: string }> = {
  UZS: { symbol: "сум", label: "UZS" },
  USD: { symbol: "$", label: "USD" },
  RUB: { symbol: "₽", label: "RUB" },
  EUR: { symbol: "€", label: "EUR" },
};

/** Returns the default estimate currency matching the active site locale. */
export function defaultCurrencyForLocale(locale: "ru" | "en" | "uz"): CurrencyCode {
  if (locale === "en") return "USD";
  if (locale === "ru") return "RUB";
  return "UZS";
}

export const DEFAULTS: RoofInput = {
  type: "gable",
  mode: "angle",
  length: 8,
  width: 6,
  angle: 30,
  height: 1.7320508075688772,
  eaves: 0.5,
  gable: 0.3,
  lowerAngle: 60,
  breakRun: 1.5,
  material: "tile",
  sheetWidth: 1.1,
  sheetLength: 4.5,
  overlap: 0.2,
  screws: 8,
  waste: 10,
  sheetPrice: 0,
  ridgePrice: 0,
  screwPrice: 0,
  lumberPrice: 0,
  membranePrice: 0,
  gutterPrice: 0,
  roofColor: "#9a3b26",
  currency: "UZS",
};

export const fmt = (n: number, digits = 2, locale: "ru" | "en" | "uz" = "ru") =>
  new Intl.NumberFormat(locale === "en" ? "en-US" : locale === "uz" ? "uz-UZ" : "ru-RU", {
    maximumFractionDigits: digits,
  }).format(n);
