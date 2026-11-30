import { resolveFontWeight, type FontWeightChoice, type GoogleFontItem } from "./model";

const loadedKeys = new Set<string>();
const loadedFullFamilies = new Set<string>();

function uniqueCharsForRequest(previewText: string): string {
  const raw = (previewText || "toolboxi.uz").trim() || "toolboxi.uz";
  // Include uppercase + lowercase variants + digits/punctuation fallback so toggling case doesn't miss glyphs
  const combined = `${raw}${raw.toLocaleUpperCase()}${raw.toLocaleLowerCase()} AaBb0123456789`;
  const unique = Array.from(new Set(Array.from(combined))).slice(0, 120);
  return unique.join("");
}

/** Build a Google Fonts CSS2 URL for up to ~12 font families with &text= subsetting for instant preview */
export function buildPreviewBatchUrl(
  fonts: GoogleFontItem[],
  weightChoice: FontWeightChoice,
  previewText: string,
): string {
  const params = fonts.map((font) => {
    const resolved = resolveFontWeight(font, weightChoice);
    const axis = resolved.italic ? `ital,wght@1,${resolved.weight}` : `wght@${resolved.weight}`;
    return `family=${encodeURIComponent(font.f)}:${axis}`;
  });
  const textParam = encodeURIComponent(uniqueCharsForRequest(previewText));
  return `https://fonts.googleapis.com/css2?${params.join("&")}&text=${textParam}&display=swap`;
}

/** Build the full CSS2 URL loading all weights & styles for a single family */
export function buildFullFamilyCssUrl(font: GoogleFontItem): string {
  const family = encodeURIComponent(font.f);
  const weights = font.w.length ? font.w : [400];
  if (font.i) {
    const tuples = [
      ...weights.map((w) => `0,${w}`),
      ...weights.map((w) => `1,${w}`),
    ];
    return `https://fonts.googleapis.com/css2?family=${family}:ital,wght@${tuples.join(";")}&display=swap`;
  }
  return `https://fonts.googleapis.com/css2?family=${family}:wght@${weights.join(";")}&display=swap`;
}

/** Ensure visible preview fonts are injected in batched lightweight CSS2 <link> tags */
export function ensurePreviewFontsLoaded(
  fonts: GoogleFontItem[],
  weightChoice: FontWeightChoice,
  previewText: string,
): void {
  if (typeof document === "undefined" || !fonts.length) return;

  const chars = uniqueCharsForRequest(previewText);
  const pending: GoogleFontItem[] = [];

  for (const font of fonts) {
    const resolved = resolveFontWeight(font, weightChoice);
    const key = `${font.f}|${resolved.weight}|${resolved.italic ? 1 : 0}|${chars}`;
    if (!loadedKeys.has(key) && !loadedFullFamilies.has(font.f)) {
      loadedKeys.add(key);
      pending.push(font);
    }
  }

  if (!pending.length) return;

  // Keep head tidy if user browses dozens of pages & words
  const existingLinks = document.head.querySelectorAll('link[data-gf-preview="1"]');
  if (existingLinks.length > 45) {
    for (let i = 0; i < existingLinks.length - 30; i++) {
      existingLinks[i].remove();
    }
  }

  // Batch 12 families per stylesheet link (well under URL limit, minimal HTTP round-trips)
  const chunkSize = 12;
  for (let i = 0; i < pending.length; i += chunkSize) {
    const chunk = pending.slice(i, i + chunkSize);
    const href = buildPreviewBatchUrl(chunk, weightChoice, previewText);
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    link.setAttribute("data-gf-preview", "1");
    document.head.appendChild(link);
  }
}

/** Load the complete character set and all weights for an inspected or compared font */
export function ensureFullFontLoaded(font: GoogleFontItem): void {
  if (typeof document === "undefined") return;
  if (loadedFullFamilies.has(font.f)) return;
  loadedFullFamilies.add(font.f);

  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = buildFullFamilyCssUrl(font);
  link.setAttribute("data-gf-full", font.f);
  document.head.appendChild(link);
}
