import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Columns2,
  Download,
  Heart,
  HelpCircle,
  LayoutGrid,
  List,
  Plus,
  RotateCcw,
  Search,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Type,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useI18n } from "@/lib/i18n";
import { localeHomePath, localizedCategoryPath, localizedToolPath } from "@/lib/i18n/config";
import { recordHistory } from "@/lib/tools/history";
import { buildShareUrl, shareUrl } from "@/lib/tools/share";
import rawCatalog from "./data/google-fonts.json";
import { FONT_PREVIEWER_COPY } from "./i18n";
import { ensurePreviewFontsLoaded } from "./loader";
import {
  DEFAULT_FONT_STATE,
  PREVIEW_THEMES,
  deserializeFontState,
  detectTextScript,
  filterAndSortFonts,
  formatPreviewText,
  isFontCompatibleWithText,
  resolveFontWeight,
  serializeFontState,
  type FontCategoryFilter,
  type FontFilterState,
  type FontScriptFilter,
  type FontSortMode,
  type FontWeightChoice,
  type GoogleFontItem,
  type PreviewTheme,
} from "./model";
import { FontInspectorModal } from "./components/FontInspectorModal";
import { FontCompareBar, FontCompareModal } from "./components/FontCompareBar";
import { downloadFontPackageZip, getGoogleFontsSpecimenUrl } from "./export";

const ALL_FONTS = (rawCatalog as { updatedAt: string; fonts: GoogleFontItem[] }).fonts;
const FAVORITES_KEY = "toolboxi-font-favorites-v1";
const PAGE_STEP = 24;

const CATEGORY_ORDER: FontCategoryFilter[] = ["all", "sans", "serif", "display", "handwriting", "mono"];
const SCRIPT_ORDER: FontScriptFilter[] = [
  "all",
  "cyrillic",
  "latin",
  "latin-ext",
  "arabic",
  "japanese",
  "korean",
];
const WEIGHT_ORDER: FontWeightChoice[] = ["400", "600", "700", "900", "italic"];
const THEME_ORDER: PreviewTheme[] = ["auto", "light", "dark", "craft", "navy"];

