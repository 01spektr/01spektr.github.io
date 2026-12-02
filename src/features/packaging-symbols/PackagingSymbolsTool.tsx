import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  BookOpen,
  Box,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  Cpu,
  Download,
  FileText,
  Grid,
  GripVertical,
  HelpCircle,
  Image as ImageIcon,
  Info,
  Layers,
  LayoutGrid,
  Minus,
  Package,
  Plus,
  Printer,
  Recycle,
  Search,
  Share2,
  ShieldCheck,
  Star,
  Thermometer,
  Trash2,
  Truck,
  Utensils,
  X,
  Zap,
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { localeHomePath, localizedCategoryPath, localizedToolPath } from "@/lib/i18n/config";
import { isFavorite, toggleFavorite } from "@/lib/tools/favorites";
import { buildShareUrl, shareUrl } from "@/lib/tools/share";
import { toast } from "sonner";
import { PACKAGING_SYMBOLS, type PackagingSymbol } from "./data/symbols";

type LayoutMode = "line" | "grid";

type SidebarCategory =
  | "all"
  | "eco"
  | "materials"
  | "cosmetics"
  | "textile"
  | "medical"
  | "food"
  | "transport"
  | "storage"
  | "safety"
  | "adr"
  | "weee"
  | "cert";

const MAX_SELECTED_SYMBOLS = 10;

const DEFAULT_SELECTED_IDS = [
  "wm-recycle",
  "rc-05-pp",
  "con-food-safe",
  "iso-0626-keep-dry",
  "con-pao-12m",
];

const COLOR_OPTIONS = [
  { value: "#000000", label: { ru: "Чёрный", uz: "Qora", en: "Black" } },
  { value: "#1e293b", label: { ru: "Графит", uz: "Grafit", en: "Slate" } },
  { value: "#dc2626", label: { ru: "Красный", uz: "Qizil", en: "Red" } },
  { value: "#2563eb", label: { ru: "Синий", uz: "Ko'k", en: "Blue" } },
];

function getSidebarCategory(sym: PackagingSymbol): SidebarCategory {
  if (sym.id === "wm-recycle" || sym.id.startsWith("eco-")) return "eco";
  if (sym.id.startsWith("rc-") || sym.id.startsWith("wm-pap")) return "materials";
  if (sym.category === "medical") return "medical";
  if (sym.category === "textile") return "textile";
  if (sym.category === "adr") return "adr";
  if (sym.id.startsWith("cos-") || sym.id === "con-pao-12m") return "cosmetics";
  if (sym.id === "con-food-safe" || sym.id === "con-estimated-e" || sym.id.startsWith("food-")) return "food";
  if (sym.id === "con-weee" || sym.id.startsWith("el-")) return "weee";
  if (sym.id.startsWith("cert-") || ["con-eac", "con-ce", "con-rst", "con-fcc", "con-ukca"].includes(sym.id)) return "cert";
  if (sym.category === "ghs" || sym.id.startsWith("warn-")) return "safety";
  if (
    [
      "iso-0626-keep-dry",
      "iso-0624-sunlight",
      "iso-0632-temp-limit",
      "wm-radiation",
      "iso-2401-radioactive",
      "iso-0630-stack-limit",
      "med-humidity",
      "med-pressure",
      "gost-no-freeze",
      "gost-tropical",
      "gost-hermetic",
      "gost-perishable",
      "gost-stack-weight-limit",
      "gost-no-stack",
    ].includes(sym.id)
  ) {
    return "storage";
  }
  return "transport";
}

