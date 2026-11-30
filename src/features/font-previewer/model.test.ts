import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  DEFAULT_FONT_STATE,
  deserializeFontState,
  detectTextScript,
  filterAndSortFonts,
  isFontCompatibleWithText,
  resolveFontWeight,
  serializeFontState,
  type GoogleFontItem,
} from "./model.ts";

const raw = JSON.parse(
  fs.readFileSync(path.resolve(import.meta.dirname, "./data/google-fonts.json"), "utf8"),
) as { updatedAt: string; fonts: GoogleFontItem[] };

const fonts = raw.fonts;

test("scraped Google Fonts catalog has full open-source collection", () => {
  assert.ok(fonts.length >= 1800, `Expected 1800+ Google fonts, got ${fonts.length}`);
  assert.ok(fonts.some((x) => x.f === "Montserrat" && x.cyr && x.lat));
  assert.ok(fonts.some((x) => x.f === "Roboto" && x.p <= 5));
});

test("filterAndSortFonts filters by category, Cyrillic script, variable, and search", () => {
  const allNonNoto = filterAndSortFonts(fonts, DEFAULT_FONT_STATE);
  assert.ok(allNonNoto.length >= 1600);
  assert.ok(allNonNoto.every((x) => !x.n));

  const cyrDisplay = filterAndSortFonts(fonts, {
    ...DEFAULT_FONT_STATE,
    category: "display",
    script: "cyrillic",
  });
  assert.ok(cyrDisplay.length >= 30);
  assert.ok(cyrDisplay.every((x) => x.c === "display" && x.cyr));

  const searchHit = filterAndSortFonts(fonts, {
    ...DEFAULT_FONT_STATE,
    search: "Playfair",
  });
  assert.ok(searchHit.some((x) => x.f.includes("Playfair Display")));
});

test("sorting by alpha and weights orders results cleanly", () => {
  const byAlpha = filterAndSortFonts(fonts, { ...DEFAULT_FONT_STATE, sort: "alpha" });
  assert.ok(byAlpha[0].f.localeCompare(byAlpha[1].f) <= 0);

  const byWeights = filterAndSortFonts(fonts, { ...DEFAULT_FONT_STATE, sort: "weights" });
  assert.ok(byWeights[0].w.length >= byWeights[1].w.length);
});

test("detectTextScript and compatibility accurately warn on Cyrillic vs Latin", () => {
  assert.equal(detectTextScript("Молоко"), "cyrillic");
  assert.equal(detectTextScript("toolboxi.uz"), "latin");
  assert.equal(detectTextScript("Corazón"), "latin");
  assert.equal(detectTextScript("القهوة"), "arabic");
  assert.equal(detectTextScript("東京"), "japanese");
  assert.equal(detectTextScript("서울"), "korean");

  const latinOnly: GoogleFontItem = {
    f: "Pacifico",
    c: "handwriting",
    d: "Vernon Adams",
    w: [400],
    i: false,
    v: false,
    cyr: false,
    lat: true,
    lx: true,
    p: 40,
    t: 60,
    a: "2011-01-01",
    n: false,
  };
  assert.equal(isFontCompatibleWithText(latinOnly, "ASMO"), true);
  assert.equal(isFontCompatibleWithText(latinOnly, "Молоко"), false);
});

test("resolveFontWeight finds closest weight safely", () => {
  const onlyRegular: GoogleFontItem = {
    f: "Anton",
    c: "display",
    d: "Vernon Adams",
    w: [400],
    i: false,
    v: false,
    cyr: true,
    lat: true,
    lx: true,
    p: 30,
    t: 50,
    a: "2011-01-01",
    n: false,
  };
  assert.deepEqual(resolveFontWeight(onlyRegular, "700"), {
    weight: 400,
    italic: false,
    exact: false,
  });
});

test("URL serialize / deserialize preserves filter state and compare list", () => {
  const params = serializeFontState(
    {
      ...DEFAULT_FONT_STATE,
      text: "Toolboxi",
      size: 64,
      tracking: 4,
      textCase: "upper",
      category: "serif",
      script: "cyrillic",
      weight: "700",
      previewTheme: "craft",
      view: "list",
    },
    ["Montserrat", "Playfair Display"],
  );
  const restored = deserializeFontState(params);
  assert.equal(restored.state.text, "Toolboxi");
  assert.equal(restored.state.size, 64);
  assert.equal(restored.state.tracking, 4);
  assert.equal(restored.state.textCase, "upper");
  assert.equal(restored.state.category, "serif");
  assert.equal(restored.state.script, "cyrillic");
  assert.equal(restored.state.previewTheme, "craft");
  assert.deepEqual(restored.compareList, ["Montserrat", "Playfair Display"]);
});