function readStoredFavorites(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function FontPreviewerPage() {
  const { locale } = useI18n();
  const copy = FONT_PREVIEWER_COPY[locale];

  const [state, setState] = useState<FontFilterState>({ ...DEFAULT_FONT_STATE });
  const [pageSize, setPageSize] = useState(PAGE_STEP);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [compareNames, setCompareNames] = useState<string[]>([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [inspectedFont, setInspectedFont] = useState<GoogleFontItem | null>(null);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [downloadingFamily, setDownloadingFamily] = useState<string | null>(null);

  const [guideOpen, setGuideOpen] = useState<[boolean, boolean, boolean]>([false, false, false]);

  useEffect(() => {
    setFavorites(readStoredFavorites());
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const restored = deserializeFontState(params);
      if (Object.keys(restored.state).length) {
        setState((prev) => ({ ...prev, ...restored.state }));
      }
      if (restored.compareList.length) {
        setCompareNames(restored.compareList);
      }
    }
  }, []);

  const patch = (next: Partial<FontFilterState>) => {
    setState((prev) => ({ ...prev, ...next }));
    setPageSize(PAGE_STEP);
  };

  const favoriteSet = useMemo(() => new Set(favorites), [favorites]);
  const compareSet = useMemo(() => new Set(compareNames), [compareNames]);

  const filteredFonts = useMemo(
    () => filterAndSortFonts(ALL_FONTS, state, favoriteSet, onlyFavorites),
    [state, favoriteSet, onlyFavorites],
  );

  const visibleFonts = useMemo(
    () => filteredFonts.slice(0, pageSize),
    [filteredFonts, pageSize],
  );

  const displayText = useMemo(
    () => formatPreviewText(state.text, state.textCase),
    [state.text, state.textCase],
  );

  const typedScript = useMemo(() => detectTextScript(state.text), [state.text]);

  useEffect(() => {
    ensurePreviewFontsLoaded(visibleFonts, state.weight, displayText);
  }, [visibleFonts, state.weight, displayText]);

  const compareFonts = useMemo(
    () =>
      compareNames
        .map((name) => ALL_FONTS.find((f) => f.f === name))
        .filter((f): f is GoogleFontItem => Boolean(f)),
    [compareNames],
  );

  const toggleFavorite = (family: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(family);
      const next = exists ? prev.filter((x) => x !== family) : [family, ...prev];
      try {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      if (!exists) {
        recordHistory({
          toolId: "font-previewer",
          title: `${family} · "${state.text || "ASMO"}"`,
          params: Object.fromEntries(serializeFontState(state, compareNames)),
        });
      }
      return next;
    });
  };

  const toggleCompare = (family: string) => {
    setCompareNames((prev) => {
      if (prev.includes(family)) return prev.filter((x) => x !== family);
      if (prev.length >= 4) {
        return [...prev.slice(1), family];
      }
      return [...prev, family];
    });
  };

  const handleReset = () => {
    setState({ ...DEFAULT_FONT_STATE });
    setOnlyFavorites(false);
    setPageSize(PAGE_STEP);
  };

  const handleShare = async () => {
    const params = serializeFontState(state, compareNames);
    const status = await shareUrl(
      buildShareUrl(localizedToolPath("font-previewer", locale), params),
      copy.title,
    );
    if (status === "copied") {
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 1800);
      toast.success(copy.copiedLink);
    }
  };

  const handleCardQuickDownload = async (font: GoogleFontItem) => {
    setDownloadingFamily(font.f);
    try {
      await downloadFontPackageZip(font);
      toast.success(copy.downloadReady);
      recordHistory({
        toolId: "font-previewer",
        title: `${font.f} · ZIP`,
        params: Object.fromEntries(serializeFontState(state, compareNames)),
      });
    } catch {
      window.open(getGoogleFontsSpecimenUrl(font), "_blank", "noopener,noreferrer");
      toast.info(copy.downloadFallback);
    } finally {
      setDownloadingFamily(null);
    }
  };

  const wordPresets = ["toolboxi.uz", "Кофейня", "Artisan", "Corazón", "القهوة", "東京", "서울"];

  const themeStyle = PREVIEW_THEMES[state.previewTheme];
  const isCustomTheme = state.previewTheme !== "auto";
  const formattedTotal = new Intl.NumberFormat(locale === "en" ? "en-US" : "ru-RU").format(
    filteredFonts.length,
  );
  const suggestedScriptCount = useMemo(() => {
    if (typedScript === "cyrillic") return ALL_FONTS.filter((f) => f.cyr && (!state.hideNoto || !f.n)).length;
    if (typedScript === "arabic") return ALL_FONTS.filter((f) => f.arb).length;
    if (typedScript === "japanese") return ALL_FONTS.filter((f) => f.jpn).length;
    if (typedScript === "korean") return ALL_FONTS.filter((f) => f.kor).length;
    return 0;
  }, [typedScript, state.hideNoto]);

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: copy.guideHowTitle,
        acceptedAnswer: { "@type": "Answer", text: copy.guideHowBody.join(" ") },
      },
      {
        "@type": "Question",
        name: copy.guideMatchTitle,
        acceptedAnswer: { "@type": "Answer", text: copy.guideMatchBody.join(" ") },
      },
      {
        "@type": "Question",
        name: copy.guideLicenseTitle,
        acceptedAnswer: { "@type": "Answer", text: copy.guideLicenseBody.join(" ") },
      },
    ],
  };

  const appSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: copy.title,
    applicationCategory: "DesignApplication",
    operatingSystem: "Any",
    url: `https://toolboxi.uz${localizedToolPath("font-previewer", locale)}`,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };

  const guides = [
    {
      icon: HelpCircle,
      title: copy.guideHowTitle,
      subtitle: copy.guideHowSubtitle,
      lines: copy.guideHowBody,
    },
    {
      icon: BookOpen,
      title: copy.guideMatchTitle,
      subtitle: copy.guideMatchSubtitle,
      lines: copy.guideMatchBody,
    },
    {
      icon: ShieldCheck,
      title: copy.guideLicenseTitle,
      subtitle: copy.guideLicenseSubtitle,
      lines: copy.guideLicenseBody,
    },
  ];

  return (
    <div
      className={`max-w-[1380px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-6 text-slate-900 dark:text-slate-100 selection:bg-blue-100 dark:selection:bg-blue-900 transition-colors ${
        compareFonts.length > 0 ? "pb-24" : ""
      }`}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }}
      />

      {/* Top Breadcrumbs + Actions */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <nav
          aria-label="Breadcrumb"
          className="flex min-w-0 items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
        >
          <Link to={localeHomePath(locale)} className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
            {copy.home}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 shrink-0" />
          <Link
            to={localizedCategoryPath("design-print", locale)}
            className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            {copy.categoryName}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate text-slate-700 dark:text-slate-200 font-medium">
            {copy.title}
          </span>
        </nav>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setOnlyFavorites((v) => !v);
              setPageSize(PAGE_STEP);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
              onlyFavorites
                ? "bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300"
                : "bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${onlyFavorites ? "fill-rose-500 text-rose-500" : "text-slate-400"}`} />
            <span>{copy.favoritesBtn}</span>
            <span className="px-1.5 py-0.2 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-bold">
              {favorites.length}
            </span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5 text-slate-400" />
            <span>{copy.resetBtn}</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {shareCopied ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Share2 className="h-3.5 w-3.5 text-slate-400" />
            )}
            <span>{shareCopied ? copy.copiedLink : copy.shareBtn}</span>
          </button>
        </div>
      </div>

      {/* Hero Banner Card */}
      <section className="mb-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-xs flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4 xl:gap-6">
        <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center justify-center shrink-0 shadow-sm">
            <Type className="w-6 h-6" strokeWidth={2.2} />
          </div>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold font-heading text-slate-900 dark:text-slate-100 sm:whitespace-nowrap">
              {copy.title}
            </h1>
            <p className="text-xs sm:text-[13px] text-slate-500 dark:text-slate-400 max-w-xl mt-0.5 leading-relaxed">
              {copy.subtitle}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 shrink-0">
          {[
            { icon: Sparkles, title: copy.badge1Title, desc: copy.badge1Desc, tint: "text-blue-600 dark:text-blue-400" },
            { icon: Columns2, title: copy.badge2Title, desc: copy.badge2Desc, tint: "text-indigo-600 dark:text-indigo-400" },
            { icon: Download, title: copy.badge3Title, desc: copy.badge3Desc, tint: "text-emerald-600 dark:text-emerald-400" },
          ].map((b) => (
            <div
              key={b.title}
              className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 px-3 py-2 flex items-center gap-2.5"
            >
              <b.icon className={`w-4 h-4 shrink-0 ${b.tint}`} />
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-100 whitespace-nowrap">
                  {b.title}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                  {b.desc}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Main Two-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Sidebar: Text, Preview Controls & Filters */}
        <aside className="lg:col-span-4 xl:col-span-3 lg:sticky lg:top-20 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-4 shadow-xs">
          {/* Preview Text Input */}
          <div className="space-y-2">
            <label
              htmlFor="fp-text-input"
              className="block text-xs font-bold text-slate-700 dark:text-slate-200"
            >
              {copy.textLabel}
            </label>
            <div className="relative">
              <input
                id="fp-text-input"
                type="text"
                maxLength={120}
                value={state.text}
                onChange={(e) => patch({ text: e.target.value })}
                placeholder={copy.textPlaceholder}
                className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950 px-3.5 pr-9 text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
              />
              {state.text && (
                <button
                  type="button"
                  onClick={() => patch({ text: "" })}
                  aria-label="Clear text"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-slate-400">{copy.presetsLabel}</span>
              {wordPresets.map((word) => (
                <button
                  key={word}
                  type="button"
                  onClick={() => patch({ text: word })}
                  className={`px-2 py-0.5 rounded-full text-[11px] font-medium transition cursor-pointer ${
                    state.text === word
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700"
                  }`}
                >
                  {word}
                </button>
              ))}
            </div>
          </div>

          {/* Preview Font Size */}
          <div className="space-y-1.5 pt-1 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-700 dark:text-slate-200">{copy.sizeLabel}</span>
              <span className="font-mono text-slate-500 dark:text-slate-400">{state.size} px</span>
            </div>
            <input
              type="range"
              min={18}
              max={108}
              step={2}
              value={state.size}
              onChange={(e) => patch({ size: Number(e.target.value) })}
              aria-label={copy.sizeLabel}
              className="w-full accent-blue-600 cursor-pointer"
            />
          </div>

          {/* Letter Spacing + Text Case */}
          <div className="space-y-2.5">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-600 dark:text-slate-300">{copy.trackingLabel}</span>
                <span className="font-mono text-slate-500 dark:text-slate-400">
                  {state.tracking > 0 ? `+${state.tracking}` : state.tracking} px
                </span>
              </div>
              <input
                type="range"
                min={-4}
                max={20}
                step={1}
                value={state.tracking}
                onChange={(e) => patch({ tracking: Number(e.target.value) })}
                aria-label={copy.trackingLabel}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{copy.caseLabel}</span>
              <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-50 dark:bg-slate-950">
                {(
                  [
                    ["none", "Aa"],
                    ["upper", "AA"],
                    ["lower", "aa"],
                  ] as const
                ).map(([mode, lbl]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => patch({ textCase: mode })}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold transition cursor-pointer ${
                      state.textCase === mode
                        ? "bg-blue-600 text-white"
                        : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            {/* Label / Card Preview Theme Swatches */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{copy.bgLabel}</span>
              <div className="flex items-center gap-1.5">
                {THEME_ORDER.map((id) => {
                  const selected = state.previewTheme === id;
                  const swatchColor =
                    id === "auto"
                      ? "bg-gradient-to-br from-white to-slate-800"
                      : id === "light"
                        ? "bg-white"
                        : id === "dark"
                          ? "bg-slate-900"
                          : id === "craft"
                            ? "bg-[#eadbc4]"
                            : "bg-[#101e36]";
                  return (
                    <button
                      key={id}
                      type="button"
                      title={copy.bgNames[id]}
                      aria-label={copy.bgNames[id]}
                      aria-pressed={selected}
                      onClick={() => patch({ previewTheme: id })}
                      className={`w-6 h-6 rounded-full border transition cursor-pointer ${swatchColor} ${
                        selected
                          ? "ring-2 ring-blue-600 ring-offset-2 dark:ring-offset-slate-900 border-blue-600"
                          : "border-slate-300 dark:border-slate-700"
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Font Style Chips */}
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="text-xs font-bold text-slate-700 dark:text-slate-200">{copy.styleLabel}</div>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORY_ORDER.map((cat) => {
                const active = state.category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => patch({ category: cat })}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                      active
                        ? "bg-blue-600 border-blue-600 text-white"
                        : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700"
                    }`}
                  >
                    {copy.categories[cat]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Alphabet / Script Filter */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-700 dark:text-slate-200">{copy.scriptLabel}</div>
            <div className="flex flex-wrap gap-1.5">
              {SCRIPT_ORDER.map((sc) => {
                const active = state.script === sc;
                return (
                  <button
                    key={sc}
                    type="button"
                    aria-pressed={active}
                    onClick={() => patch({ script: sc })}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                      active
                        ? "bg-blue-600 border-blue-600 text-white"
                        : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700"
                    }`}
                  >
                    {copy.scripts[sc]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Weight Choice */}
          <div className="space-y-1.5">
            <label
              htmlFor="fp-weight-select"
              className="block text-xs font-bold text-slate-700 dark:text-slate-200"
            >
              {copy.weightLabel}
            </label>
            <select
              id="fp-weight-select"
              value={state.weight}
              onChange={(e) => patch({ weight: e.target.value as FontWeightChoice })}
              className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950 px-3 text-xs font-semibold text-slate-800 dark:text-slate-100 cursor-pointer"
            >
              {WEIGHT_ORDER.map((w) => (
                <option key={w} value={w}>
                  {copy.weights[w]}
                </option>
              ))}
            </select>
          </div>

          {/* Collapsible Advanced Filters (default collapsed per checkup) */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setAdvancedOpen((v) => !v)}
              aria-expanded={advancedOpen}
              className="w-full flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-200 py-1 cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
                {copy.advancedFilters}
              </span>
              <ChevronDown
                className={`w-4 h-4 text-slate-400 transition-transform ${advancedOpen ? "rotate-180" : ""}`}
              />
            </button>

            {advancedOpen && (
              <div className="mt-2.5 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={state.onlyVariable}
                    onChange={(e) => patch({ onlyVariable: e.target.checked })}
                    className="rounded accent-blue-600"
                  />
                  <span>{copy.onlyVariableLabel}</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={state.onlyMultiWeight}
                    onChange={(e) => patch({ onlyMultiWeight: e.target.checked })}
                    className="rounded accent-blue-600"
                  />
                  <span>{copy.onlyMultiWeightLabel}</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={state.hideNoto}
                    onChange={(e) => patch({ hideNoto: e.target.checked })}
                    className="rounded accent-blue-600"
                  />
                  <span>{copy.hideNotoLabel}</span>
                </label>
              </div>
            )}
          </div>
        </aside>

        {/* Right Main Column: Search, Toolbar, Font Gallery */}
        <section className="lg:col-span-8 xl:col-span-9 space-y-4">
          {/* Smart Non-Latin Script Tip Banner (Cyrillic, Arabic, Japanese, Korean) */}
          {(typedScript === "cyrillic" ||
            typedScript === "arabic" ||
            typedScript === "japanese" ||
            typedScript === "korean") &&
            state.script === "all" &&
            suggestedScriptCount > 0 && (
              <div className="rounded-2xl border border-blue-200 dark:border-blue-900 bg-blue-50/80 dark:bg-blue-950/40 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium text-blue-900 dark:text-blue-200">
                  {copy.cyrillicBannerTitle
                    .replace("{script}", copy.scripts[typedScript])
                    .replace("{count}", String(suggestedScriptCount))}
                </span>
                <button
                  type="button"
                  onClick={() => patch({ script: typedScript })}
                  className="px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold transition cursor-pointer"
                >
                  {copy.cyrillicBannerBtn.replace("{count}", String(suggestedScriptCount))}
                </button>
              </div>
            )}

          {/* Top Controls Bar */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
            <div className="flex flex-wrap items-center gap-3 flex-1 min-w-0">
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                {copy.foundCount}: <span className="text-blue-600 dark:text-blue-400">{formattedTotal}</span>
              </div>

              <div className="relative flex-1 min-w-[180px] max-w-xs">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={state.search}
                  onChange={(e) => patch({ search: e.target.value })}
                  placeholder={copy.searchPlaceholder}
                  aria-label={copy.searchLabel}
                  className="w-full h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950 pl-8 pr-7 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                />
                {state.search && (
                  <button
                    type="button"
                    onClick={() => patch({ search: "" })}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-50 dark:bg-slate-950">
                <button
                  type="button"
                  onClick={() => patch({ view: "grid" })}
                  title={copy.gridView}
                  aria-label={copy.gridView}
                  aria-pressed={state.view === "grid"}
                  className={`p-1.5 rounded-lg transition cursor-pointer ${
                    state.view === "grid"
                      ? "bg-blue-600 text-white"
                      : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => patch({ view: "list" })}
                  title={copy.listView}
                  aria-label={copy.listView}
                  aria-pressed={state.view === "list"}
                  className={`p-1.5 rounded-lg transition cursor-pointer ${
                    state.view === "list"
                      ? "bg-blue-600 text-white"
                      : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>

              <select
                value={state.sort}
                onChange={(e) => patch({ sort: e.target.value as FontSortMode })}
                aria-label="Sort"
                className="h-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950 px-3 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                {(["popular", "trending", "alpha", "weights", "newest"] as FontSortMode[]).map((s) => (
                  <option key={s} value={s}>
                    {copy.sorts[s]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Font Cards Grid / List */}
          {!visibleFonts.length ? (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-10 text-center space-y-3">
              <Type className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto" />
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {copy.noResultsTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                {copy.noResultsDesc}
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {copy.resetFilters}
              </button>
            </div>
          ) : (
            <div
              className={
                state.view === "grid"
                  ? "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5"
                  : "space-y-3"
              }
            >
              {visibleFonts.map((font) => {
                const resolved = resolveFontWeight(font, state.weight);
                const isFav = favoriteSet.has(font.f);
                const isCompared = compareSet.has(font.f);
                const compatible = isFontCompatibleWithText(font, state.text);
                const isBusy = downloadingFamily === font.f;

                return (
                  <article
                    key={font.f}
                    className={`group rounded-2xl border transition-all duration-150 flex flex-col justify-between overflow-hidden ${
                      isCompared
                        ? "ring-2 ring-blue-600 border-blue-500"
                        : "border-slate-200/80 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-700"
                    } ${isCustomTheme ? "" : "bg-white dark:bg-slate-900"}`}
                    style={
                      isCustomTheme
                        ? { backgroundColor: themeStyle.bg, color: themeStyle.fg, borderColor: themeStyle.border }
                        : undefined
                    }
                  >
                    {/* Card Header Bar */}
                    <div className="px-3.5 pt-2.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {!compatible && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 text-[10px] font-semibold truncate">
                            {copy.noCyrillicBadge}
                          </span>
                        )}
                        {font.v && (
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                              isCustomTheme
                                ? "opacity-80"
                                : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                            }`}
                            style={
                              isCustomTheme
                                ? { backgroundColor: themeStyle.badgeBg, color: themeStyle.badgeFg }
                                : undefined
                            }
                          >
                            {copy.variableBadge}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleCompare(font.f)}
                          title={isCompared ? copy.compareAdded : copy.compareAdd}
                          aria-label={isCompared ? copy.compareAdded : copy.compareAdd}
                          aria-pressed={isCompared}
                          className={`p-1.5 rounded-lg transition cursor-pointer ${
                            isCompared
                              ? "bg-blue-600 text-white"
                              : "opacity-75 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/10"
                          }`}
                        >
                          {isCompared ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleFavorite(font.f)}
                          title={isFav ? copy.favoriteRemove : copy.favoriteAdd}
                          aria-label={isFav ? copy.favoriteRemove : copy.favoriteAdd}
                          aria-pressed={isFav}
                          className="p-1.5 rounded-lg opacity-80 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/10 transition cursor-pointer"
                        >
                          <Heart
                            className={`w-3.5 h-3.5 ${isFav ? "fill-rose-500 text-rose-500" : ""}`}
                          />
                        </button>
                      </div>
                    </div>

                    {/* Interactive Word Preview Area */}
                    <button
                      type="button"
                      onClick={() => setInspectedFont(font)}
                      className={`w-full px-4 text-center flex items-center justify-center overflow-hidden cursor-pointer ${
                        state.view === "grid" ? "min-h-[112px] py-3" : "min-h-[86px] py-2 justify-start text-left"
                      } ${!compatible ? "opacity-55" : ""}`}
                    >
                      <span
                        dir="auto"
                        className="block max-w-full truncate leading-[1.15] select-none"
                        style={{
                          fontFamily: `'${font.f}', sans-serif`,
                          fontWeight: resolved.weight,
                          fontStyle: resolved.italic ? "italic" : "normal",
                          fontSize: `${state.size}px`,
                          letterSpacing: `${state.tracking}px`,
                        }}
                      >
                        {displayText}
                      </span>
                    </button>

                    {/* Card Footer */}
                    <div
                      className={`px-3.5 pb-3 pt-1 flex items-center justify-between gap-2 border-t ${
                        isCustomTheme ? "border-black/10 dark:border-white/10" : "border-slate-100 dark:border-slate-800/80"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setInspectedFont(font)}
                        className="min-w-0 text-left cursor-pointer"
                      >
                        <div className="text-xs font-bold truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {font.f}
                        </div>
                        <div className="text-[11px] opacity-65 truncate">
                          {copy.categories[font.c]} · {font.w.length} {copy.weightsShort}
                          {font.cyr ? " · CYR" : ""}
                        </div>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleCardQuickDownload(font)}
                        title={copy.downloadTooltip}
                        aria-label={`${copy.downloadTooltip} ${font.f}`}
                        className="p-2 rounded-xl hover:bg-blue-600 hover:text-white transition shrink-0 cursor-pointer disabled:opacity-50"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Load More Pagination */}
          {visibleFonts.length < filteredFonts.length && (
            <div className="pt-2 flex justify-center">
              <button
                type="button"
                onClick={() => setPageSize((s) => s + PAGE_STEP)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-500 text-xs font-bold text-slate-800 dark:text-slate-100 shadow-xs transition cursor-pointer"
              >
                <span>
                  {copy.loadMore} {Math.min(PAGE_STEP, filteredFonts.length - visibleFonts.length)}
                </span>
                <span className="text-slate-400 font-normal">
                  ({copy.remaining}: {filteredFonts.length - visibleFonts.length})
                </span>
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Bottom 3 Guide / FAQ Cards (matching reference & new-tool-checkup) */}
      <section className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
        {guides.map((g, idx) => {
          const isOpen = guideOpen[idx];
          return (
            <div
              key={g.title}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-xs"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() =>
                  setGuideOpen((prev) => {
                    const next: [boolean, boolean, boolean] = [...prev];
                    next[idx] = !next[idx];
                    return next;
                  })
                }
                className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                    <g.icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {g.title}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {g.subtitle}
                    </div>
                  </div>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-4 pb-4 pt-1 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {g.lines.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </section>

      {/* Modals & Floating Compare Bar */}
      <FontCompareBar
        fonts={compareFonts}
        onRemove={(name) => setCompareNames((prev) => prev.filter((x) => x !== name))}
        onClear={() => setCompareNames([])}
        onOpenCompareModal={() => setCompareModalOpen(true)}
        copy={copy}
      />

      <FontCompareModal
        open={compareModalOpen}
        fonts={compareFonts}
        onClose={() => setCompareModalOpen(false)}
        onInspect={(font) => setInspectedFont(font)}
        previewText={state.text}
        textCase={state.textCase}
        size={state.size}
        tracking={state.tracking}
        weightChoice={state.weight}
        previewTheme={state.previewTheme}
        copy={copy}
      />

      <FontInspectorModal
        font={inspectedFont}
        onClose={() => setInspectedFont(null)}
        previewText={state.text}
        textCase={state.textCase}
        tracking={state.tracking}
        weightChoice={state.weight}
        previewTheme={state.previewTheme}
        copy={copy}
      />
    </div>
  );
}