export const PackagingSymbolsTool: React.FC = () => {
  const { locale } = useI18n();
  const [favorite, setFavorite] = useState(() => isFavorite("packaging-symbols"));
  const [copiedShare, setCopiedShare] = useState(false);

  const [activeCat, setActiveCat] = useState<SidebarCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>(DEFAULT_SELECTED_IDS);
  const [focusedId, setFocusedId] = useState<string>(DEFAULT_SELECTED_IDS[0]);

  // Marking Constructor Settings
  const [layoutMode, setLayoutMode] = useState<LayoutMode>("line");
  const [sizeMm, setSizeMm] = useState<number>(12);
  const [paddingMm, setPaddingMm] = useState<number>(2);
  const [gapMm, setGapMm] = useState<number>(4);
  const [color, setColor] = useState<string>("#000000");

  // Bottom Accordions (independent open state per card)
  const [openAccordions, setOpenAccordions] = useState<{
    meanings: boolean;
    standards: boolean;
    faq: boolean;
  }>({ meanings: false, standards: false, faq: false });

  const toggleAccordion = (key: "meanings" | "standards" | "faq") => {
    setOpenAccordions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Floating Hover Info Card
  const [hoveredInfo, setHoveredInfo] = useState<{
    sym: PackagingSymbol;
    x: number;
    y: number;
    placeAbove: boolean;
  } | null>(null);
  const hoverTimerRef = useRef<number | null>(null);

  const showHoverCard = (sym: PackagingSymbol, el: HTMLElement) => {
    if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
    const rect = el.getBoundingClientRect();
    hoverTimerRef.current = window.setTimeout(() => {
      const cardW = 320;
      const x = Math.min(
        Math.max(12, rect.left + rect.width / 2 - cardW / 2),
        window.innerWidth - cardW - 12,
      );
      const placeAbove = rect.bottom + 220 > window.innerHeight && rect.top > 220;
      const y = placeAbove ? rect.top - 8 : rect.bottom + 8;
      setHoveredInfo({ sym, x, y, placeAbove });
    }, 140);
  };

  const hideHoverCard = () => {
    if (hoverTimerRef.current) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    setHoveredInfo(null);
  };

  const copy = useMemo(() => {
    const dict = {
      ru: {
        home: "Главная",
        category: "Дизайн и полиграфия",
        breadcrumb: "Маркировка упаковки",
        title: "Генератор маркировки упаковки",
        subtitle:
          "Подберите нужные знаки из каталога, соберите маркировочную панель и скачайте готовый макет.",
        badge1: "Бесплатно",
        badge2Title: "Векторный экспорт",
        badge2Sub: "SVG, PDF, PNG",
        badge3Title: "Готово для печати",
        badge3Sub: "Высокое качество",
        favAdd: "Сохранённые",
        favRemove: "В сохранённых",
        share: "Поделиться",
        copied: "Скопировано",
        catalogTitle: "Каталог знаков",
        searchPlaceholder: "Найти знак по названию или коду...",
        constructorTitle: "Конструктор маркировки",
        previewLabel: "Крупный предпросмотр",
        stripLabel: "Общая линейка макета",
        clear: "Очистить",
        emptyPanel: "Нажмите «+» на любом знаке в каталоге, чтобы добавить его в макет.",
        layoutLabel: "Компоновка",
        layoutLine: "В линию",
        layoutGrid: "Сетка",
        sizeLabel: "Размер знака",
        paddingLabel: "Поля рамки",
        gapLabel: "Интервал",
        colorLabel: "Цвет",
        selectedCount: "Выбранные знаки",
        downloadSvg: "Скачать SVG",
        downloadPdf: "PDF",
        copySvg: "Копировать SVG",
        copyCode: "Код",
        downloadPng: "PNG",
        vectorHint: "Вектор • масштаб 1:1 • без потери качества",
        mm: "мм",
        hoverWhat: "Что означает:",
        hoverWhere: "Зачем и когда ставят:",
        hoverHint: "Нажмите на плитку, чтобы добавить знак в макет",
        noResults: "Знаки по вашему запросу не найдены",
        svgReady: "SVG-макет скачан",
        pngReady: "PNG-макет (300 DPI) скачан",
        pdfReady: "PDF-макет скачан",
        pdfSubtitle: "Макет маркировки упаковки • Скачано с toolboxi.uz",
        svgCopied: "SVG-код макета скопирован",
        maxLimitReached: "Можно выбрать максимум 10 знаков в одном макете",
        cats: {
          all: "Все знаки",
          eco: "Переработка и экология",
          materials: "Коды материалов",
          cosmetics: "Косметика и сроки",
          textile: "Уход за текстилем",
          medical: "Медицина и фарма",
          food: "Пищевая и вес «e»",
          transport: "Транспортировка",
          storage: "Хранение и условия",
          safety: "Безопасность (GHS)",
          adr: "ДОПОГ / Авиа (ADR)",
          weee: "Электроника и защита",
          cert: "Сертификация",
        },
        acc1Title: "Подготовка к печати",
        acc1Sub: "Как собрать макет и выбрать формат",
        acc2Title: "Международные стандарты",
        acc2Sub: "ISO 780, ГОСТ 14192, EU 97/129, GHS",
        acc3Title: "Частые вопросы (FAQ)",
        acc3Sub: "Форматы, вектор, печать и лицензия",
      },
      uz: {
        home: "Bosh sahifa",
        category: "Dizayn va poligrafiya",
        breadcrumb: "Qadoq markalash",
        title: "Qadoq markalash generatori",
        subtitle:
          "Katalogdan kerakli belgilarni tanlang, markalash panelini yig‘ing va tayyor maketni yuklab oling.",
        badge1: "Bepul",
        badge2Title: "Vektor eksport",
        badge2Sub: "SVG, PDF, PNG",
        badge3Title: "Chop etishga tayyor",
        badge3Sub: "Yuqori sifat",
        favAdd: "Saqlangan",
        favRemove: "Saqlanganda",
        share: "Ulashish",
        copied: "Nusxalandi",
        catalogTitle: "Belgilar katalogi",
        searchPlaceholder: "Nom yoki kod bo‘yicha qidirish...",
        constructorTitle: "Markalash konstruktori",
        previewLabel: "Katta ko‘rinish",
        stripLabel: "Umumiy maket qatori",
        clear: "Tozalash",
        emptyPanel: "Maketga qo‘shish uchun katalogdagi istalgan belgining «+» tugmasini bosing.",
        layoutLabel: "Joylashuv",
        layoutLine: "Bir qator",
        layoutGrid: "Setka",
        sizeLabel: "Belgi o‘lchami",
        paddingLabel: "Chekka maydon",
        gapLabel: "Oraliq",
        colorLabel: "Rang",
        selectedCount: "Tanlangan belgilar",
        downloadSvg: "SVG yuklash",
        downloadPdf: "PDF",
        copySvg: "SVG nusxalash",
        copyCode: "Kod",
        downloadPng: "PNG",
        vectorHint: "Vektor • 1:1 masshtab • sifat yo‘qotmasdan",
        mm: "mm",
        hoverWhat: "Ma’nosi:",
        hoverWhere: "Nima uchun va qachon qo‘yiladi:",
        hoverHint: "Maketga qo‘shish uchun belgini bosing",
        noResults: "So‘rov bo‘yicha belgilar topilmadi",
        svgReady: "SVG maket yuklandi",
        pngReady: "PNG maket (300 DPI) yuklandi",
        pdfReady: "PDF maket yuklandi",
        pdfSubtitle: "Qadoq markalash maketi • toolboxi.uz dan yuklandi",
        svgCopied: "SVG kodi nusxalandi",
        maxLimitReached: "Bitta maketda ko‘pi bilan 10 ta belgi tanlash mumkin",
        cats: {
          all: "Barcha belgilar",
          eco: "Qayta ishlash va ekologiya",
          materials: "Material kodlari",
          cosmetics: "Kosmetika va muddat",
          textile: "Tekstil parvarishi",
          medical: "Tibbiyot va farma",
          food: "Oziq-ovqat va vazn «e»",
          transport: "Tashish",
          storage: "Saqlash sharoiti",
          safety: "Xavfsizlik (GHS)",
          adr: "ADR / Avia yuklar",
          weee: "Elektronika va himoya",
          cert: "Sertifikatlash",
        },
        acc1Title: "Chop etishga tayyorlash",
        acc1Sub: "Maket yig‘ish va format tanlash",
        acc2Title: "Xalqaro standartlar",
        acc2Sub: "ISO 780, GOST 14192, EU 97/129, GHS",
        acc3Title: "Ko‘p beriladigan savollar",
        acc3Sub: "Formatlar, vektor, chop etish va litsenziya",
      },
      en: {
        home: "Home",
        category: "Design & print",
        breadcrumb: "Packaging Marking",
        title: "Packaging Marking Generator",
        subtitle:
          "Pick official symbols from the catalog, build your marking strip and export a print-ready layout.",
        badge1: "Free",
        badge2Title: "Vector export",
        badge2Sub: "SVG, PDF, PNG",
        badge3Title: "Print ready",
        badge3Sub: "High quality",
        favAdd: "Saved",
        favRemove: "Saved",
        share: "Share",
        copied: "Copied",
        catalogTitle: "Symbol Catalog",
        searchPlaceholder: "Search symbol by name or code...",
        constructorTitle: "Marking Constructor",
        previewLabel: "Zoomed Preview",
        stripLabel: "Combined Marking Strip",
        clear: "Clear",
        emptyPanel: "Click «+» on any symbol in the catalog to add it to your layout.",
        layoutLabel: "Layout",
        layoutLine: "Inline",
        layoutGrid: "Grid",
        sizeLabel: "Symbol size",
        paddingLabel: "Padding",
        gapLabel: "Spacing",
        colorLabel: "Color",
        selectedCount: "Selected symbols",
        downloadSvg: "Download SVG",
        downloadPdf: "PDF",
        copySvg: "Copy SVG",
        copyCode: "Code",
        downloadPng: "PNG",
        vectorHint: "Vector • 1:1 scale • lossless quality",
        mm: "mm",
        hoverWhat: "Meaning:",
        hoverWhere: "Why & when it is used:",
        hoverHint: "Click tile to add or remove from layout",
        noResults: "No symbols match your query",
        svgReady: "SVG layout downloaded",
        pngReady: "PNG layout (300 DPI) downloaded",
        pdfReady: "PDF layout downloaded",
        pdfSubtitle: "Packaging marking layout • Downloaded from toolboxi.uz",
        svgCopied: "SVG markup copied to clipboard",
        maxLimitReached: "You can select up to 10 symbols per layout",
        cats: {
          all: "All symbols",
          eco: "Recycling & Eco",
          materials: "Material Codes",
          cosmetics: "Cosmetics & Dates",
          textile: "Textile Care",
          medical: "Medical & Pharma",
          food: "Food & Weight «e»",
          transport: "Transport",
          storage: "Storage & Climate",
          safety: "Safety (GHS)",
          adr: "ADR / Air Cargo",
          weee: "Electronics & IP",
          cert: "Certification",
        },
        acc1Title: "Print & Export Guide",
        acc1Sub: "How to build labels & pick formats",
        acc2Title: "Global Standards",
        acc2Sub: "ISO 780, ASTM, EU 97/129, GHS",
        acc3Title: "Frequently Asked Questions",
        acc3Sub: "Vector export, printing & licensing",
      },
    };
    return dict[locale] || dict.ru;
  }, [locale]);

  const sidebarItems: {
    id: SidebarCategory;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count: number;
  }[] = useMemo(() => {
    const counts: Record<SidebarCategory, number> = {
      all: PACKAGING_SYMBOLS.length,
      eco: 0,
      materials: 0,
      cosmetics: 0,
      textile: 0,
      medical: 0,
      food: 0,
      transport: 0,
      storage: 0,
      safety: 0,
      adr: 0,
      weee: 0,
      cert: 0,
    };
    PACKAGING_SYMBOLS.forEach((s) => {
      counts[getSidebarCategory(s)] += 1;
    });

    return [
      { id: "all", label: copy.cats.all, icon: LayoutGrid, count: counts.all },
      { id: "eco", label: copy.cats.eco, icon: Recycle, count: counts.eco },
      { id: "materials", label: copy.cats.materials, icon: Layers, count: counts.materials },
      { id: "cosmetics", label: copy.cats.cosmetics, icon: Clock, count: counts.cosmetics },
      { id: "textile", label: copy.cats.textile, icon: Star, count: counts.textile },
      { id: "medical", label: copy.cats.medical, icon: Plus, count: counts.medical },
      { id: "food", label: copy.cats.food, icon: Utensils, count: counts.food },
      { id: "transport", label: copy.cats.transport, icon: Truck, count: counts.transport },
      { id: "storage", label: copy.cats.storage, icon: Thermometer, count: counts.storage },
      { id: "safety", label: copy.cats.safety, icon: AlertTriangle, count: counts.safety },
      { id: "adr", label: copy.cats.adr, icon: Zap, count: counts.adr },
      { id: "weee", label: copy.cats.weee, icon: Cpu, count: counts.weee },
      { id: "cert", label: copy.cats.cert, icon: ShieldCheck, count: counts.cert },
    ];
  }, [copy]);

  const filteredSymbols = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return PACKAGING_SYMBOLS.filter((s) => {
      if (activeCat !== "all" && getSidebarCategory(s) !== activeCat) return false;
      if (!q) return true;
      const hay = `${s.name.ru} ${s.name.en} ${s.name.uz} ${s.gost} ${s.iso} ${s.keywords} ${s.description[locale]}`.toLowerCase();
      return hay.includes(q);
    });
  }, [activeCat, searchQuery, locale]);

  const selectedSymbols = useMemo(
    () =>
      selectedIds
        .map((id) => PACKAGING_SYMBOLS.find((s) => s.id === id))
        .filter((s): s is PackagingSymbol => Boolean(s)),
    [selectedIds],
  );

  const focusedSymbol = useMemo(
    () =>
      PACKAGING_SYMBOLS.find((s) => s.id === focusedId) ||
      selectedSymbols[0] ||
      PACKAGING_SYMBOLS[0],
    [focusedId, selectedSymbols],
  );

  const toggleSymbol = (id: string) => {
    setFocusedId(id);
    if (!selectedIds.includes(id) && selectedIds.length >= MAX_SELECTED_SYMBOLS) {
      toast.warning(copy.maxLimitReached);
      return;
    }
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= MAX_SELECTED_SYMBOLS) return prev;
      return [...prev, id];
    });
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const s = params.get("s");
    if (s) {
      const validIds = new Set(PACKAGING_SYMBOLS.map((sym) => sym.id));
      const parsed = s
        .split(",")
        .map((id) => id.trim())
        .filter((id) => validIds.has(id))
        .slice(0, MAX_SELECTED_SYMBOLS);
      if (parsed.length > 0) {
        setSelectedIds(parsed);
        setFocusedId(parsed[0]);
      }
    }
    const l = params.get("l");
    if (l === "line" || l === "grid") setLayoutMode(l);
    const sz = Number(params.get("sz"));
    if ([10, 12, 16, 20, 24].includes(sz)) setSizeMm(sz);
    const pad = Number(params.get("pad"));
    if ([0, 2, 4, 6].includes(pad)) setPaddingMm(pad);
    const gap = Number(params.get("gap"));
    if ([2, 4, 6, 8].includes(gap)) setGapMm(gap);
    const c = params.get("c");
    if (c && COLOR_OPTIONS.some((opt) => opt.value === c)) setColor(c);
  }, []);

  const handleToggleFav = () => {
    setFavorite(toggleFavorite("packaging-symbols"));
  };

  const handleShare = async () => {
    const params = new URLSearchParams();
    if (selectedIds.length > 0) params.set("s", selectedIds.join(","));
    if (layoutMode !== "line") params.set("l", layoutMode);
    if (sizeMm !== 12) params.set("sz", String(sizeMm));
    if (paddingMm !== 2) params.set("pad", String(paddingMm));
    if (gapMm !== 4) params.set("gap", String(gapMm));
    if (color !== "#000000") params.set("c", color);
    const url = buildShareUrl(localizedToolPath("packaging-symbols", locale), params);
    await shareUrl(url, copy.title);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 1800);
  };

  const buildCompositeSvgString = (): { svg: string; widthMm: number; heightMm: number } => {
    const count = selectedSymbols.length || 1;
    const cols = layoutMode === "line" ? count : Math.min(3, count);
    const rows = layoutMode === "line" ? 1 : Math.ceil(count / cols);

    const widthMm = paddingMm * 2 + cols * sizeMm + Math.max(0, cols - 1) * gapMm;
    const heightMm = paddingMm * 2 + rows * sizeMm + Math.max(0, rows - 1) * gapMm;

    const children = selectedSymbols
      .map((sym, index) => {
        const col = index % cols;
        const row = Math.floor(index / cols);
        const x = paddingMm + col * (sizeMm + gapMm);
        const y = paddingMm + row * (sizeMm + gapMm);

        const vbParts = sym.viewBox.trim().split(/[\s,]+/).map(Number);
        const vbX = vbParts[0] || 0;
        const vbY = vbParts[1] || 0;
        const vbW = vbParts[2] || 100;
        const vbH = vbParts[3] || 100;
        const scaleX = sizeMm / vbW;
        const scaleY = sizeMm / vbH;

        const innerWithColor =
          sym.category === "ghs"
            ? sym.innerSvg
            : sym.innerSvg.replace(/#000000|#000\b/gi, color);

        return `
          <g transform="translate(${x}, ${y}) scale(${scaleX}, ${scaleY}) translate(${-vbX}, ${-vbY})" style="color:${color}">
            ${innerWithColor}
          </g>
        `;
      })
      .join("\n");

    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${widthMm}mm" height="${heightMm}mm" viewBox="0 0 ${widthMm} ${heightMm}">
  <rect width="${widthMm}" height="${heightMm}" fill="none"/>
  ${children}
</svg>`;
    return { svg, widthMm, heightMm };
  };

  const handleDownloadCompositeSvg = () => {
    if (selectedSymbols.length === 0) return;
    const { svg } = buildCompositeSvgString();
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `toolboxi-packaging-marking-${selectedSymbols.length}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(copy.svgReady);
  };

  const handleCopyCompositeSvg = async () => {
    if (selectedSymbols.length === 0) return;
    const { svg } = buildCompositeSvgString();
    await navigator.clipboard.writeText(svg);
    toast.success(copy.svgCopied);
  };

  const handleDownloadCompositePng = async () => {
    if (selectedSymbols.length === 0) return;
    const count = selectedSymbols.length;
    const cols = layoutMode === "line" ? count : Math.min(3, count);
    const rows = layoutMode === "line" ? 1 : Math.ceil(count / cols);

    const widthMm = paddingMm * 2 + cols * sizeMm + Math.max(0, cols - 1) * gapMm;
    const heightMm = paddingMm * 2 + rows * sizeMm + Math.max(0, rows - 1) * gapMm;
    const pxPerMm = 11.811; // ~300 DPI
    const w = Math.max(400, Math.round(widthMm * pxPerMm));
    const h = Math.max(200, Math.round(heightMm * pxPerMm));

    try {
      const loadedImages = await Promise.all(
        selectedSymbols.map(
          (sym) =>
            new Promise<HTMLImageElement>((resolve, reject) => {
              const img = new Image();
              img.crossOrigin = "anonymous";
              img.onload = () => resolve(img);
              img.onerror = () => reject(new Error(`Failed to load ${sym.publicUrl}`));
              img.src = sym.dataUri;
            }),
        ),
      );

      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);

      loadedImages.forEach((img, index) => {
        const col = index % cols;
        const row = Math.floor(index / cols);
        const x = (paddingMm + col * (sizeMm + gapMm)) * pxPerMm;
        const y = (paddingMm + row * (sizeMm + gapMm)) * pxPerMm;
        const sPx = sizeMm * pxPerMm;
        ctx.drawImage(img, x, y, sPx, sPx);
      });

      const link = document.createElement("a");
      link.download = `toolboxi-packaging-marking-${selectedSymbols.length}.png`;
      link.href = canvas.toDataURL("image/png");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success(copy.pngReady);
    } catch {
      toast.error("PNG export failed");
    }
  };

  const handleDownloadCompositePdf = async () => {
    if (selectedSymbols.length === 0) return;
    try {
      const { jsPDF } = await import("jspdf");
      await import("svg2pdf.js");

      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const pageW = 210;
      const pageH = 297;
      const margin = 16;
      const contentW = pageW - margin * 2;
      const parser = new DOMParser();

      const cleanSvgNamespaces = (svgText: string): string => {
        // Strip Inkscape/CorelDRAW metadata & editor tags and ensure common namespaces exist
        let cleaned = svgText
          .replace(/<\?xml[\s\S]*?\?>/gi, "")
          .replace(/<!DOCTYPE[\s\S]*?>/gi, "")
          .replace(/<metadata[\s\S]*?<\/metadata>/gi, "")
          .replace(/<sodipodi:[^>]*>[\s\S]*?<\/sodipodi:[^>]*>/gi, "")
          .replace(/<sodipodi:[^>]*\/>/gi, "")
          .replace(/<inkscape:[^>]*>[\s\S]*?<\/inkscape:[^>]*>/gi, "")
          .replace(/<inkscape:[^>]*\/>/gi, "");

        // Remove unbound editor attributes like sodipodi:* and inkscape:*
        cleaned = cleaned.replace(/\s(?:sodipodi|inkscape):[a-zA-Z0-9_-]+="[^"]*"/g, "");

        // Ensure xmlns:xlink is present if xlink:href is used
        if (cleaned.includes("xlink:") && !cleaned.includes("xmlns:xlink")) {
          cleaned = cleaned.replace(
            "<svg ",
            '<svg xmlns:xlink="http://www.w3.org/1999/xlink" ',
          );
        }
        return cleaned;
      };

      const parseSvgElement = (svgText: string): SVGSVGElement | null => {
        const cleaned = cleanSvgNamespaces(svgText);
        const doc = parser.parseFromString(cleaned, "image/svg+xml");
        const err = doc.querySelector("parsererror");
        if (err) return null;
        const el = doc.documentElement;
        if (!el || el.tagName.toLowerCase() !== "svg") return null;
        return el as unknown as SVGSVGElement;
      };

      // Helper to render crisp UTF-8/Cyrillic text lines onto high-DPI opaque canvas
      // while keeping all logos, icons, and frames 100% pure vector curves for CorelDRAW.
      const drawTextLine = (
        text: string,
        xMm: number,
        yMm: number,
        opts: {
          sizePt?: number;
          bold?: boolean;
          color?: string;
          bgColor?: string;
          align?: "left" | "right";
          maxWidthMm?: number;
        } = {},
      ) => {
        const {
          sizePt = 10,
          bold = false,
          color = "#0f172a",
          bgColor = "#ffffff",
          align = "left",
          maxWidthMm = contentW,
        } = opts;
        const dpiScale = 7; // ~178 DPI, crisp & compact (~200 KB total PDF)
        const fontPx = sizePt * 0.352778 * dpiScale;
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const fontSpec = `${bold ? "700 " : "400 "}${fontPx}px Arial, Helvetica, sans-serif`;
        ctx.font = fontSpec;
        const maxPx = Math.max(10, Math.ceil(maxWidthMm * dpiScale));
        const measured = ctx.measureText(text).width;
        const drawW = Math.min(maxPx, Math.ceil(measured) + 10);
        const lineH = Math.ceil(fontPx * 1.45);

        canvas.width = Math.max(2, drawW);
        canvas.height = Math.max(2, lineH);
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.font = fontSpec;
        ctx.fillStyle = color;
        ctx.textBaseline = "middle";
        ctx.fillText(text, 0, lineH / 2, maxPx);

        const widthMm = canvas.width / dpiScale;
        const heightMm = canvas.height / dpiScale;
        const drawX = align === "right" ? xMm - widthMm : xMm;
        pdf.addImage(canvas.toDataURL("image/png"), "PNG", drawX, yMm, widthMm, heightMm);
      };

      // Fetch light-theme dark-text vector logo (/toolboxi_uz_logo.svg)
      let logoSvgEl: SVGSVGElement | null = null;
      try {
        const res = await fetch("/toolboxi_uz_logo.svg");
        if (res.ok) {
          let logoText = await res.text();
          // Inline CorelDRAW CSS classes so svg2pdf.js preserves exact brand colors
          logoText = logoText
            .replace(/class="fil0"/g, 'fill="#0369F7"')
            .replace(/class="fil1"/g, 'fill="#0f172a"')
            .replace(/class="fil2"/g, 'fill="#0369F7"')
            .replace(/class="fil3"/g, 'fill="#FEFEFE"')
            .replace(/class="fil4"/g, 'fill="#11BFFD"');
          logoSvgEl = parseSvgElement(logoText);
        }
      } catch {
        // Fallback handled below
      }

      const drawHeaderAndFooter = (pageNum: number) => {
        // Branded Header
        if (logoSvgEl) {
          return pdf
            .svg(logoSvgEl.cloneNode(true) as SVGSVGElement, {
              x: margin,
              y: 12,
              width: 38,
              height: 8.7,
            })
            .then(() => {
              drawTextLine("toolboxi.uz/tools/packaging-symbols", pageW - margin, 14.2, {
                sizePt: 9,
                color: "#64748b",
                align: "right",
                maxWidthMm: 90,
              });
              pdf.setDrawColor(226, 232, 240);
              pdf.setLineWidth(0.35);
              pdf.line(margin, 24, pageW - margin, 24);

              // Footer
              pdf.setDrawColor(226, 232, 240);
              pdf.setLineWidth(0.3);
              pdf.line(margin, pageH - 16, pageW - margin, pageH - 16);
              drawTextLine(
                `Toolboxi.uz • ${sizeMm}×${sizeMm} ${copy.mm} • ${new Date().toLocaleDateString()}`,
                margin,
                pageH - 13,
                { sizePt: 8.5, color: "#64748b", maxWidthMm: 140 },
              );
              drawTextLine(`#${pageNum}`, pageW - margin, pageH - 13, {
                sizePt: 8.5,
                color: "#94a3b8",
                align: "right",
                maxWidthMm: 30,
              });
            });
        }
        drawTextLine("Toolboxi.uz", margin, 13, { sizePt: 15, bold: true, color: "#0369F7" });
        drawTextLine("toolboxi.uz/tools/packaging-symbols", pageW - margin, 14.2, {
          sizePt: 9,
          color: "#64748b",
          align: "right",
          maxWidthMm: 90,
        });
        pdf.setDrawColor(226, 232, 240);
        pdf.setLineWidth(0.35);
        pdf.line(margin, 24, pageW - margin, 24);
        return Promise.resolve();
      };

      await drawHeaderAndFooter(1);

      // Title & subtitle
      drawTextLine(copy.title, margin, 29, { sizePt: 16, bold: true, color: "#0f172a" });
      drawTextLine(copy.pdfSubtitle, margin, 36.5, { sizePt: 9.5, color: "#475569" });

      // Vector Marking Strip Frame + Embedded Pure Vector Symbols
      const { svg: compositeSvg, widthMm, heightMm } = buildCompositeSvgString();
      const stripSvgEl = parseSvgElement(compositeSvg);
      if (stripSvgEl) {
        stripSvgEl.removeAttribute("width");
        stripSvgEl.removeAttribute("height");
      }
      const maxStripW = contentW - 16;
      const maxStripH = 72;
      const fitScale = Math.min(1, maxStripW / Math.max(1, widthMm), maxStripH / Math.max(1, heightMm));
      const targetW = widthMm * fitScale;
      const targetH = heightMm * fitScale;

      const boxTop = 44;
      const boxH = Math.max(40, targetH + 14);
      pdf.setDrawColor(203, 213, 225);
      pdf.setFillColor(248, 250, 252);
      pdf.setLineWidth(0.4);
      pdf.roundedRect(margin, boxTop, contentW, boxH, 2.5, 2.5, "FD");

      if (stripSvgEl) {
        const stripX = margin + (contentW - targetW) / 2;
        const stripY = boxTop + (boxH - targetH) / 2;
        await pdf.svg(stripSvgEl, {
          x: stripX,
          y: stripY,
          width: targetW,
          height: targetH,
        });
      }

      // Legend Section
      let curY = boxTop + boxH + 10;
      let pageNum = 1;
      drawTextLine(
        `${copy.selectedCount} (${selectedSymbols.length}) • ${sizeMm}×${sizeMm} ${copy.mm}`,
        margin,
        curY,
        { sizePt: 11.5, bold: true, color: "#0f172a" },
      );
      curY += 9;

      for (const sym of selectedSymbols) {
        if (curY > pageH - 32) {
          pdf.addPage();
          pageNum += 1;
          await drawHeaderAndFooter(pageNum);
          curY = 30;
        }

        // Subtle vector box around mini vector symbol
        pdf.setDrawColor(226, 232, 240);
        pdf.setFillColor(255, 255, 255);
        pdf.setLineWidth(0.3);
        pdf.roundedRect(margin, curY, 11, 11, 1.5, 1.5, "FD");

        const symSvgEl = parseSvgElement(
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${sym.viewBox}">${sym.innerSvg}</svg>`,
        );
        if (symSvgEl) {
          await pdf.svg(symSvgEl, {
            x: margin + 1.25,
            y: curY + 1.25,
            width: 8.5,
            height: 8.5,
          });
        }

        const stdLabel =
          sym.iso && sym.iso !== "—" ? `${sym.gost} / ${sym.iso}` : sym.gost;
        drawTextLine(`${sym.name[locale]} (${stdLabel})`, margin + 15, curY + 0.3, {
          sizePt: 10,
          bold: true,
          color: "#0f172a",
          maxWidthMm: contentW - 15,
        });
        drawTextLine(sym.description[locale], margin + 15, curY + 5.6, {
          sizePt: 8.8,
          color: "#475569",
          maxWidthMm: contentW - 15,
        });

        curY += 14.5;
      }

      pdf.save(`toolboxi-packaging-marking-${selectedSymbols.length}.pdf`);
      toast.success(copy.pdfReady);
    } catch {
      toast.error("PDF export failed");
    }
  };

  const handleDownloadSingleSvg = (e: React.MouseEvent, sym: PackagingSymbol) => {
    e.stopPropagation();
    const a = document.createElement("a");
    a.href = sym.publicUrl;
    a.download = `${sym.id}.svg`;
    a.click();
  };

  return (
    <div className="tool-page-frame space-y-4">
      {/* Top Bar: Breadcrumbs & Favorite/Share */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <nav
          aria-label="Breadcrumb"
          className="flex min-w-0 items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 overflow-x-auto whitespace-nowrap"
        >
          <Link to={localeHomePath(locale)} className="hover:text-[#3b6ff5] transition-colors shrink-0">
            {copy.home}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <Link
            to={localizedCategoryPath("design-print", locale)}
            className="hover:text-[#3b6ff5] transition-colors shrink-0"
          >
            {copy.category}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span className="truncate text-slate-800 dark:text-slate-200 font-medium">
            {copy.breadcrumb}
          </span>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleToggleFav}
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors cursor-pointer ${
              favorite
                ? "border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400"
                : "border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#121826] text-slate-700 dark:text-slate-200 hover:text-[#3b6ff5]"
            }`}
          >
            <Star className="h-3.5 w-3.5" fill={favorite ? "currentColor" : "none"} />
            <span>{favorite ? copy.favRemove : copy.favAdd}</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#121826] px-3 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-[#3b6ff5] transition-colors cursor-pointer"
          >
            {copiedShare ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span className="text-emerald-600">{copy.copied}</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5 text-slate-500" />
                <span>{copy.share}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Compact Hero Card matching reference */}
      <div className="bg-white dark:bg-[#121826] border border-slate-200/80 dark:border-white/10 rounded-2xl p-4 sm:p-5 shadow-2xs print:hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200/60 dark:border-blue-800/50 flex items-center justify-center text-[#3b6ff5] shrink-0">
              <Box className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight leading-snug">
                {copy.title}
              </h1>
              <p className="text-xs sm:text-[13px] text-slate-500 dark:text-slate-400 mt-0.5 max-w-xl leading-relaxed">
                {copy.subtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex items-center gap-2 bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
              <Zap className="w-4 h-4 text-[#3b6ff5]" />
              <span>{copy.badge1}</span>
            </div>
            <div className="inline-flex items-center gap-2.5 bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 rounded-xl px-3 py-1.5">
              <Layers className="w-4 h-4 text-[#3b6ff5] shrink-0" />
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-tight">
                  {copy.badge2Title}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                  {copy.badge2Sub}
                </p>
              </div>
            </div>
            <div className="inline-flex items-center gap-2.5 bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 rounded-xl px-3 py-1.5">
              <Printer className="w-4 h-4 text-[#3b6ff5] shrink-0" />
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-tight">
                  {copy.badge3Title}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                  {copy.badge3Sub}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN 3-COLUMN WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-[206px_minmax(0,1fr)_336px] xl:grid-cols-[224px_minmax(0,1fr)_356px] 2xl:grid-cols-[235px_minmax(0,1fr)_380px] gap-3.5 xl:gap-4 items-start">
        {/* PANEL 1 (Left Compact Sidebar): Vertical Category Sidebar */}
        <div className="bg-white dark:bg-[#121826] border border-slate-200/80 dark:border-white/10 rounded-2xl p-2.5 sm:p-3 shadow-2xs print:hidden">
          <h2 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 px-2 pb-2">
            {copy.catalogTitle}
          </h2>

          <nav className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const active = activeCat === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveCat(item.id);
                  }}
                  className={`flex items-center justify-between gap-1.5 px-2 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer text-left ${
                    active
                      ? "bg-[#2563eb] text-white shadow-2xs"
                      : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70"
                  }`}
                >
                  <span className="flex items-center gap-1.5 min-w-0">
                    <Icon
                      className={`w-3.5 h-3.5 shrink-0 ${
                        active ? "text-white" : "text-slate-400 dark:text-slate-500"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {item.count}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* PANEL 2 (Center Expanded): Search & Larger 4-Column Symbol Grid */}
        <div className="min-w-0 bg-white dark:bg-[#121826] border border-slate-200/80 dark:border-white/10 rounded-2xl p-3.5 sm:p-4 xl:p-5 shadow-2xs space-y-3.5 print:hidden">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={copy.searchPlaceholder}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0b0f19] border border-slate-200/90 dark:border-slate-800 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-[#3b6ff5] transition"
            />
          </div>

          {filteredSymbols.length === 0 ? (
            <div className="py-16 text-center text-xs text-slate-500 dark:text-slate-400">
              {copy.noResults}
            </div>
          ) : (
            <div
              onScroll={hideHoverCard}
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 xl:gap-3 max-h-[680px] overflow-y-auto overflow-x-hidden pr-1"
            >
              {filteredSymbols.map((sym) => {
                const isSelected = selectedIds.includes(sym.id);
                return (
                  <div
                    key={sym.id}
                    onMouseEnter={(e) => showHoverCard(sym, e.currentTarget)}
                    onMouseLeave={hideHoverCard}
                    className={`group relative min-w-0 rounded-xl border transition-all select-none ${
                      isSelected
                        ? "border-[#2563eb] bg-blue-50/40 dark:bg-blue-950/20 ring-1 ring-[#2563eb]/25"
                        : "border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0f1523] hover:border-[#2563eb]/50 hover:shadow-xs"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={(e) => handleDownloadSingleSvg(e, sym)}
                      title="SVG"
                      className="absolute top-2 left-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity w-6 h-6 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-[#2563eb] hover:text-white flex items-center justify-center cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleSymbol(sym.id)}
                      className="w-full min-w-0 p-2 sm:p-2.5 flex flex-col items-center text-center cursor-pointer overflow-hidden"
                    >
                      <span
                        className={`absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center transition-colors ${
                          isSelected
                            ? "bg-[#2563eb] text-white"
                            : "border border-slate-300 dark:border-slate-700 text-[#2563eb] bg-white dark:bg-slate-900 group-hover:border-[#2563eb]"
                        }`}
                      >
                        {isSelected ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                      </span>

                      <div className="w-[74%] aspect-square max-w-[84px] mt-3 mb-2 rounded-xl bg-white p-1.5 flex items-center justify-center">
                        <img
                          src={sym.dataUri}
                          alt={sym.name[locale]}
                          decoding="sync"
                          className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                        />
                      </div>

                      <p className="w-full min-w-0 text-[11px] xl:text-xs font-semibold text-slate-800 dark:text-slate-200 leading-snug line-clamp-2 break-words overflow-hidden">
                        {sym.name[locale]}
                      </p>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* PANEL 3 (Right): Конструктор маркировки */}
        <div className="bg-white dark:bg-[#121826] border border-slate-200/80 dark:border-white/10 rounded-2xl p-4 shadow-2xs space-y-3.5 lg:sticky lg:top-20 print:border-none print:shadow-none print:p-0">
          <div className="flex items-center justify-between print:hidden">
            <div className="flex items-center gap-2">
              <h2 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                {copy.constructorTitle}
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-[#2563eb] text-white text-[11px] font-bold">
                {selectedSymbols.length}/{MAX_SELECTED_SYMBOLS}
              </span>
            </div>
            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-red-500 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{copy.clear}</span>
              </button>
            )}
          </div>

          {/* Large Zoomed Preview of Focused Icon */}
          {focusedSymbol && (
            <div className="rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-slate-50/70 dark:bg-[#0b0f19] p-3.5 space-y-2.5 print:hidden">
              <div className="flex items-center justify-end gap-1">
                <span className="px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-[#2563eb] dark:text-blue-400 font-mono text-[10px] font-semibold">
                  {focusedSymbol.gost}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-mono text-[10px]">
                  {focusedSymbol.iso}
                </span>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-32 h-32 rounded-xl bg-white border border-slate-200 p-3 shrink-0 flex items-center justify-center shadow-2xs">
                  <img
                    src={focusedSymbol.dataUri}
                    alt={focusedSymbol.name[locale]}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="min-w-0 space-y-1.5">
                  <p className="font-display font-bold text-sm text-slate-900 dark:text-slate-100 leading-snug">
                    {focusedSymbol.name[locale]}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {focusedSymbol.usage[locale]}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Live Marking Strip Box */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 print:hidden">
              {copy.stripLabel}
            </span>
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white p-3.5 min-h-[96px] flex items-center justify-center overflow-x-auto print:border-2 print:border-black">
            {selectedSymbols.length === 0 ? (
              <p className="text-xs text-slate-400 text-center">{copy.emptyPanel}</p>
            ) : (
              <div
                className={
                  layoutMode === "line"
                    ? "flex items-center justify-center flex-nowrap"
                    : "grid grid-cols-3 items-center justify-items-center"
                }
                style={{
                  gap: `${Math.max(8, gapMm * 2.2)}px`,
                  padding: `${paddingMm * 2}px`,
                }}
              >
                {selectedSymbols.map((sym) => {
                  const previewPx = Math.min(64, Math.max(36, sizeMm * 3));
                  return (
                    <div
                      key={sym.id}
                      style={{ width: `${previewPx}px`, height: `${previewPx}px` }}
                      className="flex items-center justify-center shrink-0"
                    >
                      <img
                        src={sym.dataUri}
                        alt={sym.name[locale]}
                        className="w-full h-full object-contain"
                        style={
                          sym.category !== "ghs" && color === "#dc2626"
                            ? {
                                filter:
                                  "invert(23%) sepia(89%) saturate(4200%) hue-rotate(353deg) brightness(91%) contrast(95%)",
                              }
                            : sym.category !== "ghs" && color === "#2563eb"
                              ? {
                                  filter:
                                    "invert(31%) sepia(91%) saturate(2100%) hue-rotate(213deg) brightness(96%) contrast(96%)",
                                }
                              : undefined
                        }
                      />
                    </div>
                  );
                })}
              </div>
            )}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 text-xs print:hidden">
            <span className="font-medium text-slate-600 dark:text-slate-300 shrink-0">
              {copy.layoutLabel}
            </span>
            <div className="grid grid-cols-2 gap-1.5 flex-1 max-w-[210px]">
              <button
                type="button"
                onClick={() => setLayoutMode("line")}
                className={`flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                  layoutMode === "line"
                    ? "border-[#2563eb] bg-blue-50/70 dark:bg-blue-950/40 text-[#2563eb]"
                    : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                }`}
              >
                <Minus className="w-3.5 h-3.5" />
                <span>{copy.layoutLine}</span>
              </button>
              <button
                type="button"
                onClick={() => setLayoutMode("grid")}
                className={`flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                  layoutMode === "grid"
                    ? "border-[#2563eb] bg-blue-50/70 dark:bg-blue-950/40 text-[#2563eb]"
                    : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                }`}
              >
                <Grid className="w-3.5 h-3.5" />
                <span>{copy.layoutGrid}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs print:hidden">
            <div>
              <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1 truncate">
                {copy.sizeLabel}
              </label>
              <select
                value={sizeMm}
                onChange={(e) => setSizeMm(Number(e.target.value))}
                className="w-full px-2 py-1.5 rounded-xl bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-slate-800 text-xs font-semibold"
              >
                {[10, 12, 15, 20, 30, 50].map((v) => (
                  <option key={v} value={v}>
                    {v} {copy.mm}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1 truncate">
                {copy.paddingLabel}
              </label>
              <select
                value={paddingMm}
                onChange={(e) => setPaddingMm(Number(e.target.value))}
                className="w-full px-2 py-1.5 rounded-xl bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-slate-800 text-xs font-semibold"
              >
                {[0, 2, 4, 6].map((v) => (
                  <option key={v} value={v}>
                    {v} {copy.mm}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1 truncate">
                {copy.gapLabel}
              </label>
              <select
                value={gapMm}
                onChange={(e) => setGapMm(Number(e.target.value))}
                className="w-full px-2 py-1.5 rounded-xl bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-slate-800 text-xs font-semibold"
              >
                {[2, 4, 6, 8, 12].map((v) => (
                  <option key={v} value={v}>
                    {v} {copy.mm}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1 truncate">
                {copy.colorLabel}
              </label>
              <select
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-full px-2 py-1.5 rounded-xl bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-slate-800 text-xs font-semibold"
              >
                {COLOR_OPTIONS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label[locale]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2 print:hidden">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {copy.selectedCount} ({selectedSymbols.length}/{MAX_SELECTED_SYMBOLS})
            </p>
            <div className="flex flex-wrap gap-1.5">
              {selectedSymbols.map((sym) => (
                <div
                  key={sym.id}
                  onClick={() => setFocusedId(sym.id)}
                  className={`relative flex items-center gap-0.5 rounded-xl border bg-white px-1.5 py-1.5 group cursor-pointer transition ${
                    focusedSymbol?.id === sym.id
                      ? "border-[#2563eb] ring-1 ring-[#2563eb]/30"
                      : "border-slate-200 dark:border-slate-700"
                  }`}
                  title={sym.name[locale]}
                >
                  <GripVertical className="w-3 h-3 text-slate-300 shrink-0" />
                  <img
                    src={sym.dataUri}
                    alt={sym.name[locale]}
                    className="w-7 h-7 object-contain"
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleSymbol(sym.id);
                    }}
                    className="ml-0.5 text-slate-400 hover:text-red-500 transition cursor-pointer"
                    aria-label="Remove"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2 pt-1 print:hidden">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              <button
                type="button"
                disabled={selectedSymbols.length === 0}
                onClick={handleDownloadCompositeSvg}
                className="col-span-2 sm:col-span-1 py-2 px-2.5 rounded-xl bg-[#2563eb] hover:bg-blue-700 disabled:opacity-40 text-white font-semibold text-xs shadow-xs flex items-center justify-center gap-1 transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">SVG</span>
              </button>
              <button
                type="button"
                disabled={selectedSymbols.length === 0}
                onClick={handleDownloadCompositePdf}
                className="py-2 px-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 disabled:opacity-40 text-slate-700 dark:text-slate-200 font-semibold text-xs flex items-center justify-center gap-1 transition cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 shrink-0" />
                <span>{copy.downloadPdf}</span>
              </button>
              <button
                type="button"
                disabled={selectedSymbols.length === 0}
                onClick={handleCopyCompositeSvg}
                className="py-2 px-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 disabled:opacity-40 text-slate-700 dark:text-slate-200 font-semibold text-xs flex items-center justify-center gap-1 transition cursor-pointer"
                title={copy.copySvg}
              >
                <Copy className="w-3.5 h-3.5 shrink-0" />
                <span>{copy.copyCode}</span>
              </button>
              <button
                type="button"
                disabled={selectedSymbols.length === 0}
                onClick={handleDownloadCompositePng}
                className="py-2 px-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 disabled:opacity-40 text-slate-700 dark:text-slate-200 font-semibold text-xs flex items-center justify-center gap-1 transition cursor-pointer"
              >
                <ImageIcon className="w-3.5 h-3.5 shrink-0" />
                <span>{copy.downloadPng}</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 shrink-0" />
              <span>{copy.vectorHint}</span>
            </p>
          </div>
        </div>
      </div>

      {/* BOTTOM 3 ACCORDION CARDS (independent height & toggle + global SEO FAQPage schema) */}
      {(() => {
        const printGuideItems = {
          ru: [
            {
              title: "1. Подбор знаков из каталога",
              text: "Используйте категории слева или поиск по названию, коду и материалу. Наведите курсор на любой знак, чтобы узнать, что он означает и в каких случаях наносится.",
            },
            {
              title: "2. Настройка сетки и размеров",
              text: "В конструкторе задайте точный размер знаков в миллиметрах, отступы и интервал, выберите раскладку (в линию или сеткой) и перетаскивайте знаки для изменения порядка.",
            },
            {
              title: "3. Вектор для типографии (SVG и PDF)",
              text: "Скачайте SVG (масштаб 1:1 в мм) или векторный лист PDF А4 — оба формата содержат чистые векторные кривые для CorelDRAW, Adobe Illustrator и Figma без потери качества.",
            },
            {
              title: "4. Растр для этикеток (PNG 300 DPI)",
              text: "Если печатаете наклейки на термопринтере или вставляете маркировку в офисный документ, выберите PNG — он экспортируется в высоком разрешении с заданными размерами.",
            },
          ],
          uz: [
            {
              title: "1. Katalogdan belgilarni tanlash",
              text: "Chapdagi kategoriyalar yoki nom, kod va material bo‘yicha qidiruvdan foydalaning. Har bir belgi ustiga kursorni olib borsangiz, uning ma’nosi va qayerda ishlatilishi chiqadi.",
            },
            {
              title: "2. O‘lcham va joylashuvni sozlash",
              text: "Konstruktorda belgilar o‘lchamini millimetrda, chekinish va oraliqni belgilang, bir qator yoki katakcha ko‘rinishini tanlang va belgilarni sudrab tartiblang.",
            },
            {
              title: "3. Bosmaxona uchun vektor (SVG va PDF)",
              text: "SVG (1:1 mm masshtabda) yoki A4 vektor PDF yuklab oling — ikkala format ham CorelDRAW, Adobe Illustrator va Figma uchun toza vektor chiziqlaridan iborat.",
            },
            {
              title: "4. Etiketkalar uchun rastr (PNG 300 DPI)",
              text: "Termoprinterda stiker chop etish yoki hujjatga qo‘yish uchun yuqori aniqlikdagi PNG formatidan foydalaning.",
            },
          ],
          en: [
            {
              title: "1. Find the right symbols",
              text: "Browse categories on the left or search by name, standard code, or material. Hover over any symbol to read what it means and when it is used.",
            },
            {
              title: "2. Configure dimensions & layout",
              text: "Set exact symbol size in millimeters, padding, and spacing, switch between single-line or grid layout, and drag symbols to reorder them.",
            },
            {
              title: "3. Vector export for print (SVG & PDF)",
              text: "Download SVG (1:1 mm scale) or a vector A4 PDF sheet — both export pure editable vector paths for CorelDRAW, Adobe Illustrator, and Figma.",
            },
            {
              title: "4. High-res raster for labels (PNG 300 DPI)",
              text: "For thermal label printers or quick document inserts, export PNG at 300 DPI matching your millimeter settings.",
            },
          ],
        }[locale];

        const standardsItems = {
          ru: [
            {
              title: "Международная логистика (ISO 780 / ASTM D5445 / ГОСТ 14192)",
              text: "Единые графические манипуляционные знаки («Хрупкое», «Беречь от влаги», «Верх», температурный режим) понятны на складах, в портах и на таможне по всему миру без перевода текста.",
            },
            {
              title: "Коды переработки и материалов (EU 97/129/EC / ISO 11469)",
              text: "Петля Мёбиуса и цифро-буквенные коды (01 PET, 02 HDPE, 05 PP, 20 PAP, 41 ALU, 70 GL) упрощают сортировку и переработку упаковки в любых странах.",
            },
            {
              title: "Отраслевые и региональные стандарты",
              text: "Медицина — ISO 15223-1, текстиль — ISO 3758, косметика — PAO (6M/12M/24M), электроника — CE, FCC, UKCA, RoHS и WEEE, а также знаки соответствия для разных рынков (CE, EAC).",
            },
            {
              title: "Опасные грузы и химия (UN GHS / ADR / IMDG)",
              text: "Глобальная система маркировки химической продукции (GHS) и ромбы перевозки опасных грузов (ADR) требуют сохранения стандартных сигнальных цветов и пропорций.",
            },
          ],
          uz: [
            {
              title: "Xalqaro logistika (ISO 780 / ASTM D5445 / GOST 14192)",
              text: "Yagona grafik manipulyatsion belgilar («Mo‘rt», «Namlikdan saqlang», «Yuqori», harorat rejimi) dunyoning istalgan ombori va bojxonasi uchun tarjimasiz tushunarli.",
            },
            {
              title: "Qayta ishlash va material kodlari (EU 97/129/EC / ISO 11469)",
              text: "Myobius halqasi hamda raqam-harf kodlari (01 PET, 02 HDPE, 05 PP, 20 PAP, 41 ALU, 70 GL) barcha mamlakatlarda chiqindilarni saralash va qayta ishlashni osonlashtiradi.",
            },
            {
              title: "Soha va mintaqaviy standartlar",
              text: "Tibbiyot uchun ISO 15223-1, tekstil uchun ISO 3758, kosmetika uchun PAO (6M/12M), elektronika uchun CE, FCC, UKCA, RoHS, WEEE hamda bozor muvofiqlik belgilari (CE, EAC).",
            },
            {
              title: "Xavfli yuklar va kimyo (UN GHS / ADR / IMDG)",
              text: "Kimyoviy moddalar (GHS) va xavfli yuklarni tashish (ADR) belgilari rasmiy signal ranglari va proporsiyalarida chop etilishi shart.",
            },
          ],
          en: [
            {
              title: "Global Shipping & Handling (ISO 780 / ASTM D5445 / GOST 14192)",
              text: "Standardized pictograms (Fragile, Keep Dry, This Way Up, Temperature Limits) communicate handling rules across international warehouses, ports, and customs without language barriers.",
            },
            {
              title: "Recycling & Material Codes (EU 97/129/EC / ISO 11469)",
              text: "The Mobius loop and alphanumeric resin/material codes (01 PET, 02 HDPE, 05 PP, 20 PAP, 41 ALU, 70 GL) enable accurate sorting and recycling worldwide.",
            },
            {
              title: "Industry & Regional Compliance",
              text: "Medical devices use ISO 15223-1, textiles use ISO 3758, cosmetics use PAO, electronics use CE, FCC, UKCA, RoHS & WEEE, and regional markets use marks like CE or EAC.",
            },
            {
              title: "Hazardous Goods & Chemicals (UN GHS / ADR / IMDG)",
              text: "GHS chemical pictograms and ADR/IMDG dangerous-goods diamonds must preserve their official signal colors and diamond proportions.",
            },
          ],
        }[locale];

        const faqItems = {
          ru: [
            {
              q: "Можно ли открыть SVG и PDF в CorelDRAW или Adobe Illustrator?",
              a: "Да. Экспорт в SVG (масштаб 1:1 в мм) и PDF (лист А4) содержит чистые векторные кривые, а не растровую картинку — знаки можно разгруппировать, масштабировать и перекрашивать без потери качества.",
            },
            {
              q: "Какой формат выбрать для термопринтера этикеток (Xprinter, Zebra, TSC)?",
              a: "Для печати наклеек через драйвер, BarTender или NiceLabel используйте PNG (300 DPI) с нужным размером в миллиметрах или векторный PDF.",
            },
            {
              q: "Какие знаки чаще всего ставят на коробки и потребительскую упаковку?",
              a: "На потребительскую тару обычно наносят код материала и Петлю Мёбиуса (например, 05 PP, 04 LDPE, 20 PAP), а на транспортные коробки — манипуляционные знаки ISO 780 / ГОСТ 14192 («Хрупкое», «Беречь от влаги», «Верх»).",
            },
            {
              q: "Как быстро найти нужный код переработки (01–98)?",
              a: "Откройте категорию «Коды материалов» или введите код в поиске (например, PET, PP, PAP, ALU). При наведении на любой знак появится подсказка, для каких изделий он подходит.",
            },
            {
              q: "Можно ли бесплатно использовать знаки на коммерческой упаковке?",
              a: "Да, все 270 знаков можно бесплатно скачивать и печатать на коробках, этикетках, пакетах и в дизайн-макетах без регистрации и ограничений.",
            },
          ],
          uz: [
            {
              q: "Yuklab olingan SVG va PDF fayllarni CorelDRAW yoki Illustrator’da ochsa bo‘ladimi?",
              a: "Ha. SVG (1:1 mm masshtabda) va PDF (A4 varaq) eksporti rasm emas, toza vektor chiziqlaridan iborat — belgilarni guruhdan ajratish, kattalashtirish va rangini o‘zgartirish mumkin.",
            },
            {
              q: "Termoprinterda (Xprinter, Zebra, TSC) chop etish uchun qaysi format qulay?",
              a: "Stiker va etiketkalarni chop etish uchun millimetrda sozlangan PNG (300 DPI) yoki vektor PDF formatidan foydalaning.",
            },
            {
              q: "Quti va iste’mol qadoqlariga odatda qaysi belgilar qo‘yiladi?",
              a: "Iste’mol qadog‘iga material kodi va Myobius halqasi (05 PP, 04 LDPE, 20 PAP), transport qutilariga esa ISO 780 / GOST 14192 belgilari («Mo‘rt», «Namlikdan saqlang», «Yuqori») qo‘yiladi.",
            },
            {
              q: "Qayta ishlash kodini (01–98) qanday tez topish mumkin?",
              a: "«Material kodlari» bo‘limini oching yoki qidiruvga kodni yozing (masalan, PET, PP, PAP, ALU). Belgi ustiga kursorni olib borsangiz, batafsil izoh chiqadi.",
            },
            {
              q: "Belgilarni tijorat qadoqlarida bepul ishlatish mumkinmi?",
              a: "Ha, katalogdagi barcha 270 ta belgini ro‘yxatdan o‘tmasdan bepul yuklab olish va mahsulot qadoqlarida chop etish mumkin.",
            },
          ],
          en: [
            {
              q: "Can I open exported SVG and PDF files in CorelDRAW or Adobe Illustrator?",
              a: "Yes. Both SVG (1:1 millimeter scale) and PDF (A4 sheet) contain pure vector paths, so you can ungroup, resize, and recolor every symbol without quality loss.",
            },
            {
              q: "Which format works best for thermal label printers (Zebra, TSC, Xprinter)?",
              a: "Use high-resolution PNG (300 DPI) sized in millimeters or vector PDF for crisp thermal label printing.",
            },
            {
              q: "Which packaging symbols are most commonly placed on retail packs and shipping boxes?",
              a: "Retail packaging typically uses a material recycling code and Mobius loop (e.g., 05 PP, 04 LDPE, 20 PAP), while shipping cartons use ISO 780 / ASTM D5445 handling signs (Fragile, Keep Dry, This Way Up).",
            },
            {
              q: "How do I find the right recycling code (01–98) for my material?",
              a: "Open the Material Codes category or search by code (e.g., PET, PP, PAP, ALU) and hover over any icon to see usage examples.",
            },
            {
              q: "Are these symbols free for commercial packaging and print?",
              a: "Yes, all 270 symbols are free to download and use on commercial boxes, labels, and packaging artwork with no sign-up required.",
            },
          ],
        }[locale];

        const faqJsonLd = {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqItems.map((item) => ({
            "@type": "Question",
            name: item.q,
            acceptedAnswer: {
              "@type": "Answer",
              text: item.a,
            },
          })),
        };

        const appJsonLd = {
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: copy.title,
          description: copy.subtitle,
          applicationCategory: "DesignApplication",
          operatingSystem: "Any",
          url: `https://toolboxi.uz${localizedToolPath("packaging-symbols", locale)}`,
          offers: {
            "@type": "Offer",
            price: "0",
            priceCurrency: "USD",
          },
          publisher: {
            "@type": "Organization",
            name: "Toolboxi.uz",
            url: "https://toolboxi.uz",
          },
        };

        return (
          <section
            aria-label={copy.acc1Title}
            className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start print:hidden"
          >
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
            />
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{ __html: JSON.stringify(appJsonLd) }}
            />

            {/* Card 1: Print & Export Guide */}
            <div className="bg-white dark:bg-[#121826] border border-slate-200/80 dark:border-white/10 rounded-2xl shadow-2xs overflow-hidden">
              <button
                type="button"
                aria-expanded={openAccordions.meanings}
                onClick={() => toggleAccordion("meanings")}
                className="w-full p-4 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#2563eb] flex items-center justify-center shrink-0">
                    <Printer className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display font-bold text-xs sm:text-sm text-slate-900 dark:text-slate-100 truncate">
                      {copy.acc1Title}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {copy.acc1Sub}
                    </p>
                  </div>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                    openAccordions.meanings ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openAccordions.meanings && (
                <div className="px-4 pb-4 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {printGuideItems.map((item) => (
                    <div
                      key={item.title}
                      className="p-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/80 space-y-0.5"
                    >
                      <p className="font-semibold text-slate-900 dark:text-slate-100">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300">
                        {item.text}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Card 2: Standards & Compliance Guide */}
            <div className="bg-white dark:bg-[#121826] border border-slate-200/80 dark:border-white/10 rounded-2xl shadow-2xs overflow-hidden">
              <button
                type="button"
                aria-expanded={openAccordions.standards}
                onClick={() => toggleAccordion("standards")}
                className="w-full p-4 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#2563eb] flex items-center justify-center shrink-0">
                    <BookOpen className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display font-bold text-xs sm:text-sm text-slate-900 dark:text-slate-100 truncate">
                      {copy.acc2Title}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {copy.acc2Sub}
                    </p>
                  </div>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                    openAccordions.standards ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openAccordions.standards && (
                <div className="px-4 pb-4 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {standardsItems.map((item) => (
                    <div
                      key={item.title}
                      className="p-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/80 space-y-0.5"
                    >
                      <p className="font-semibold text-slate-900 dark:text-slate-100">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300">
                        {item.text}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Card 3: FAQ */}
            <div className="bg-white dark:bg-[#121826] border border-slate-200/80 dark:border-white/10 rounded-2xl shadow-2xs overflow-hidden">
              <button
                type="button"
                aria-expanded={openAccordions.faq}
                onClick={() => toggleAccordion("faq")}
                className="w-full p-4 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#2563eb] flex items-center justify-center shrink-0">
                    <HelpCircle className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display font-bold text-xs sm:text-sm text-slate-900 dark:text-slate-100 truncate">
                      {copy.acc3Title}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {copy.acc3Sub}
                    </p>
                  </div>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                    openAccordions.faq ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openAccordions.faq && (
                <div className="px-4 pb-4 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {faqItems.map((item) => (
                    <div
                      key={item.q}
                      className="p-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/80 space-y-1"
                    >
                      <p className="font-semibold text-slate-900 dark:text-slate-100">
                        {item.q}
                      </p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300">
                        {item.a}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        );
      })()}

      {/* Floating Detailed Tooltip / Hover Card */}
      {hoveredInfo && (
        <div
          role="tooltip"
          style={{
            left: `${hoveredInfo.x}px`,
            top: `${hoveredInfo.y}px`,
            transform: hoveredInfo.placeAbove ? "translateY(-100%)" : "none",
          }}
          className="fixed z-50 w-[320px] pointer-events-none rounded-2xl bg-white dark:bg-[#161e2e] border border-slate-200/90 dark:border-slate-700/80 shadow-xl p-3.5 space-y-2.5 text-xs print:hidden"
        >
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-xl bg-white border border-slate-200/80 p-1.5 shrink-0 flex items-center justify-center">
              <img
                src={hoveredInfo.sym.dataUri}
                alt={hoveredInfo.sym.name[locale]}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <p className="font-display font-bold text-sm text-slate-900 dark:text-slate-100 leading-snug">
                {hoveredInfo.sym.name[locale]}
              </p>
              <div className="flex flex-wrap gap-1 mt-1">
                <span className="px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-[#2563eb] dark:text-blue-400 font-mono text-[10px] font-semibold">
                  {hoveredInfo.sym.gost}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-mono text-[10px]">
                  {hoveredInfo.sym.iso}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-1.5 pt-1 border-t border-slate-100 dark:border-slate-800">
            <div>
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {copy.hoverWhat}{" "}
              </span>
              <span className="text-slate-600 dark:text-slate-300 leading-relaxed">
                {hoveredInfo.sym.description[locale]}
              </span>
            </div>
            <div>
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {copy.hoverWhere}{" "}
              </span>
              <span className="text-slate-600 dark:text-slate-300 leading-relaxed">
                {hoveredInfo.sym.usage[locale]}
              </span>
            </div>
          </div>

          <p className="text-[10px] text-slate-400 pt-0.5">{copy.hoverHint}</p>
        </div>
      )}
    </div>
  );
};
