import type { Locale } from "@/lib/i18n/config";
import { localizedToolPath } from "@/lib/i18n/config";
import { seoHead } from "@/lib/seo";

const SITE_URL = "https://toolboxi.uz";

const metadata: Record<Locale, { title: string; description: string }> = {
  ru: {
    title: "Генератор маркировки упаковки (SVG, PNG, PDF) — знаки ГОСТ 14192 и ISO 780 — Toolboxi.uz",
    description:
      "Бесплатный конструктор и каталог 270 знаков маркировки упаковки в векторе (SVG, PNG, PDF): ГОСТ 14192-96, ISO 780, коды 01–98, косметика, текстиль, медицина ISO 15223-1, электроника, ДОПОГ/ADR, ЕАС и GHS.",
  },
  uz: {
    title: "Qadoq markalash generatori (SVG, PNG, PDF) — GOST 14192 va ISO 780 belgilari — Toolboxi.uz",
    description:
      "Qadoq va yuklarni markalash uchun 270 ta rasmiy vektor belgilar katalogi va konstruktori (SVG, PNG, PDF): GOST 14192-96, ISO 780, 01–98, kosmetika, tekstil, tibbiyot, elektronika, ADR, EAC va GHS.",
  },
  en: {
    title: "Packaging Symbols & Marking Generator (SVG, PNG, PDF) — ISO 780 & Recycling Codes — Toolboxi.uz",
    description:
      "Free online packaging symbols library and label layout generator: 270 vector ISO 780 / GOST 14192 handling signs, EU 97/129/EC recycling codes (01–98), cosmetics, textile care, medical ISO 15223-1, electronics, ADR, EAC/CE and GHS.",
  },
};

export function packagingSymbolsHead(locale: Locale) {
  const path = localizedToolPath("packaging-symbols", locale);
  return seoHead({
    ...metadata[locale],
    path,
    alternates: [
      { hrefLang: "en", href: `${SITE_URL}/tools/packaging-symbols/` },
      { hrefLang: "ru", href: `${SITE_URL}/ru/tools/packaging-symbols/` },
      { hrefLang: "uz", href: `${SITE_URL}/uz/tools/packaging-symbols/` },
      { hrefLang: "x-default", href: `${SITE_URL}/tools/packaging-symbols/` },
    ],
  });
}
