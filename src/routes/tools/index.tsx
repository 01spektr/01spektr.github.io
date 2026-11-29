import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, Clock3, Search, X } from "lucide-react";
import { ToolCard } from "@/components/tool-card";
import { useI18n } from "@/lib/i18n";
import { localizedCategoryPath, localizedToolPath } from "@/lib/i18n/config";
import { iconByName } from "@/lib/icons";
import { CATEGORIES, TOOLS, toolsByCategory, type CategoryId } from "@/lib/tools/catalog";
import { toolAccent } from "@/lib/tools/visuals";
import { seoHead } from "@/lib/seo";

export const Route = createFileRoute("/tools/")({
  component: ToolsIndex,
  head: () =>
    seoHead({
      title: "All Free Online Tools — Toolboxi.uz",
      description:
        "Free online calculators, converters, and generators for design, packaging, logistics, finance, math, and everyday work.",
      path: "/tools",
    }),
});

// Lead with the richest live categories so users immediately see finished tools at the top
const DISPLAY_CATEGORY_ORDER: CategoryId[] = [
  "design-print",
  "finance",
  "logistics",
  "business",
  "math",
  "ai-text",
  "everyday",
  "developers",
  "construction",
];

function ToolsIndex() {
  const { t, locale } = useI18n();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCat, setSelectedCat] = useState<CategoryId | "all">("all");

  const readyCount = TOOLS.filter((x) => x.available).length;
  const upcomingCount = TOOLS.length - readyCount;

  const uiCopy = {
    ru: {
      searchPlaceholder: "Поиск инструмента: маркировка, QR, НДС, топливо...",
      allCategories: "Все",
      statsText: `${readyCount} готовых инструментов в ${CATEGORIES.length} категориях`,
      roadmapTitle: "Скоро в каталоге",
      roadmapSubtitle: "Инструменты в активной разработке",
      emptyTitle: "По вашему запросу ничего не найдено",
      emptyReset: "Сбросить поиск",
    },
    uz: {
      searchPlaceholder: "Vosita qidirish: markalash, QR, QQS, yoqilg‘i...",
      allCategories: "Barchasi",
      statsText: `${CATEGORIES.length} bo‘limda ${readyCount} ta tayyor vosita`,
      roadmapTitle: "Tez kunda qo‘shiladi",
      roadmapSubtitle: "Ishlab chiqish jarayonidagi vositalar",
      emptyTitle: "So‘rovingiz bo‘yicha hech narsa topilmadi",
      emptyReset: "Qidiruvni tozalash",
    },
    en: {
      searchPlaceholder: "Search tools: packaging, QR, VAT, fuel, math...",
      allCategories: "All",
      statsText: `${readyCount} live tools across ${CATEGORIES.length} categories`,
      roadmapTitle: "Coming soon",
      roadmapSubtitle: "Upcoming tools currently in development",
      emptyTitle: "No tools matched your search",
      emptyReset: "Reset search",
    },
  }[locale];

  const orderedCategories = useMemo(() => {
    const map = new Map(CATEGORIES.map((c) => [c.id, c]));
    return DISPLAY_CATEGORY_ORDER.map((id) => map.get(id)).filter(
      (c): c is (typeof CATEGORIES)[number] => Boolean(c),
    );
  }, []);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchesSearch = (tool: (typeof TOOLS)[number]) => {
    if (!normalizedQuery) return true;
    const hay = [
      tool.name.ru,
      tool.name.en,
      tool.name.uz,
      tool.description.ru,
      tool.description.en,
      tool.description.uz,
      ...tool.keywords,
    ]
      .join(" ")
      .toLowerCase();
    return hay.includes(normalizedQuery);
  };

  const liveSections = useMemo(() => {
    const cats =
      selectedCat === "all"
        ? orderedCategories
        : orderedCategories.filter((c) => c.id === selectedCat);

    return cats
      .map((cat) => ({
        cat,
        items: toolsByCategory(cat.id).filter((tool) => tool.available && matchesSearch(tool)),
      }))
      .filter((sec) => sec.items.length > 0);
  }, [orderedCategories, selectedCat, normalizedQuery]);

  const upcomingTools = useMemo(() => {
    return orderedCategories.flatMap((cat) => {
      if (selectedCat !== "all" && cat.id !== selectedCat) return [];
      return toolsByCategory(cat.id).filter((tool) => !tool.available && matchesSearch(tool));
    });
  }, [orderedCategories, selectedCat, normalizedQuery]);

  return (
    <div className="mx-auto max-w-[1380px] w-full pb-14 space-y-8">
      {/* Calm Editorial Hero Header */}
      <section className="rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#121826] p-5 sm:p-7 shadow-2xs">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-1.5 max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563eb] dark:text-blue-400">
              <CheckCircle2 className="size-3.5" />
              <span>{uiCopy.statsText}</span>
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {t("tools.title")}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              {t("tools.subtitle")}
            </p>
          </div>

          <div className="relative w-full lg:w-[380px]">
            <Search className="size-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={uiCopy.searchPlaceholder}
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0b0f19] border border-slate-200/90 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-[#2563eb] transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="size-4" />
              </button>
            )}
          </div>
        </div>

        {/* Clean Single-Row Category Filter Bar */}
        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCat("all")}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
              selectedCat === "all"
                ? "bg-[#2563eb] text-white"
                : "bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700"
            }`}
          >
            {uiCopy.allCategories}
          </button>
          {orderedCategories.map((cat) => {
            const CatIcon = iconByName(cat.icon);
            const active = selectedCat === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCat(active ? "all" : cat.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                  active
                    ? "bg-[#2563eb] text-white"
                    : "bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700"
                }`}
              >
                <CatIcon className="size-3.5 opacity-75" />
                <span>{cat.name[locale]}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Ready Tools by Category */}
      {liveSections.length === 0 && upcomingTools.length === 0 ? (
        <div className="rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#121826] p-12 text-center space-y-3">
          <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {uiCopy.emptyTitle}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setSelectedCat("all");
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563eb] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition cursor-pointer"
          >
            {uiCopy.emptyReset}
          </button>
        </div>
      ) : (
        <div className="space-y-12">
          {liveSections.map(({ cat, items }) => {
            const CatIcon = iconByName(cat.icon);
            return (
              <section key={cat.id} className="space-y-4">
                <h2 className="flex items-center gap-2.5">
                  <Link
                    to={localizedCategoryPath(cat.slug, locale)}
                    className="group inline-flex items-center gap-2.5 rounded-xl text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 transition-colors hover:text-[#2563eb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
                    aria-label={`${cat.name[locale]} — ${t("tools.openCategory")}`}
                  >
                    <span className="grid size-8 place-items-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#2563eb] dark:text-blue-400">
                      <CatIcon className="size-4" />
                    </span>
                    <span>{cat.name[locale]}</span>
                    <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {items.length}
                    </span>
                    <span className="grid size-7 place-items-center rounded-full bg-primary/8 text-primary transition-transform group-hover:translate-x-0.5">
                      <ArrowRight className="size-4" />
                    </span>
                  </Link>
                </h2>
                <div className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((tool) => (
                    <ToolCard key={tool.id} tool={tool} />
                  ))}
                </div>
              </section>
            );
          })}

          {/* Compact Roadmap Section for Upcoming ("Soon") Tools */}
          {upcomingTools.length > 0 && (
            <section className="pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-8 place-items-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                    <Clock3 className="size-4" />
                  </span>
                  <div>
                    <h2 className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
                      {uiCopy.roadmapTitle}{" "}
                      <span className="ml-1 rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-semibold text-slate-500">
                        {upcomingTools.length || upcomingCount}
                      </span>
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {uiCopy.roadmapSubtitle}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {upcomingTools.map((tool) => {
                  const Icon = iconByName(tool.icon);
                  const accent = toolAccent(tool.slug);
                  return (
                    <Link
                      key={tool.id}
                      to={localizedToolPath(tool.slug, locale)}
                      className="group flex items-start gap-3.5 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-[#121826]/70 p-4 transition hover:border-slate-300 dark:hover:border-slate-700 hover:bg-white dark:hover:bg-[#121826]"
                    >
                      <span
                        className="grid size-10 shrink-0 place-items-center rounded-xl text-white/95 opacity-85"
                        style={{ backgroundColor: accent }}
                      >
                        <Icon className="size-5" />
                      </span>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                            {tool.name[locale]}
                          </h3>
                          <span className="shrink-0 rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                            {t("tools.soon")}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                          {tool.description[locale]}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
