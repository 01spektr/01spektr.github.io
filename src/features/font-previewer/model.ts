export type FontCategoryCode = "sans" | "serif" | "display" | "handwriting" | "mono";
export type FontCategoryFilter = "all" | FontCategoryCode;
export type FontScriptFilter =
  | "all"
  | "cyrillic"
  | "latin"
  | "latin-ext"
  | "arabic"
  | "japanese"
  | "korean";
export type FontWeightChoice = "400" | "600" | "700" | "900" | "italic";
export type FontSortMode = "popular" | "trending" | "alpha" | "weights" | "newest";
export type FontCaseMode = "none" | "upper" | "lower";
export type FontViewMode = "grid" | "list";
export type PreviewTheme = "auto" | "light" | "dark" | "craft" | "navy";

export interface GoogleFontItem {
  /** Font family name (e.g. "Montserrat") */
  f: string;
  /** Category code */
  c: FontCategoryCode;
  /** Designers */
  d: string;
  /** Available numeric weights sorted ascending */
  w: number[];
  /** Supports italic */
  i: boolean;
  /** Variable font axes present */
  v: boolean;
  /** Cyrillic subset supported */
  cyr: boolean;
  /** Latin subset supported */
  lat: boolean;
  /** Latin-ext (supports Oʻ, Gʻ, Ş, Ç, Spanish/European diacritics) */
  lx: boolean;
  /** Arabic script supported */
  arb?: boolean;
  /** Japanese script supported */
  jpn?: boolean;
  /** Korean Hangul supported */
  kor?: boolean;
  /** Google Fonts popularity rank (1 = most popular) */
  p: number;
  /** Google Fonts trending rank */
  t: number;
  /** Date added YYYY-MM-DD */
  a: string;
  /** Is technical Noto family */
  n: boolean;
}

export interface FontFilterState {
  text: string;
  search: string;
  size: number;
  tracking: number;
  textCase: FontCaseMode;
  category: FontCategoryFilter;
  script: FontScriptFilter;
  weight: FontWeightChoice;
  onlyVariable: boolean;
  onlyMultiWeight: boolean;
  hideNoto: boolean;
  sort: FontSortMode;
  view: FontViewMode;
  previewTheme: PreviewTheme;
}

export const DEFAULT_FONT_STATE: FontFilterState = {
  text: "toolboxi.uz",
  search: "",
  size: 38,
  tracking: 0,
  textCase: "none",
  category: "all",
  script: "all",
  weight: "400",
  onlyVariable: false,
  onlyMultiWeight: false,
  hideNoto: true,
  sort: "popular",
  view: "grid",
  previewTheme: "auto",
};

export const PREVIEW_THEMES: Record<
  PreviewTheme,
  { bg: string; fg: string; border: string; badgeBg: string; badgeFg: string }
> = {
  auto: { bg: "", fg: "", border: "", badgeBg: "", badgeFg: "" },
  light: { bg: "#ffffff", fg: "#0f172a", border: "#e2e8f0", badgeBg: "#f1f5f9", badgeFg: "#475569" },
  dark: { bg: "#0f172a", fg: "#f8fafc", border: "#1e293b", badgeBg: "#1e293b", badgeFg: "#cbd5e1" },
  craft: { bg: "#eadbc4", fg: "#2b1d12", border: "#d6c1a3", badgeBg: "#dfd0b6", badgeFg: "#4a3322" },
  navy: { bg: "#101e36", fg: "#f5d078", border: "#22375a", badgeBg: "#1a2d4f", badgeFg: "#e5c16c" },
};

export type DetectedScript = "cyrillic" | "arabic" | "japanese" | "korean" | "latin" | "other";

export function detectTextScript(text: string): DetectedScript {
  const cleaned = text.trim();
  if (!cleaned) return "other";
  if (/[\u0400-\u04FF]/.test(cleaned)) return "cyrillic";
  if (/[\u0600-\u06FF\u0750-\u077F]/.test(cleaned)) return "arabic";
  if (/[\u3040-\u30FF\u4E00-\u9FFF]/.test(cleaned)) return "japanese";
  if (/[\uAC00-\uD7AF\u1100-\u11FF]/.test(cleaned)) return "korean";
  if (/[A-Za-zÀ-ÖØ-öø-ÿĀ-žʻ‘’]/.test(cleaned)) return "latin";
  return "other";
}

export function isFontCompatibleWithText(font: GoogleFontItem, text: string): boolean {
  const script = detectTextScript(text);
  if (script === "cyrillic") return font.cyr;
  if (script === "arabic") return Boolean(font.arb);
  if (script === "japanese") return Boolean(font.jpn);
  if (script === "korean") return Boolean(font.kor);
  if (script === "latin") return font.lat || font.lx;
  return true;
}

export function resolveFontWeight(
  font: GoogleFontItem,
  choice: FontWeightChoice,
): { weight: number; italic: boolean; exact: boolean } {
  const targetWeight = choice === "italic" ? 400 : Number(choice);
  const wantItalic = choice === "italic";
  const weights = font.w.length ? font.w : [400];

  if (weights.includes(targetWeight)) {
    return {
      weight: targetWeight,
      italic: wantItalic && font.i,
      exact: !wantItalic || font.i,
    };
  }

  // Pick closest available weight so preview always shows true glyph weight
  let best = weights[0];
  let bestDiff = Math.abs(best - targetWeight);
  for (const w of weights) {
    const diff = Math.abs(w - targetWeight);
    if (diff < bestDiff) {
      best = w;
      bestDiff = diff;
    }
  }
  return {
    weight: best,
    italic: wantItalic && font.i,
    exact: false,
  };
}

