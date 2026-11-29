import type { Locale } from "@/lib/i18n/config";
import { localizedToolPath } from "@/lib/i18n/config";
import { seoHead } from "@/lib/seo";

const SITE_URL = "https://toolboxi.uz";

const metadata: Record<Locale, { title: string; description: string }> = {
  ru: {
    title: "3D Калькулятор крыши онлайн — площадь, стропила, раскрой и смета (PDF) — Toolboxi.uz",
    description:
      "Бесплатный 3D-калькулятор кровли: точный расчёт площади, угла наклона, металлочерепицы, профнастила, гибкой черепицы, стропил, обрешётки, плёнки, водостока и карты раскроя с экспортом в PDF.",
  },
  uz: {
    title: "3D Tom yopish kalkulyatori — maydon, stropila, listlar xaritasi va smeta (PDF) — Toolboxi.uz",
    description:
      "Bepul 3D onlayn tom kalkulyatori: tom maydoni, qiyaligi, metall cherepitsa, profnastil, yumshoq tom, stropila, panjara, plyonka va suv oqimi hisobi hamda PDF eksport.",
  },
  en: {
    title: "3D Roof Calculator Online — Pitch, Area, Framing, Cut Layout & PDF — Toolboxi.uz",
    description:
      "Free interactive 3D roof calculator: estimate roof pitch, area, metal tile, standing seam, shingles, rafters, battens, membrane, cut layout blueprint, and branded PDF report.",
  },
};

export function roofCalculatorHead(locale: Locale) {
  const path = localizedToolPath("roof-calculator", locale);
  return seoHead({
    ...metadata[locale],
    path,
    alternates: [
      { hrefLang: "en", href: `${SITE_URL}/tools/roof-calculator/` },
      { hrefLang: "ru", href: `${SITE_URL}/ru/tools/roof-calculator/` },
      { hrefLang: "uz", href: `${SITE_URL}/uz/tools/roof-calculator/` },
      { hrefLang: "x-default", href: `${SITE_URL}/tools/roof-calculator/` },
    ],
  });
}
