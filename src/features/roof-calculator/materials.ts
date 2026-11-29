import { MATERIALS, type Geometry, type RoofInput } from "./model.ts";
type P = [number, number];

function clip(points: P[], boundary: number, keepRight: boolean): P[] {
  const out: P[] = [];
  for (let k = 0; k < points.length; k++) {
    const p = points[k],
      q = points[(k + 1) % points.length];
    const inside = (v: P) => (keepRight ? v[0] >= boundary : v[0] <= boundary);
    if (inside(p)) out.push(p);
    if (inside(p) !== inside(q)) {
      const t = (boundary - p[0]) / (q[0] - p[0]);
      out.push([boundary, p[1] + t * (q[1] - p[1])]);
    }
  }
  return out;
}

export function coverCount(length: number, sheet: number, overlap: number) {
  if (length <= 0) return 0;
  return Math.max(1, 1 + Math.ceil((length - sheet - 1e-9) / (sheet - overlap)));
}

export function calculateMaterials(i: RoofInput, g: Geometry) {
  // Each strip is covered to its longest segment. Offcuts are not reused.
  const layout = g.panels.map((panel) => {
    const width = Math.max(...panel.points.map((p) => p[0]));
    const columns = Math.ceil(width / i.sheetWidth - 1e-9);
    const columnHeights: number[] = [];
    let sheets = 0;
    for (let c = 0; c < columns; c++) {
      const band = clip(clip(panel.points, c * i.sheetWidth, true), (c + 1) * i.sheetWidth, false);
      if (!band.length) {
        columnHeights.push(0);
        continue;
      }
      const ys = band.map((p) => p[1]);
      const bandH = Math.max(...ys) - Math.min(...ys);
      columnHeights.push(bandH);
      sheets += coverCount(bandH, i.sheetLength, i.overlap);
    }
    return { name: panel.name, columns, sheets, columnHeights };
  });

  const baseSheets = layout.reduce((n, p) => n + p.sheets, 0);
  const reserve = Math.ceil((baseSheets * i.waste) / 100 - 1e-9);
  const sheets = baseSheets + reserve;
  const ridgePieces = coverCount(g.ridge, 2, 0.1);
  const hipPieces = g.hips ? 4 * coverCount(g.hips / 4, 2, 0.1) : 0;

  // Substructure, under-roof membrane, trims, and gutters
  const rafterStep = 0.6;
  const rafterRows = Math.max(2, Math.ceil(g.roofLength / rafterStep) + 1);
  const slopesPerRow = i.type === "shed" ? 1 : 2;
  const rafterCount =
    i.type === "hip"
      ? rafterRows * 2 + 8
      : rafterRows * slopesPerRow;
  const singleRafterLength = g.slope + 0.1;
  const rafterTotalM = rafterCount * singleRafterLength;
  const rafterVolumeM3 = rafterTotalM * 0.05 * 0.15; // 50x150 mm beam

  const matPreset = MATERIALS[i.material];
  const battenRowsPerSlope = Math.max(2, Math.ceil(g.slope / matPreset.battenStep) + 1);
  const battenTotalM =
    i.type === "hip"
      ? (g.roofLength + (i.width + 2 * i.eaves)) * battenRowsPerSlope
      : g.panels.length * g.roofLength * battenRowsPerSlope;
  const battenVolumeM3 = battenTotalM * 0.025 * 0.1; // 25x100 mm board
  const counterBattenM = rafterTotalM; // 50x50 mm ventilation counter-battens

  const membraneRolls = Math.max(1, Math.ceil((g.area * (1 + i.waste / 100)) / 65));

  const eavesRunM =
    i.type === "hip"
      ? 2 * (i.length + 2 * i.eaves) + 2 * (i.width + 2 * i.eaves)
      : i.type === "shed"
        ? g.roofLength
        : 2 * g.roofLength;
  const gableRunM =
    i.type === "hip"
      ? 0
      : i.type === "shed"
        ? 2 * g.slope
        : 4 * g.slope;

  const eavesFlashingPieces = coverCount(eavesRunM, 2, 0.1);
  const gableFlashingPieces = coverCount(gableRunM, 2, 0.1);
  const gutterMeters = Math.ceil(eavesRunM);
  const downpipesCount = i.type === "shed" ? Math.max(1, Math.ceil(eavesRunM / 10)) : Math.max(2, Math.ceil(eavesRunM / 12));

  return {
    layout,
    baseSheets,
    reserve,
    sheets,
    ridgePieces,
    hipPieces,
    screws: Math.ceil(g.area * i.screws * (1 + i.waste / 100)),
    materialArea: g.area * (1 + i.waste / 100),
    purchasedWorkingArea: sheets * i.sheetWidth * i.sheetLength,
    extras: {
      rafterCount,
      singleRafterLength,
      rafterTotalM,
      rafterVolumeM3,
      battenTotalM,
      battenVolumeM3,
      counterBattenM,
      lumberTotalM3: rafterVolumeM3 + battenVolumeM3 + counterBattenM * 0.05 * 0.05,
      membraneRolls,
      eavesFlashingPieces,
      gableFlashingPieces,
      gutterMeters,
      downpipesCount,
      minRecommendedAngle: matPreset.minAngle,
    },
  };
}
