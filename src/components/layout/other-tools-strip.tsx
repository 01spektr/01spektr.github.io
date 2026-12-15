import { Link } from "@tanstack/react-router";
import { ArrowUpRight, LayoutGrid } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { localizedToolPath } from "@/lib/i18n/config";
import { TOOLS } from "@/lib/tools/catalog";

const TITLES = {
  ru: {
    heading: "Другие инструменты",
    all: "Все инструменты",
  },
  uz: {
    heading: "Boshqa vositalar",
    all: "Barcha vositalar",
  },
  en: {
    heading: "Other tools",
    all: "All tools",
  },
} as const;

export function OtherToolsStrip({ currentSlug }: { currentSlug?: string }) {
  const { locale } = useI18n();
  const copy = TITLES[locale] || TITLES.ru;
  const tools = TOOLS.filter((t) => t.available && t.slug !== currentSlug);

  if (tools.length === 0) return null;

  return (
    <section
      aria-label={copy.heading}
      className="px-4 pb-5 lg:px-8 lg:pb-6 print:hidden"
    >
      <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#121826] p-4 sm:p-5 shadow-2xs">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <LayoutGrid className="w-4 h-4 text-[#2563eb] shrink-0" />
            <h2 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
              {copy.heading}
            </h2>
          </div>
          <Link
            to="/tools"
            className="text-xs font-semibold text-[#2563eb] dark:text-blue-400 hover:underline shrink-0"
          >
            {copy.all} →
          </Link>
        </div>

        <div className="flex flex-wrap gap-2">
          {tools.map((tool) => (
            <Link
              key={tool.slug}
              to={localizedToolPath(tool.slug, locale)}
              className="group inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0b0f19] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-[#2563eb]/60 hover:bg-blue-50/60 dark:hover:bg-blue-950/30 hover:text-[#2563eb] dark:hover:text-blue-400 transition-colors"
            >
              <span>{tool.name[locale]}</span>
              <ArrowUpRight className="w-3 h-3 opacity-45 group-hover:opacity-100 transition-opacity" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
