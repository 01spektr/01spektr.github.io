import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { localizedInfoPath } from "@/lib/i18n/config";

const STORAGE_KEY = "toolboxi_cookie_consent";

const COPY = {
  ru: {
    text: "Мы используем локальное хранилище и файлы cookie для работы сервиса и будущей рекламы Google AdSense.",
    link: "Подробнее",
    accept: "Понятно",
  },
  uz: {
    text: "Sayt ishlashi va Google AdSense reklamasi uchun brauzer xotirasi va cookie fayllaridan foydalanamiz.",
    link: "Batafsil",
    accept: "Tushunarli",
  },
  en: {
    text: "We use browser storage and cookies for site functionality and Google AdSense advertising.",
    link: "Learn more",
    accept: "Got it",
  },
} as const;

export function CookieBanner() {
  const { locale } = useI18n();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(STORAGE_KEY)) {
        setVisible(true);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  if (!visible) return null;

  const t = COPY[locale] || COPY.ru;
  const privacyHref = localizedInfoPath("privacy", locale);

  const handleAccept = () => {
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore storage access errors
    }
    setVisible(false);
  };

  return (
    <aside
      aria-label="Cookie notice"
      className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-50 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-[#121826]/95 backdrop-blur-md p-3.5 shadow-lg flex flex-col sm:flex-row sm:items-center gap-3 text-xs text-slate-600 dark:text-slate-300 print:hidden"
    >
      <p className="leading-relaxed flex-1">
        {t.text}{" "}
        <a
          href={privacyHref}
          className="text-[#2563eb] dark:text-blue-400 font-semibold hover:underline whitespace-nowrap"
        >
          {t.link}
        </a>
      </p>
      <button
        type="button"
        onClick={handleAccept}
        className="shrink-0 px-3.5 py-1.5 rounded-xl bg-[#2563eb] hover:bg-blue-700 text-white font-semibold transition-colors cursor-pointer"
      >
        {t.accept}
      </button>
    </aside>
  );
}
