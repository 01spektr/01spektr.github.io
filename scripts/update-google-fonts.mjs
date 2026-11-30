#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_FILE = path.resolve(__dirname, "../src/features/font-previewer/data/google-fonts.json");

const CATEGORY_MAP = {
  "Sans Serif": "sans",
  Serif: "serif",
  Display: "display",
  Handwriting: "handwriting",
  Monospace: "mono",
};

async function main() {
  console.log("Fetching official Google Fonts metadata...");
  const res = await fetch("https://fonts.google.com/metadata/fonts");
  if (!res.ok) {
    throw new Error(`Google Fonts metadata fetch failed: ${res.status} ${res.statusText}`);
  }
  const raw = await res.text();
  const data = JSON.parse(raw.replace(/^\)\]\}'\n/, ""));
  const list = data.familyMetadataList ?? [];

  const compact = list
    .filter((item) => item && item.isOpenSource !== false && item.family)
    .map((item) => {
      const fontKeys = Object.keys(item.fonts || {});
      const weightSet = new Set();
      let hasItalic = false;
      for (const key of fontKeys) {
        if (key.endsWith("i")) hasItalic = true;
        const w = parseInt(key, 10);
        if (Number.isFinite(w)) weightSet.add(w);
      }
      if (weightSet.size === 0) weightSet.add(400);

      const subsets = Array.isArray(item.subsets) ? item.subsets : [];
      const designers = Array.isArray(item.designers) ? item.designers.slice(0, 2).join(", ") : "";

      return {
        f: item.family,
        c: CATEGORY_MAP[item.category] ?? "sans",
        d: designers,
        w: [...weightSet].sort((a, b) => a - b),
        i: hasItalic,
        v: Array.isArray(item.axes) && item.axes.length > 0,
        cyr: subsets.includes("cyrillic"),
        lat: subsets.includes("latin"),
        lx: subsets.includes("latin-ext"),
        arb: subsets.includes("arabic"),
        jpn: subsets.includes("japanese"),
        kor: subsets.includes("korean"),
        p: Number(item.popularity) || 9999,
        t: Number(item.trending) || 9999,
        a: String(item.dateAdded || ""),
        n: Boolean(item.isNoto),
      };
    })
    .sort((a, b) => a.p - b.p);

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, JSON.stringify({ updatedAt: new Date().toISOString().slice(0, 10), fonts: compact }));

  const bytes = fs.statSync(OUT_FILE).size;
  const cyrCount = compact.filter((x) => x.cyr).length;
  console.log(
    `Saved ${compact.length} free Google Fonts (${cyrCount} Cyrillic, ${compact.filter((x) => x.v).length} variable) -> ${path.relative(process.cwd(), OUT_FILE)} (${(bytes / 1024).toFixed(1)} KB)`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
