import type { Locale } from "@/lib/i18n/config";
import { localizedToolPath } from "@/lib/i18n/config";
import { seoHead } from "@/lib/seo";

const SITE_URL = "https://toolboxi.uz";

const metadata: Record<Locale, { title: string; description: string }> = {
  ru: {
    title: "Подбор шрифтов онлайн по слову — тестер 1 961 шрифта Google Fonts (кириллица, PNG, ZIP) — Toolboxi.uz",
    description:
      "Бесплатный подбор и тестер 1 961 шрифта Google Fonts по вашему слову или названию бренда: кириллица, латиница Oʻ/Gʻ, арабский, фон этикетки, сравнение, PNG-логотип и ZIP.",
  },
  uz: {
    title: "Onlayn shrift tanlash va tekshirish — 1 961 ta bepul Google Fonts (Kirill, Lotin Oʻ/Gʻ, PNG) — Toolboxi.uz",
    description:
      "So‘zingiz yoki brend nomini kiriting va 1 961 ta bepul Google Fonts shriftida solishtiring: kirill va lotin Oʻ/Gʻ filtri, harf oralig‘i, etiketka foni, PNG va ZIP yuklab olish.",
  },
  en: {
    title: "Free Font Previewer & Wordmark Tester — 1,961 Google Fonts Live — Toolboxi.uz",
    description:
      "Type your word or brand name once and compare 1,961 free Google Fonts live: Cyrillic, Arabic, Japanese & Latin filters, tracking, packaging label themes, PNG & ZIP export.",
  },
};

export function fontPreviewerHead(locale: Locale) {
  const path = localizedToolPath("font-previewer", locale);
  return seoHead({
    ...metadata[locale],
    path,
    alternates: [
      { hrefLang: "en", href: `${SITE_URL}/tools/font-previewer/` },
      { hrefLang: "ru", href: `${SITE_URL}/ru/tools/font-previewer/` },
      { hrefLang: "uz", href: `${SITE_URL}/uz/tools/font-previewer/` },
      { hrefLang: "x-default", href: `${SITE_URL}/tools/font-previewer/` },
    ],
  });
}