export function filterAndSortFonts(
  fonts: GoogleFontItem[],
  state: FontFilterState,
  favoriteNames?: Set<string>,
  onlyFavorites = false,
): GoogleFontItem[] {
  const query = state.search.trim().toLowerCase();

  const isCjkOrArabicScript =
    state.script === "arabic" || state.script === "japanese" || state.script === "korean";

  const filtered = fonts.filter((font) => {
    if (state.hideNoto && !isCjkOrArabicScript && font.n) return false;
    if (onlyFavorites && favoriteNames && !favoriteNames.has(font.f)) return false;
    if (state.category !== "all" && font.c !== state.category) return false;
    if (state.script === "cyrillic" && !font.cyr) return false;
    if (state.script === "latin" && !font.lat) return false;
    if (state.script === "latin-ext" && !font.lx) return false;
    if (state.script === "arabic" && !font.arb) return false;
    if (state.script === "japanese" && !font.jpn) return false;
    if (state.script === "korean" && !font.kor) return false;
    if (state.onlyVariable && !font.v) return false;
    if (state.onlyMultiWeight && font.w.length < 4) return false;
    if (state.weight === "italic" && !font.i) return false;
    if (query) {
      const hitName = font.f.toLowerCase().includes(query);
      const hitDesigner = font.d.toLowerCase().includes(query);
      if (!hitName && !hitDesigner) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    switch (state.sort) {
      case "popular":
        return a.p - b.p;
      case "trending":
        return a.t - b.t || a.p - b.p;
      case "alpha":
        return a.f.localeCompare(b.f);
      case "weights":
        return b.w.length - a.w.length || a.p - b.p;
      case "newest":
        return b.a.localeCompare(a.a) || a.p - b.p;
      default:
        return a.p - b.p;
    }
  });
  return sorted;
}

export function formatPreviewText(text: string, textCase: FontCaseMode): string {
  const value = text || "toolboxi.uz";
  if (textCase === "upper") return value.toLocaleUpperCase();
  if (textCase === "lower") return value.toLocaleLowerCase();
  return value;
}

export function serializeFontState(state: FontFilterState, compareList: string[] = []): URLSearchParams {
  const p = new URLSearchParams();
  if (state.text !== DEFAULT_FONT_STATE.text) p.set("text", state.text);
  if (state.search) p.set("q", state.search);
  if (state.size !== DEFAULT_FONT_STATE.size) p.set("size", String(state.size));
  if (state.tracking !== DEFAULT_FONT_STATE.tracking) p.set("track", String(state.tracking));
  if (state.textCase !== "none") p.set("case", state.textCase);
  if (state.category !== "all") p.set("cat", state.category);
  if (state.script !== "all") p.set("script", state.script);
  if (state.weight !== "400") p.set("weight", state.weight);
  if (state.onlyVariable) p.set("var", "1");
  if (state.onlyMultiWeight) p.set("multi", "1");
  if (!state.hideNoto) p.set("noto", "1");
  if (state.sort !== "popular") p.set("sort", state.sort);
  if (state.view !== "grid") p.set("view", state.view);
  if (state.previewTheme !== "auto") p.set("bg", state.previewTheme);
  if (compareList.length) p.set("cmp", compareList.slice(0, 4).join(","));
  return p;
}

export function deserializeFontState(p: URLSearchParams): {
  state: Partial<FontFilterState>;
  compareList: string[];
} {
  const out: Partial<FontFilterState> = {};
  const text = p.get("text");
  if (text !== null && text.length <= 120) out.text = text;
  const q = p.get("q");
  if (q !== null && q.length <= 60) out.search = q;

  const size = Number(p.get("size"));
  if (Number.isFinite(size) && size >= 18 && size <= 120) out.size = Math.round(size);

  const track = Number(p.get("track"));
  if (Number.isFinite(track) && track >= -6 && track <= 24) out.tracking = Math.round(track);

  const tc = p.get("case");
  if (tc === "none" || tc === "upper" || tc === "lower") out.textCase = tc;

  const cat = p.get("cat");
  if (cat === "all" || cat === "sans" || cat === "serif" || cat === "display" || cat === "handwriting" || cat === "mono")
    out.category = cat;

  const script = p.get("script");
  if (
    script === "all" ||
    script === "cyrillic" ||
    script === "latin" ||
    script === "latin-ext" ||
    script === "arabic" ||
    script === "japanese" ||
    script === "korean"
  )
    out.script = script;

  const weight = p.get("weight");
  if (weight === "400" || weight === "600" || weight === "700" || weight === "900" || weight === "italic")
    out.weight = weight;

  if (p.get("var") === "1") out.onlyVariable = true;
  if (p.get("multi") === "1") out.onlyMultiWeight = true;
  if (p.get("noto") === "1") out.hideNoto = false;

  const sort = p.get("sort");
  if (sort === "popular" || sort === "trending" || sort === "alpha" || sort === "weights" || sort === "newest")
    out.sort = sort;

  const view = p.get("view");
  if (view === "grid" || view === "list") out.view = view;

  const bg = p.get("bg");
  if (bg === "auto" || bg === "light" || bg === "dark" || bg === "craft" || bg === "navy")
    out.previewTheme = bg;

  const cmpRaw = p.get("cmp");
  const compareList = cmpRaw
    ? cmpRaw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 4)
    : [];

  return { state: out, compareList };
}
