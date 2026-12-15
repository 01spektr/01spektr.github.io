export const LOCALES = {
  ru: { label: "Русский", shortLabel: "RU", htmlLang: "ru", numberLocale: "ru-RU" },
  en: { label: "English", shortLabel: "EN", htmlLang: "en", numberLocale: "en-US" },
  uz: { label: "O‘zbekcha", shortLabel: "UZ", htmlLang: "uz", numberLocale: "uz-UZ" },
} as const;

export type Locale = keyof typeof LOCALES;

export const SUPPORTED_LOCALES = Object.keys(LOCALES) as Locale[];
export const DEFAULT_LOCALE: Locale = "en";

export function localeHomePath(locale: Locale): "/" | "/ru" | "/uz" {
  return locale === "en" ? "/" : `/${locale}`;
}

export function localeFromHomePath(path: string): Locale | null {
  const normalized = path.replace(/\/$/, "") || "/";
  if (normalized === "/") return DEFAULT_LOCALE;
  const code = normalized.slice(1);
  return isLocale(code) ? code : null;
}

const LOCALIZED_TOOL_SLUGS = new Set([
  "currency-rates",
  "vat-calculator",
  "customs-calculator",
  "loan-calculator",
  "qr-generator",
  "barcode-generator",
  "roof-calculator",
  "smart-calendar",
  "image-resize",
  "text-symbol-generator",
  "cmyk-convert",
  "color-palette",
  "world-timezones",
  "uuid-generator",
  "truck-fuel-calculator",
  "math-solver",
  "packaging-symbols",
  "font-previewer",
]);
const LOCALIZED_INFO_PAGES = new Set(["about", "contact", "privacy", "terms"]);

export function localeFromPath(path: string): Locale | null {
  const normalized = path.replace(/\/$/, "") || "/";
  const [, firstSegment] = normalized.split("/");
  if (isLocale(firstSegment)) return firstSegment;
  return null;
}

export function localizedToolPath(slug: string, locale: Locale): string {
  if (!LOCALIZED_TOOL_SLUGS.has(slug) || locale === DEFAULT_LOCALE) {
    return `/tools/${slug}`;
  }
  return `/${locale}/tools/${slug}`;
}

export function localizedCategoryPath(id: string, locale: Locale): string {
  return locale === DEFAULT_LOCALE ? `/categories/${id}` : `/${locale}/categories/${id}`;
}

export function localizedInfoPath(page: "about" | "contact" | "privacy" | "terms", locale: Locale): string {
  return locale === DEFAULT_LOCALE ? `/${page}` : `/${locale}/${page}`;
}

export function localizedPathForLocale(path: string, locale: Locale): string | null {
  const normalized = path.replace(/\/$/, "") || "/";
  if (localeFromHomePath(normalized) !== null) return localeHomePath(locale);
  const infoMatch = normalized.match(/^\/(?:ru\/|uz\/)?(about|contact|privacy|terms)$/);
  if (infoMatch && LOCALIZED_INFO_PAGES.has(infoMatch[1])) {
    return localizedInfoPath(infoMatch[1] as "about" | "contact" | "privacy" | "terms", locale);
  }
  const catMatch = normalized.match(/^\/(?:ru\/|uz\/)?categories\/([^/]+)$/);
  if (catMatch) {
    return localizedCategoryPath(catMatch[1], locale);
  }
  const toolMatch = normalized.match(/^\/(?:ru\/|uz\/)?tools\/([^/]+)$/);
  if (!toolMatch || !LOCALIZED_TOOL_SLUGS.has(toolMatch[1])) return null;
  return localizedToolPath(toolMatch[1], locale);
}

export function isLocale(value: string | null | undefined): value is Locale {
  return Boolean(value && value in LOCALES);
}

export function detectBrowserLocale(languages: readonly string[]): Locale {
  for (const language of languages) {
    const exact = language.toLowerCase().split("-")[0];
    if (isLocale(exact)) return exact;
  }
  return DEFAULT_LOCALE;
}
