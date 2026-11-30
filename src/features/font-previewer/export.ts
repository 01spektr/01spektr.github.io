import { strToU8, zipSync } from "fflate";
import { buildFullFamilyCssUrl } from "./loader";
import type { GoogleFontItem } from "./model";

export function buildHtmlEmbedSnippet(font: GoogleFontItem): string {
  const url = buildFullFamilyCssUrl(font);
  return `<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link href="${url}" rel="stylesheet">`;
}

export function buildCssFontFamilyRule(font: GoogleFontItem): string {
  const fallback =
    font.c === "serif"
      ? "serif"
      : font.c === "mono"
        ? "monospace"
        : font.c === "handwriting"
          ? "cursive"
          : "sans-serif";
  return `font-family: '${font.f}', ${fallback};`;
}

export function getGoogleFontsSpecimenUrl(font: GoogleFontItem): string {
  return `https://fonts.google.com/specimen/${encodeURIComponent(font.f).replace(/%20/g, "+")}`;
}

function slugifyFontName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/**
 * Fetches WOFF2 binaries + CSS from Google Fonts CDN (CORS *) and packages them
 * into a clean ZIP archive together with local @font-face CSS and usage instructions.
 */
export async function downloadFontPackageZip(font: GoogleFontItem): Promise<void> {
  const cssUrl = buildFullFamilyCssUrl(font);
  const cssRes = await fetch(cssUrl);
  if (!cssRes.ok) {
    throw new Error(`CSS fetch failed: ${cssRes.status}`);
  }
  const cssText = await cssRes.text();

  const matches = [...cssText.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)];
  const uniqueUrls = Array.from(new Set(matches.map((m) => m[1])));
  if (!uniqueUrls.length) {
    throw new Error("No font file URLs found in stylesheet");
  }

  const slug = slugifyFontName(font.f);
  const files: Record<string, Uint8Array> = {};
  let rewrittenCss = cssText;

  await Promise.all(
    uniqueUrls.slice(0, 24).map(async (url, idx) => {
      const res = await fetch(url);
      if (!res.ok) return;
      const extMatch = url.match(/\.(woff2|woff|ttf)(?:$|\?)/i);
      const ext = extMatch ? extMatch[1].toLowerCase() : "woff2";
      const fileName = `${slug}-${idx + 1}.${ext}`;
      files[`fonts/${fileName}`] = new Uint8Array(await res.arrayBuffer());
      rewrittenCss = rewrittenCss.split(url).join(`./fonts/${fileName}`);
    }),
  );

  if (!Object.keys(files).length) {
    throw new Error("Could not download font files");
  }

  files["font.css"] = strToU8(rewrittenCss);
  files["README.txt"] = strToU8(
    [
      `Font: ${font.f}`,
      font.d ? `Designers: ${font.d}` : null,
      `Google Fonts page: ${getGoogleFontsSpecimenUrl(font)}`,
      "",
      "License: Free open-source font from Google Fonts (typically SIL Open Font License 1.1 or Apache 2.0).",
      "See the official specimen page above for full license text & desktop TTF package.",
      "",
      `CSS usage:\n${buildCssFontFamilyRule(font)}`,
      `Generated via Toolboxi.uz`,
    ]
      .filter(Boolean)
      .join("\n"),
  );

  const zipped = zipSync(files, { level: 6 });
  triggerBlobDownload(new Blob([zipped as unknown as BlobPart], { type: "application/zip" }), `${slug}-webfont.zip`);
}

/** Renders the typed word in the chosen Google Font onto a high-res PNG sticker (transparent or colored bg) */
export async function downloadWordPreviewPng(opts: {
  font: GoogleFontItem;
  text: string;
  weight: number;
  italic: boolean;
  trackingPx: number;
  bgColor?: string;
  textColor: string;
}): Promise<void> {
  const { font, text, weight, italic, trackingPx, bgColor, textColor } = opts;
  if (typeof document === "undefined") return;

  const fontSpec = `${italic ? "italic " : ""}${weight} 140px "${font.f}", sans-serif`;
  try {
    await document.fonts.load(fontSpec, text);
    await document.fonts.ready;
  } catch {
    // Fallback gracefully
  }

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.font = fontSpec;
  const letterSpacingSupported = "letterSpacing" in ctx;
  if (letterSpacingSupported) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${trackingPx * 2.5}px`;
  }

  const metrics = ctx.measureText(text);
  const padX = 96;
  const padY = 84;
  const width = Math.max(420, Math.ceil(metrics.width) + padX * 2);
  const height = 280 + padY;

  canvas.width = width;
  canvas.height = height;

  if (bgColor) {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, width, height);
  }

  ctx.font = fontSpec;
  if (letterSpacingSupported) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${trackingPx * 2.5}px`;
  }
  ctx.fillStyle = textColor;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, width / 2, height / 2);

  await new Promise<void>((resolve) => {
    canvas.toBlob((blob) => {
      if (blob) {
        triggerBlobDownload(blob, `${slugifyFontName(font.f)}-preview.png`);
      }
      resolve();
    }, "image/png");
  });
}
