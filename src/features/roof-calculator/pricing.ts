import { MATERIALS, type RoofInput } from "./model.ts";
import type { calculateMaterials } from "./materials.ts";

export function estimate(i: RoofInput, m: ReturnType<typeof calculateMaterials>) {
  const unitLabel =
    MATERIALS[i.material].unitKind === "pack"
      ? "уп."
      : MATERIALS[i.material].unitKind === "panel"
        ? "панель"
        : MATERIALS[i.material].unitKind === "tile"
          ? "шт."
          : "лист";
  const rows = [
    {
      name: MATERIALS[i.material].name,
      quantity: m.sheets,
      key: "sheetPrice" as const,
      unit: unitLabel,
      group: "cover" as const,
    },
    {
      name: "Конёк и доборные планки, 2 м",
      quantity: m.ridgePieces + m.hipPieces + m.extras.eavesFlashingPieces + m.extras.gableFlashingPieces,
      key: "ridgePrice" as const,
      unit: "шт.",
      group: "trim" as const,
    },
    {
      name: "Кровельные саморезы",
      quantity: m.screws,
      key: "screwPrice" as const,
      unit: "шт.",
      group: "trim" as const,
    },
    {
      name: "Пиломатериал (стропила, обрешётка)",
      quantity: Number(m.extras.lumberTotalM3.toFixed(2)),
      key: "lumberPrice" as const,
      unit: "м³",
      group: "lumber" as const,
    },
    {
      name: "Гидроизоляционная мембрана (рулон 75 м²)",
      quantity: m.extras.membraneRolls,
      key: "membranePrice" as const,
      unit: "рул.",
      group: "lumber" as const,
    },
    {
      name: "Водосточная система (жёлоб)",
      quantity: m.extras.gutterMeters,
      key: "gutterPrice" as const,
      unit: "м",
      group: "trim" as const,
    },
  ];
  return rows.map((r) => {
    const price = Number.isFinite(i[r.key]) && i[r.key] >= 0 ? i[r.key] : 0;
    return { ...r, price, total: r.quantity * price };
  });
}
