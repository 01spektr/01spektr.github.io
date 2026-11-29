import { ROOF_CALCULATOR_EN } from "@/lib/i18n/legacy/roof-calculator.en";
import { ROOF_CALCULATOR_UZ } from "@/lib/i18n/legacy/roof-calculator.uz";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUpRight,
  Bookmark,
  Box,
  Calculator,
  Camera,
  Check,
  ChevronDown,
  ChevronRight,
  Download,
  Droplets,
  Eye,
  FileText,
  History,
  House,
  Info,
  Layers,
  LockKeyhole,
  Palette,
  Printer,
  RotateCcw,
  Ruler,
  Share2,
  ShieldCheck,
  Star,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { ToolIcon } from "@/components/tool-icon";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { localizedToolPath } from "@/lib/i18n/config";
import { recordHistory } from "@/lib/tools/history";
import { buildShareUrl, shareUrl } from "@/lib/tools/share";
import {
  CURRENCIES,
  DEFAULTS,
  MATERIALS,
  ROOF_COLORS,
  ROOF_NAMES,
  defaultCurrencyForLocale,
  fmt,
  type CurrencyCode,
  type RoofInput,
  type RoofMaterialId,
  type RoofType,
} from "./model";
import { calculateGeometry, polygonArea } from "./geometry";
import { calculateMaterials } from "./materials";
import { estimate } from "./pricing";
import { validate } from "./validation";
import { deserialize, readProjects, serialize, writeProjects, type SavedRoof } from "./storage";
import { RoofView } from "./roof-view";
import { RoofHeroBanner } from "./components/HeroBanner";
import { RoofMetricsCards } from "./components/MetricsCards";
import {
  Roof3DScene,
  type Roof3DSceneHandle,
  type RoofCameraPreset,
  type RoofLayerMode,
} from "./components/Roof3DScene";
import { RoofCutLayout } from "./components/RoofCutLayout";
import "./roof-calculator.css";
type Tab = "result" | "drawing" | "materials" | "estimate";

function translateValidationError(error: string, locale: "ru" | "en" | "uz") {
  if (locale === "ru") return error;
  const range = error.match(/^Введите число от (.+) до (.+)$/);
  if (range) {
    return locale === "en"
      ? `Enter a number from ${range[1]} to ${range[2]}`
      : `${range[1]} dan ${range[2]} gacha son kiriting`;
  }
  const copy: Record<string, { en: string; uz: string }> = {
    "Для вальмовой крыши A должно быть не меньше B": {
      en: "For a hip roof, A must be at least B",
      uz: "Valmali tom uchun A qiymati B dan kichik bo‘lmasligi kerak",
    },
    "Нижний скат должен быть круче верхнего": {
      en: "The lower slope must be steeper than the upper slope",
      uz: "Pastki nishab yuqori nishabdan tikroq bo‘lishi kerak",
    },
    "Получается угол вне диапазона 5–75°. Измените высоту или ширину.": {
      en: "The resulting pitch is outside 5–75°. Change the height or width.",
      uz: "Hosil bo‘lgan burchak 5–75° oralig‘idan tashqarida. Balandlik yoki kenglikni o‘zgartiring.",
    },
  };
  return copy[error]?.[locale] ?? error;
}

const ROOF_GUIDE_COPY = {
  ru: {
    howTitle: "Как пользоваться 3D-калькулятором крыши",
    howSubtitle: "От размеров здания до стропил, сметы и PDF-отчёта",
    howIntro:
      "Калькулятор строит интерактивную 3D-модель, точный 2D-чертёж, схему раскроя листов, расчёт стропильного каркаса и многовалютную смету. Для точной геометрии указывайте габариты по наружным стенам.",
    howSteps: [
      "Выберите конструкцию крыши: двускатную, вальмовую, односкатную или мансардную (ломаную).",
      "Задайте длину и ширину здания по внешним стенам (или выберите готовый типоразмер). Свесы добавлять не нужно.",
      "Укажите угол наклона либо высоту конька H — второй параметр и проверка допустимого уклона под материал обновятся автоматически.",
      "Настройте карнизные и фронтонные свесы, выберите один из 6 материалов (металлочерепица, профнастил, гибкая или керамическая черепица, фальц, ондулин) и цвет по палитре RAL.",
      "Переключайте слои на 3D-сцене («Кровля», «Стропила», «Рентген») и виды камеры, либо откройте вкладку «Чертёж» с разрезом, планом сверху и картой раскроя по скатам.",
      "Проверьте 3 группы ведомости во вкладке «Материалы» (листы, дерево в м³, мембрану и водосток), заполните цены поставщика в «Смете» и скачайте PDF-отчёт или CSV.",
    ],
    howNote:
      "Перед заказом материалов перепроверьте размеры по факту стен и согласуйте карту раскроя с поставщиком.",
    methodTitle: "Как рассчитывается крыша и пирог кровли",
    methodSubtitle: "Геометрия, стропила, мембрана и смета",
    methodParagraphs: [
      "Площадь кровли вычисляется как точная сумма площадей всех скатов с учётом карнизных и фронтонных свесов. Для двускатной, односкатной, вальмовой и мансардной крыш используются отдельные геометрические модели.",
      "Количество кровельных листов считается полосно по рабочей ширине и длине с учётом продольного нахлёста, округляется до целых листов без переноса обрезков между скатами и дополняется выбранным запасом (%).",
      "Стропильная система оценивается по сечению 50×150 мм с шагом 0,6 м, обрешётка — с шагом 0,35 м и контробрешётка 50×50 мм вдоль каждой стропильной ноги. Итоговый объём пиломатериалов переводится в м³ для заказа на пилораме.",
      "Гидроизоляционная мембрана рассчитывается по площади скатов с коэффициентом нахлёста 15% и округляется до рулонов по 75 м². Конёк, рёбра, карнизные и ветровые планки считаются по 2 м с нахлёстом 0,1 м, а жёлоб водостока — по длине карниза.",
    ],
    formulaLead: "Упрощённая формула площади двускатной крыши:",
    formulaNote:
      "A — длина здания, B — ширина, e — карнизный свес, g — фронтонный свес, α — угол наклона. Промежуточные расчёты не округляются.",
    faqTitle: "Частые вопросы о расчёте крыши",
    faqSubtitle: "Точность, материалы, 3D-слои и смета",
    faqs: [
      [
        "Что умеет 3D-режим и слои «Стропила» / «Рентген»?",
        "Интерактивная 3D-модель показывает реальные пропорции крыши, цвет по RAL, свесы, водосточные желоба и трубы. Режим «Стропила» открывает внутренний деревянный каркас и мауэрлат, а «Рентген» делает скаты полупрозрачными.",
      ],
      [
        "Входят ли свесы в длину и ширину здания?",
        "Нет. Длина A и ширина B вводятся строго по наружным стенам, а карнизный и фронтонный свесы задаются отдельно и учитываются в площади скатов, стропилах и чертеже автоматически.",
      ],
      [
        "Как рассчитываются стропила, обрешётка и мембрана?",
        "Калькулятор оценивает стропильные ноги сечением 50×150 мм с шагом 0,6 м, шаговую обрешётку и контробрешётку в погонных метрах и кубических метрах (м³), а гидроизоляцию — в рулонах по 75 м² с запасом на нахлёст.",
      ],
      [
        "Что показывает 2D-чертёж и карта раскроя?",
        "Во вкладке «Чертёж» отображаются сразу две проекции — поперечный разрез (с углом α, длиной ската и высотой конька H) и план крыши сверху (с внешним габаритом и контуром стен), а также визуальная карта листов по каждому скату.",
      ],
      [
        "Что входит и что не входит в смету и PDF?",
        "Смета охватывает 6 позиций в выбранной валюте (UZS, USD, RUB, EUR): кровельное покрытие, доборные планки, саморезы, пиломатериал, гидроизоляционную мембрану и водосточные желоба. Утепление, пароизоляция, софиты, доставка и монтаж не включены.",
      ],
      [
        "Можно ли сохранить расчёт, скачать PDF или поделиться ссылкой?",
        "Да. Кнопка «Скачать PDF» формирует документ формата A4 со снимком 3D-модели, геометрией, полной ведомостью материалов и сметой. Ссылка «Поделиться» переносит все параметры на другое устройство, а «Сохранить» — запоминает проект локально.",
      ],
      [
        "Заменяет ли калькулятор рабочий проект конструкции?",
        "Нет. Сервис даёт инженерно-ориентированный предварительный расчёт геометрии и материалов, но не проверяет снеговую и ветровую нагрузку региона или прогиб балок. Сечение несущих элементов подтверждается конструктором.",
      ],
    ],
  },
  en: {
    howTitle: "How to use the 3D roof calculator",
    howSubtitle: "From wall dimensions to framing lumber, budget and PDF report",
    howIntro:
      "The calculator builds an interactive 3D roof model, an architectural 2D blueprint (section + top plan), a per-slope sheet cut layout, framing lumber takeoff and a multi-currency estimate. Always measure along the outside of the walls.",
    howSteps: [
      "Select a roof type: gable, hip, shed or gambrel mansard.",
      "Enter building length A and width B (or click a quick preset). Do not include overhangs.",
      "Set either the roof pitch angle or ridge height H — the paired metric and minimum material pitch warning update live.",
      "Adjust eave and gable overhangs, choose from 6 roofing materials and pick a RAL finish color.",
      "Inspect the 3D scene layers (Roofing, Framing, X-Ray) and camera presets, or switch to the Drawing tab for the 2D section, top plan and cut layout.",
      "Review the 3 grouped sections under Materials (cover sheets, lumber m³, membrane and gutters), enter supplier unit prices in Estimate and download a PDF or CSV report.",
    ],
    howNote:
      "Re-verify on-site dimensions and confirm the sheet cutting schedule with your supplier before ordering.",
    methodTitle: "How roof geometry & takeoff are calculated",
    methodSubtitle: "Geometry, framing lumber, membrane & estimate",
    methodParagraphs: [
      "Total roof area sums every slope polygon including horizontal eave and gable overhangs. Separate exact 3D geometric models are solved for gable, shed, hip and mansard roofs.",
      "Sheet count is calculated strip-by-strip across each slope using usable sheet width and lengthwise overlap, rounded up to whole sheets with offcuts kept separate per slope, plus your waste allowance.",
      "The timber structure estimates 50×150 mm rafters at ~0.6 m spacing, roof battens at 0.35 m spacing and 50×50 mm counter-battens along every rafter — reported in total pieces, meters and cubic meters (m³).",
      "Waterproof membrane area adds 15% overlap and rounds up to 75 m² rolls. Ridge, hip, eave and gable flashings use 2 m sections with 0.1 m overlap, while gutter length follows total eave perimeter.",
    ],
    formulaLead: "Simplified gable-roof area formula:",
    formulaNote:
      "A is building length, B is width, e is eave overhang, g is gable overhang and α is roof pitch. Intermediate values are kept unrounded.",
    faqTitle: "Roof calculation FAQ",
    faqSubtitle: "Accuracy, 3D layers, materials & limits",
    faqs: [
      [
        "What do the 3D Roofing, Framing and X-Ray views show?",
        "The interactive WebGL viewer renders true roof proportions, RAL finish colors, overhangs, gutters and downpipes. Framing isolates the timber rafters and ridge beam, while X-Ray makes the roofing semi-transparent.",
      ],
      [
        "Are overhangs included in building length and width?",
        "No. Enter exterior wall dimensions A and B only; eave and gable overhangs are separate fields added automatically to geometry, framing and drawings.",
      ],
      [
        "How are rafters, battens and waterproof membrane estimated?",
        "The calculator derives 50×150 mm rafters at 0.6 m centers, battens and counter-battens in linear meters and cubic meters (m³), plus breathable membrane in 75 m² rolls including 15% overlap.",
      ],
      [
        "What does the Drawing tab include?",
        "It pairs an architectural cross-section (showing pitch α, slope length and height H) with a roof top plan (overall footprint vs dashed wall contour) and a visual per-slope sheet cutting map.",
      ],
      [
        "What is included and excluded from the Estimate & PDF?",
        "The 6-row budget covers roofing sheets, ridge/eave/gable flashings, screws, framing lumber, membrane and gutters in UZS, USD, RUB or EUR. Insulation, soffits, delivery and installation labor are excluded.",
      ],
      [
        "Can I export a PDF report or share the project?",
        "Yes. Download PDF creates an A4 sheet capturing the live 3D preview, dimensions, full material takeoff and priced estimate. Share encodes all settings in a link and Save keeps projects locally.",
      ],
      [
        "Does this replace an engineered structural roof plan?",
        "No. It provides preliminary geometry and material quantities but does not replace local snow/wind load engineering or structural timber sizing by a licensed engineer.",
      ],
    ],
  },
  uz: {
    howTitle: "3D tom kalkulyatoridan qanday foydalaniladi",
    howSubtitle: "Bino o‘lchamlaridan stropila, smeta va PDF hisobotgacha",
    howIntro:
      "Kalkulyator interaktiv 3D model, aniq 2D chizma (kesim + ustki reja), listlarni kesish xaritasi, yog‘och sarfi va ko‘p valyutali smeta tuzadi. O‘lchamlarni tashqi devorlar bo‘yicha kiriting.",
    howSteps: [
      "Tom turini tanlang: ikki nishabli, valmali, bir nishabli yoki mansard (siniq).",
      "Tashqi devorlar bo‘yicha A uzunlik va B kenglikni kiriting (yoki tezkor o‘lchamlardan tanlang). Chiqindilarni qo‘shmang.",
      "Nishab burchagi yoki H balandlikni belgilang — juft parametr va material uchun minimal burchak tekshiruvi avtomatik yangilanadi.",
      "Karniz va fronton chiqindilarini sozlang, 6 xil materialdan birini va RAL rangini tanlang.",
      "3D sahnada qatlamlarni («Tom», «Stropila», «Rentgen») almashtiring yoki «Chizma» bo‘limida 2D kesim, ustki reja va kesish xaritasini ko‘ring.",
      "«Materiallar» bo‘limida 3 ta guruhni (qoplama, yog‘och m³, membrana, suv oqimi) tekshiring, «Smeta»da narxlarni kiriting va PDF yoki CSV yuklab oling.",
    ],
    howNote:
      "Buyurtmadan oldin obyektdagi haqiqiy o‘lchamlarni qayta tekshiring va kesish rejasini yetkazib beruvchi bilan kelishing.",
    methodTitle: "Tom va konstruksiya qatlamlari qanday hisoblanadi",
    methodSubtitle: "Geometriya, yog‘och, membrana va smeta",
    methodParagraphs: [
      "Tom maydoni karniz va fronton chiqindilarini hisobga olgan barcha nishablar maydonining aniq yig‘indisidir. Har bir tom turi uchun alohida geometrik model qo‘llaniladi.",
      "Listlar soni ishchi kenglik va uzunlik bo‘yicha ustma-ust tushish asosida qatorma-qator hisoblanadi, qoldiqlar nishablar orasida ko‘chirilmaydi va tanlangan zaxira (%) qo‘shiladi.",
      "Stropila tizimi 0,6 m qadam bilan 50×150 mm taxtadan, panjara 0,35 m qadam bilan va kontrpanjara 50×50 mm dan hisoblanib, jami yog‘och hajmi m³ da chiqariladi.",
      "Gidroizolyatsiya membranasi 15% ustma-ust tushish bilan 75 m² rulonlarda, plankalar esa 2 m (0,1 m ustma-ust tushish) bo‘yicha hisoblanadi. Suv oqimi tarnovi karniz uzunligiga teng.",
    ],
    formulaLead: "Ikki nishabli tom maydonining soddalashtirilgan formulasi:",
    formulaNote:
      "A — bino uzunligi, B — kengligi, e — karniz chiqindisi, g — fronton chiqindisi, α — nishab burchagi. Oraliq qiymatlar yaxlitlanmaydi.",
    faqTitle: "Tom hisobiga oid ko‘p so‘raladigan savollar",
    faqSubtitle: "Aniqlik, 3D qatlamlar, materiallar va cheklovlar",
    faqs: [
      [
        "3D rejim va «Stropila» / «Rentgen» qatlamlari nimani ko‘rsatadi?",
        "Interaktiv 3D model tom shakli, RAL rangi, chiqindilar va tarnovlarni ko‘rsatadi. «Stropila» yog‘och karkasni ochadi, «Rentgen» esa qoplamani shaffof qiladi.",
      ],
      [
        "Chiqindilar bino uzunligi va kengligiga kiradimi?",
        "Yo‘q. Faqat tashqi devor o‘lchamlari A va B kiritiladi. Karniz va fronton chiqindilari geometriya, stropila va chizmaga avtomatik qo‘shiladi.",
      ],
      [
        "Stropila, panjara va membrana qanday hisoblanadi?",
        "Kalkulyator 0,6 m qadamli 50×150 mm stropila, panjara va kontrpanjarani metr hamda m³ da, membranani esa 15% ustma-ust tushish bilan 75 m² rulonlarda hisoblaydi.",
      ],
      [
        "«Chizma» bo‘limida nimalar ko‘rsatiladi?",
        "Bu yerda ikkita loyiha chizmasi — ko‘ndalang kesim (burchak α, nishab uzunligi va balandlik H) va ustki reja (devor konturi bilan), hamda har bir nishab uchun list kesish xaritasi chiqadi.",
      ],
      [
        "Smeta va PDF hisobotga nimalar kiradi?",
        "6 qatorli smeta qoplama, plankalar, mixlar, yog‘och, membrana va suv oqimini UZS, USD, RUB yoki EUR da hisoblaydi. Issiqlik izolyatsiyasi, sofitlar, yetkazish va montaj kirmaydi.",
      ],
      [
        "PDF yuklab olish yoki hisobni ulashish mumkinmi?",
        "Ha. «PDF yuklab olish» 3D rasm, o‘lchamlar, to‘liq materiallar ro‘yxati va smeta bilan A4 hujjat yaratadi. «Ulashish» tugmasi esa parametrli havola beradi.",
      ],
      [
        "Kalkulyator loyiha hujjatini almashtiradimi?",
        "Yo‘q. U dastlabki geometriya va materiallarni baholaydi, ammo hududning qor va shamol yuklari hamda konstruksiya mustahkamligini tekshirmaydi.",
      ],
    ],
  },
} as const;

export function RoofCalculatorPage() {
  const { locale } = useI18n();
  const tr = (value: string) =>
    locale === "en"
      ? (ROOF_CALCULATOR_EN[value] ?? value)
      : locale === "uz"
        ? (ROOF_CALCULATOR_UZ[value] ?? value)
        : value;
  const f = (value: number, digits = 2) =>
    new Intl.NumberFormat(locale === "en" ? "en-US" : locale === "uz" ? "uz-UZ" : "ru-RU", {
      maximumFractionDigits: digits,
    }).format(value);
  const [input, setInput] = useState<RoofInput>(() => ({
    ...DEFAULTS,
    currency: defaultCurrencyForLocale(locale),
  }));
  const manualCurrencyRef = useRef(false);
  const [tab, setTab] = useState<Tab>("result");
  const [viewMode, setViewMode] = useState<"3d" | "2d">("3d");
  const [layerMode, setLayerMode] = useState<RoofLayerMode>("roof");
  const [cameraPreset, setCameraPreset] = useState<RoofCameraPreset>("iso");
  const [presetTick, setPresetTick] = useState(0);
  const [flat, setFlat] = useState(false);
  const [rotate, setRotate] = useState(false);
  const [saved, setSaved] = useState<SavedRoof[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const resultRef = useRef<HTMLElement>(null);
  const roof3DRef = useRef<Roof3DSceneHandle>(null);

  const unitM = locale === "ru" ? "м" : "m";
  const unitM2 = locale === "ru" ? "м²" : "m²";
  const unitM3 = locale === "ru" ? "м³" : "m³";
  const unitPcs = locale === "ru" ? "шт." : locale === "uz" ? "dona" : "pcs";
  const unitRolls = locale === "ru" ? "рул." : locale === "uz" ? "rulon" : "rolls";

  const proCopy = {
    ru: {
      presetsLabel: "Быстрые размеры:",
      presets: [
        { label: "4×6 Гараж", length: 6, width: 4 },
        { label: "6×8 Дача", length: 8, width: 6 },
        { label: "8×10 Дом", length: 10, width: 8 },
        { label: "10×12 Коттедж", length: 12, width: 10 },
      ],
      colorLabel: "Цвет покрытия (RAL)",
      layerRoof: "Кровля",
      layerFraming: "Стропила",
      layerXray: "Рентген",
      camIso: "Изо",
      camTop: "Сверху",
      camSide: "Сбоку",
      minPitchOk: `Уклон подходит (мин. ${MATERIALS[input.material].minAngle}°)`,
      minPitchWarn: `Рекомендуемый мин. уклон для материала — от ${MATERIALS[input.material].minAngle}°`,
      extrasTitle: "Стропильная система, пирог и доборы",
      rafters: "Стропила (50×150 мм)",
      battens: "Обрешётка и контробрешётка",
      membrane: "Гидроизоляция (рулон 75 м²)",
      flashings: "Карнизные и ветровые планки",
      gutter: "Водосток (жёлоб + стояки)",
      lumberUnit: "дерева",
      downloadPdf: "Скачать PDF",
      pdfReady: "PDF-отчёт скачан",
      currencyLabel: "Валюта сметы",
      pitchLabel: "Угол / Мин.",
      lumberStat: "Дерево (всего)",
      downpipes: "стояка",
      groupCoverTitle: "1. Кровельное покрытие и крепёж",
      groupTimberTitle: "2. Стропильный каркас и гидрозащита",
      groupGutterTitle: "3. Водосток и раскрой по скатам",
      estCoverGroup: "Кровельное покрытие",
      estLumberGroup: "Дерево и гидроизоляция",
      estTrimGroup: "Доборы, крепёж и водосток",
      estPerM2: "Цена за 1 м² крыши",
      estShareLabel: "Структура бюджета",
      estEmptyHint: "Введите цены за единицу ниже — структура расходов и стоимость за 1 м² рассчитаются автоматически.",
      packsShort: "уп. по 250",
      eavesPlusGable: "карниз + торцы",
      rafterStepHint: "шаг 0,6 м · длина ноги",
      estSummaryPdf: "Детализация сметы",
    },
    uz: {
      presetsLabel: "Tezkor o‘lchamlar:",
      presets: [
        { label: "4×6 Garaj", length: 6, width: 4 },
        { label: "6×8 Dacha", length: 8, width: 6 },
        { label: "8×10 Uy", length: 10, width: 8 },
        { label: "10×12 Kottej", length: 12, width: 10 },
      ],
      colorLabel: "Qoplama rangi (RAL)",
      layerRoof: "Tom",
      layerFraming: "Stropila",
      layerXray: "Rentgen",
      camIso: "Izo",
      camTop: "Yuqoridan",
      camSide: "Yondan",
      minPitchOk: `Nishab mos (min. ${MATERIALS[input.material].minAngle}°)`,
      minPitchWarn: `Tavsiya etilgan minimal nishab: ${MATERIALS[input.material].minAngle}°`,
      extrasTitle: "Stropila tizimi, plyonka va qo‘shimcha elementlar",
      rafters: "Stropila (50×150 mm)",
      battens: "Panjara va kontrpajrara",
      membrane: "Gidroizolyatsiya (75 m² rulon)",
      flashings: "Karniz va shamol plankalari",
      gutter: "Suv oqimi (tarnov + quvurlar)",
      lumberUnit: "yog‘och",
      downloadPdf: "PDF yuklab olish",
      pdfReady: "PDF hisobot yuklab olindi",
      currencyLabel: "Smeta valyutasi",
      pitchLabel: "Burchak / Min.",
      lumberStat: "Jami yog‘och",
      downpipes: "quvur",
      groupCoverTitle: "1. Tom qoplamasi va mahkamlagich",
      groupTimberTitle: "2. Stropila karkasi va gidroizolyatsiya",
      groupGutterTitle: "3. Suv oqimi va nishablar kesishi",
      estCoverGroup: "Tom qoplamasi",
      estLumberGroup: "Yog‘och va membrana",
      estTrimGroup: "Plankalar, mixlar va suv oqimi",
      estPerM2: "1 m² tom narxi",
      estShareLabel: "Byudjet tuzilmasi",
      estEmptyHint: "Birlik narxlarini quyida kiriting — xarajatlar ulushi va 1 m² narxi avtomatik hisoblanadi.",
      packsShort: "quti (250 dona)",
      eavesPlusGable: "karniz + fronton",
      rafterStepHint: "qadam 0,6 m · uzunlik",
      estSummaryPdf: "Smeta tafsiloti",
    },
    en: {
      presetsLabel: "Quick sizes:",
      presets: [
        { label: "4×6 Garage", length: 6, width: 4 },
        { label: "6×8 Cabin", length: 8, width: 6 },
        { label: "8×10 Home", length: 10, width: 8 },
        { label: "10×12 Villa", length: 12, width: 10 },
      ],
      colorLabel: "Roof finish color (RAL)",
      layerRoof: "Roofing",
      layerFraming: "Framing",
      layerXray: "X-Ray",
      camIso: "Iso",
      camTop: "Top",
      camSide: "Side",
      minPitchOk: `Pitch OK (min ${MATERIALS[input.material].minAngle}°)`,
      minPitchWarn: `Recommended minimum pitch for this material is ${MATERIALS[input.material].minAngle}°`,
      extrasTitle: "Framing Lumber, Membrane & Accessories",
      rafters: "Rafters (50×150 mm)",
      battens: "Battens & Counter-battens",
      membrane: "Waterproof membrane (75 m² roll)",
      flashings: "Eave & gable flashings (2 m)",
      gutter: "Gutters & downpipes",
      lumberUnit: "lumber",
      downloadPdf: "Download PDF",
      pdfReady: "PDF report downloaded",
      currencyLabel: "Currency",
      pitchLabel: "Pitch / Min.",
      lumberStat: "Total Lumber",
      downpipes: "downpipes",
      groupCoverTitle: "1. Roofing Cover & Fasteners",
      groupTimberTitle: "2. Framing Lumber & Waterproofing",
      groupGutterTitle: "3. Gutters & Slope Sheet Layout",
      estCoverGroup: "Roofing cover",
      estLumberGroup: "Lumber & membrane",
      estTrimGroup: "Trims, screws & gutters",
      estPerM2: "Cost per 1 m²",
      estShareLabel: "Budget breakdown",
      estEmptyHint: "Enter unit supplier prices below to see cost shares and cost per 1 m² automatically.",
      packsShort: "packs of 250",
      eavesPlusGable: "eave + gable",
      rafterStepHint: "0.6 m spacing · length",
      estSummaryPdf: "Budget summary",
    },
  }[locale];

  const handleCopySummary = () => {
    if (!result) return;
    const text = [
      `📐 ${tr("Калькулятор кровли")} · Toolboxi.uz`,
      `----------------------------------------`,
      `${tr("Тип крыши")}: ${tr(ROOF_NAMES[input.type])}`,
      `${tr("Размеры здания")}: ${f(input.length)} × ${f(input.width)} ${locale === "ru" ? "м" : "m"}`,
      `${tr("Площадь крыши")}: ${f(result.g.area)} ${locale === "ru" ? "м²" : "m²"}`,
      `${tr("Кровельные листы")}: ${result.m.sheets} ${locale === "ru" ? "шт." : locale === "uz" ? "dona" : "pcs"} (${tr(MATERIALS[input.material].name)})`,
      `${tr("Коньковые планки")}: ${result.m.ridgePieces} ${locale === "ru" ? "шт." : locale === "uz" ? "dona" : "pcs"}`,
      `${tr("Саморезы")}: ${result.m.screws} ${locale === "ru" ? "шт." : locale === "uz" ? "dona" : "pcs"}`,
    ].join("\n");
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success(tr("Сводка расчёта скопирована"));
  };
  useEffect(() => {
    setSaved(readProjects());
    const params = new URLSearchParams(location.search);
    const restored = deserialize(params);
    if (restored) {
      const hasExplicitCurrency = params.has("currency");
      if (hasExplicitCurrency) manualCurrencyRef.current = true;
      setInput({
        ...restored,
        currency: hasExplicitCurrency ? restored.currency : defaultCurrencyForLocale(locale),
      });
    } else if (params.has("type"))
      toast.error(tr("В ссылке некорректные параметры. Загружен пример."));
  }, []);
  useEffect(() => {
    if (!manualCurrencyRef.current) {
      const nextCurrency = defaultCurrencyForLocale(locale);
      setInput((prev) =>
        prev.currency === nextCurrency ? prev : { ...prev, currency: nextCurrency },
      );
    }
  }, [locale]);
  const resetToDefaults = () => {
    manualCurrencyRef.current = false;
    setInput({ ...DEFAULTS, currency: defaultCurrencyForLocale(locale) });
  };
  const errors = validate(input),
    valid = Object.keys(errors).length === 0;
  const result = useMemo(() => {
    if (Object.keys(validate(input)).some((k) => !k.endsWith("Price"))) return null;
    const g = calculateGeometry(input),
      m = calculateMaterials(input, g);
    return { g, m, rows: estimate(input, m) };
  }, [input]);
  const patch = (p: Partial<RoofInput>) => setInput((i) => ({ ...i, ...p }));
  const update = (k: keyof RoofInput, value: number) => patch({ [k]: value });
  const sliderConfig = (key: keyof RoofInput) => {
    const fixed: Partial<Record<keyof RoofInput, { min: number; max: number; step: number }>> = {
      length: { min: 0.5, max: 100, step: 0.5 },
      width: { min: 0.5, max: 100, step: 0.5 },
      angle: { min: 5, max: 75, step: 1 },
      eaves: { min: 0, max: 2, step: 0.05 },
      gable: { min: 0, max: 2, step: 0.05 },
      lowerAngle: { min: 30, max: 80, step: 1 },
      sheetWidth: { min: 0.3, max: 2, step: 0.01 },
      sheetLength: { min: 0.5, max: 12, step: 0.1 },
      overlap: { min: 0, max: 0.5, step: 0.01 },
      waste: { min: 0, max: 40, step: 1 },
      screws: { min: 1, max: 20, step: 1 },
    };
    if (key === "height") {
      const run = input.type === "shed" ? input.width : input.width / 2;
      return {
        min: 0.1,
        max: Math.max(0.1, Math.min(30, run * Math.tan((75 * Math.PI) / 180))),
        step: 0.1,
      };
    }
    if (key === "breakRun") {
      return { min: 0.1, max: Math.max(0.1, input.width / 2 - 0.1), step: 0.05 };
    }
    return fixed[key];
  };
  function field(
    key: keyof RoofInput,
    label: string,
    unit = locale === "ru" ? "м" : "m",
    hint?: string,
  ) {
    const slider = sliderConfig(key);
    const numericValue = Number.isFinite(input[key]) ? Number(input[key]) : (slider?.min ?? 0);
    return (
      <label className="rc-field" key={key}>
        <span>{label}</span>
        <div>
          <input
            type="number"
            inputMode="decimal"
            step="any"
            value={Number.isFinite(input[key]) ? String(input[key]) : ""}
            onChange={(e) => update(key, e.target.value === "" ? NaN : Number(e.target.value))}
            aria-invalid={!!errors[key]}
            aria-describedby={errors[key] ? `roof-error-${key}` : undefined}
          />
          <span>{unit}</span>
        </div>
        {slider && (
          <div className="rc-slider-row">
            <input
              className="rc-field-slider"
              type="range"
              min={slider.min}
              max={slider.max}
              step={slider.step}
              value={Math.min(slider.max, Math.max(slider.min, numericValue))}
              onChange={(e) => update(key, Number(e.target.value))}
              aria-label={`${label}: ${numericValue} ${unit}`}
            />
            <small aria-hidden="true">
              {f(slider.min)}–{f(slider.max)}
            </small>
          </div>
        )}
        {errors[key] ? (
          <small className="rc-error" id={`roof-error-${key}`}>
            {translateValidationError(errors[key], locale)}
          </small>
        ) : hint ? (
          <small>{hint}</small>
        ) : null}
      </label>
    );
  }
  function changeType(type: RoofType) {
    patch({
      type,
      mode: type === "mansard" ? "angle" : input.mode,
      breakRun: Math.min(input.breakRun, input.width / 2 - 0.1),
    });
  }
  function save(favorite = false) {
    if (!result || !valid) return;
    const project: SavedRoof = {
      id: crypto.randomUUID(),
      at: Date.now(),
      input: { ...input },
      area: result.g.area,
      favorite,
    };
    const next = [project, ...saved].slice(0, 30);
    try {
      writeProjects(next);
      setSaved(next);
      recordHistory({
        toolId: "roof-calculator",
        title: `${tr(ROOF_NAMES[input.type])} · ${f(result.g.area)} ${locale === "ru" ? "м²" : "m²"}`,
        params: serialize(input),
      });
      toast.success(
        tr(favorite ? "Расчёт добавлен в избранное" : "Расчёт сохранён на этом устройстве"),
      );
    } catch {
      toast.error(tr("Браузер не разрешил сохранить данные. Можно скопировать ссылку."));
    }
  }
  async function share() {
    if (!valid) return;
    const status = await shareUrl(
      buildShareUrl(localizedToolPath("roof-calculator", locale), new URLSearchParams(serialize(input))),
      tr("Расчёт крыши · Toolboxi"),
    );
    if (status === "copied") toast.success(tr("Ссылка на этот расчёт скопирована"));
    if (status === "failed") toast.error(tr("Не удалось поделиться ссылкой"));
  }
  function changeSaved(next: SavedRoof[]) {
    try {
      writeProjects(next);
      setSaved(next);
    } catch {
      toast.error(tr("Не удалось изменить сохранённые расчёты"));
    }
  }
  async function handleDownloadPdf() {
    if (!result || !valid) return;
    try {
      const { jsPDF } = await import("jspdf");
      await import("svg2pdf.js");

      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const pageW = 210;
      const pageH = 297;
      const margin = 15;
      const contentW = pageW - margin * 2;
      const parser = new DOMParser();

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
        const dpiScale = 7;
        const fontPx = sizePt * 0.352778 * dpiScale;
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const fontSpec = `${bold ? "700 " : "400 "}${fontPx}px Arial, Helvetica, sans-serif`;
        ctx.font = fontSpec;
        const maxPx = Math.max(10, Math.ceil(maxWidthMm * dpiScale));
        const drawW = Math.min(maxPx, Math.ceil(ctx.measureText(text).width) + 10);
        const lineH = Math.ceil(fontPx * 1.45);
        canvas.width = Math.max(2, drawW);
        canvas.height = Math.max(2, lineH);
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.font = fontSpec;
        ctx.fillStyle = color;
        ctx.textBaseline = "middle";
        ctx.fillText(text, 0, lineH / 2, maxPx);

        const wMm = canvas.width / dpiScale;
        const hMm = canvas.height / dpiScale;
        const drawX = align === "right" ? xMm - wMm : xMm;
        pdf.addImage(canvas.toDataURL("image/png"), "PNG", drawX, yMm, wMm, hMm);
      };

      // Vector dark-text brand logo
      try {
        const res = await fetch("/toolboxi_uz_logo.svg");
        if (res.ok) {
          let logoText = await res.text();
          logoText = logoText
            .replace(/<\?xml[\s\S]*?\?>/gi, "")
            .replace(/<!DOCTYPE[\s\S]*?>/gi, "")
            .replace(/<metadata[\s\S]*?<\/metadata>/gi, "")
            .replace(/class="fil0"/g, 'fill="#0369F7"')
            .replace(/class="fil1"/g, 'fill="#0f172a"')
            .replace(/class="fil2"/g, 'fill="#0369F7"')
            .replace(/class="fil3"/g, 'fill="#FEFEFE"')
            .replace(/class="fil4"/g, 'fill="#11BFFD"');
          const doc = parser.parseFromString(logoText, "image/svg+xml");
          const el = doc.documentElement as unknown as SVGSVGElement;
          if (el && el.tagName.toLowerCase() === "svg") {
            await pdf.svg(el, { x: margin, y: 12, width: 38, height: 8.7 });
          }
        }
      } catch {
        drawTextLine("Toolboxi.uz", margin, 13, { sizePt: 15, bold: true, color: "#0369F7" });
      }

      drawTextLine("toolboxi.uz/tools/roof-calculator", pageW - margin, 14.2, {
        sizePt: 9,
        color: "#64748b",
        align: "right",
        maxWidthMm: 90,
      });
      pdf.setDrawColor(226, 232, 240);
      pdf.setLineWidth(0.35);
      pdf.line(margin, 24, pageW - margin, 24);

      drawTextLine(tr("Калькулятор кровли"), margin, 28, { sizePt: 16, bold: true, color: "#0f172a" });
      drawTextLine(
        `${tr(ROOF_NAMES[input.type])} · ${f(input.length)} × ${f(input.width)} ${unitM} · ${tr(MATERIALS[input.material].name)}`,
        margin,
        35.5,
        { sizePt: 10, color: "#475569" },
      );

      // 3D Capture Card + Key Specs Card
      const previewImg = roof3DRef.current?.captureImage();
      const topBoxY = 44;
      const topBoxH = 62;
      pdf.setDrawColor(203, 213, 225);
      pdf.setFillColor(248, 250, 252);
      pdf.setLineWidth(0.35);
      pdf.roundedRect(margin, topBoxY, 92, topBoxH, 2.5, 2.5, "FD");
      if (previewImg) {
        pdf.addImage(previewImg, "PNG", margin + 2, topBoxY + 2, 88, topBoxH - 4);
      }

      const specX = margin + 98;
      const specW = contentW - 98;
      pdf.setFillColor(255, 255, 255);
      pdf.roundedRect(specX, topBoxY, specW, topBoxH, 2.5, 2.5, "FD");
      const specRows: [string, string][] = [
        [tr("Площадь крыши"), `${f(result.g.area)} ${unitM2}`],
        [tr("Проекция со свесами"), `${f(result.g.projection)} ${unitM2}`],
        [tr("Длина ската"), `${f(result.g.slope)} ${unitM}`],
        [tr("Угол наклона"), `${f(result.g.angle, 1)}°`],
        [tr("Высота над стенами · H"), `${f(result.g.height)} ${unitM}`],
        [tr("Длина конька"), `${f(result.g.ridge)} ${unitM}`],
      ];
      specRows.forEach(([k, v], idx) => {
        const y = topBoxY + 5.5 + idx * 9.2;
        drawTextLine(k, specX + 4, y, { sizePt: 9, color: "#475569", maxWidthMm: 48 });
        drawTextLine(v, specX + specW - 4, y, {
          sizePt: 9.5,
          bold: true,
          color: "#0f172a",
          align: "right",
          maxWidthMm: 30,
        });
      });

      // Full BOM Section
      let curY = topBoxY + topBoxH + 10;
      drawTextLine(proCopy.extrasTitle, margin, curY, { sizePt: 12, bold: true, color: "#0f172a" });
      curY += 8;

      const cur = CURRENCIES[input.currency];
      const totalEstimate = result.rows.reduce((s, r) => s + r.total, 0);
      const bomRows: [string, string][] = [
        [tr(MATERIALS[input.material].name), `${result.m.sheets} ${unitPcs} (${result.m.baseSheets} + ${result.m.reserve})`],
        [tr("Конёк и рёбра"), `${result.m.ridgePieces + result.m.hipPieces} ${unitPcs}`],
        [proCopy.flashings, `${result.m.extras.eavesFlashingPieces + result.m.extras.gableFlashingPieces} ${unitPcs}`],
        [tr("Саморезы"), `${result.m.screws} ${unitPcs}`],
        [proCopy.rafters, `${result.m.extras.rafterCount} ${unitPcs} · ${f(result.m.extras.rafterTotalM, 1)} ${unitM} (${f(result.m.extras.rafterVolumeM3)} ${unitM3})`],
        [proCopy.battens, `${f(result.m.extras.battenTotalM, 1)} + ${f(result.m.extras.counterBattenM, 1)} ${unitM} (${f(result.m.extras.lumberTotalM3)} ${unitM3})`],
        [proCopy.membrane, `${result.m.extras.membraneRolls} ${unitRolls}`],
        [proCopy.gutter, `${result.m.extras.gutterMeters} ${unitM} · ${result.m.extras.downpipesCount} ${proCopy.downpipes}`],
      ];

      bomRows.forEach(([label, val], idx) => {
        if (idx % 2 === 0) {
          pdf.setFillColor(248, 250, 252);
          pdf.rect(margin, curY - 1, contentW, 8.2, "F");
        }
        drawTextLine(label, margin + 3, curY + 0.6, {
          sizePt: 9,
          color: "#1e293b",
          bgColor: idx % 2 === 0 ? "#f8fafc" : "#ffffff",
          maxWidthMm: 98,
        });
        drawTextLine(val, pageW - margin - 3, curY + 0.6, {
          sizePt: 9,
          bold: true,
          color: "#0f172a",
          bgColor: idx % 2 === 0 ? "#f8fafc" : "#ffffff",
          align: "right",
          maxWidthMm: 75,
        });
        curY += 8.6;
      });

      if (totalEstimate > 0) {
        const pricedRows = result.rows.filter((r) => r.total > 0);
        curY += 4;
        drawTextLine(proCopy.estSummaryPdf, margin, curY, { sizePt: 11, bold: true, color: "#0f172a" });
        curY += 6.5;
        pricedRows.forEach((r, idx) => {
          if (idx % 2 === 0) {
            pdf.setFillColor(248, 250, 252);
            pdf.rect(margin, curY - 1, contentW, 7.2, "F");
          }
          drawTextLine(`${tr(r.name)} (${r.quantity} ${tr(r.unit)})`, margin + 3, curY + 0.3, {
            sizePt: 8.5,
            color: "#334155",
            bgColor: idx % 2 === 0 ? "#f8fafc" : "#ffffff",
            maxWidthMm: 120,
          });
          drawTextLine(`${f(r.total, 0)} ${cur.symbol}`, pageW - margin - 3, curY + 0.3, {
            sizePt: 8.8,
            bold: true,
            color: "#0f172a",
            bgColor: idx % 2 === 0 ? "#f8fafc" : "#ffffff",
            align: "right",
            maxWidthMm: 52,
          });
          curY += 7.5;
        });

        curY += 2.5;
        pdf.setFillColor(236, 253, 245);
        pdf.setDrawColor(167, 243, 208);
        pdf.roundedRect(margin, curY, contentW, 13.5, 2, 2, "FD");
        drawTextLine(
          `${tr("Итого по введённым ценам")} (${proCopy.estPerM2}: ${f(totalEstimate / Math.max(0.1, result.g.area), 0)} ${cur.symbol})`,
          margin + 4,
          curY + 4,
          {
            sizePt: 9.2,
            bold: true,
            color: "#065f46",
            bgColor: "#ecfdf5",
            maxWidthMm: 122,
          },
        );
        drawTextLine(`${f(totalEstimate, 0)} ${cur.symbol}`, pageW - margin - 4, curY + 3.8, {
          sizePt: 11.2,
          bold: true,
          color: "#047857",
          bgColor: "#ecfdf5",
          align: "right",
        });
      }

      // Footer
      pdf.setDrawColor(226, 232, 240);
      pdf.line(margin, pageH - 16, pageW - margin, pageH - 16);
      drawTextLine(
        `Toolboxi.uz • ${tr(ROOF_NAMES[input.type])} • ${new Date().toLocaleDateString()}`,
        margin,
        pageH - 12.5,
        { sizePt: 8.5, color: "#64748b" },
      );

      pdf.save(`toolboxi-roof-${input.type}-${Math.round(result.g.area)}m2.pdf`);
      toast.success(proCopy.pdfReady);
    } catch {
      toast.error("PDF export failed");
    }
  }

  function download() {
    if (!result || !valid) return;
    const cur = CURRENCIES[input.currency];
    const rows = [
      [`${tr("Смета")} · Toolboxi.uz`],
      [tr(ROOF_NAMES[input.type]), `${f(input.length)} × ${f(input.width)} ${unitM}`],
      [tr("Площадь крыши"), f(result.g.area), unitM2],
      [
        tr("Материал"),
        tr("Количество"),
        tr("Ед."),
        `${tr("Цена за единицу")} (${cur.label})`,
        `${tr("Стоимость")} (${cur.label})`,
      ],
      ...result.rows.map((r) => [tr(r.name), r.quantity, tr(r.unit), r.price, r.total]),
      [tr("Итого"), result.rows.reduce((s, r) => s + r.total, 0), cur.label],
    ];
    const csv =
      "\uFEFF" +
      rows
        .map((row) => row.map((v) => '"' + String(v).replaceAll('"', '""') + '"').join(";"))
        .join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download =
      locale === "ru"
        ? "Toolboxi-smeta-kryshi.csv"
        : locale === "uz"
          ? "Toolboxi-tom-smetasi.csv"
          : "Toolboxi-roof-estimate.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: ROOF_GUIDE_COPY[locale].faqs.map(([q, a]) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
  const appSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: tr("Калькулятор кровли"),
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    url: `https://toolboxi.uz${localizedToolPath("roof-calculator", locale)}`,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };
  return (
    <div className="w-full max-w-[1380px] mx-auto px-3 sm:px-4 md:px-6 py-4 sm:py-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }}
      />
      <RoofHeroBanner
        isSaved={Boolean(result && saved.some((p) => p.area === result.g.area && p.input.type === input.type))}
        onToggleSaved={() => save(true)}
        onShare={share}
        onReset={resetToDefaults}
      />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left column: Parameters Form */}
        <div className="lg:col-span-6 xl:col-span-6 flex flex-col gap-5">
          <section className="rc-form rc-card" aria-label={tr("Параметры крыши")}>
            <Step n="01" title={tr("Выберите крышу")}>
              <div className="rc-roof-types">
                {(Object.keys(ROOF_NAMES) as RoofType[]).map((type) => (
                  <button
                    key={type}
                    className={input.type === type ? "selected" : ""}
                    aria-pressed={input.type === type}
                    onClick={() => changeType(type)}
                  >
                    <RoofIcon type={type} />
                    <span>{tr(ROOF_NAMES[type])}</span>
                    {input.type === type && <Check className="rc-selected-check" />}
                  </button>
                ))}
              </div>
            </Step>
            <Step n="02" title={tr("Размеры здания")}>
              <div className="flex flex-wrap items-center gap-1.5 mb-3">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mr-1">
                  {proCopy.presetsLabel}
                </span>
                {proCopy.presets.map((p) => {
                  const active = input.length === p.length && input.width === p.width;
                  return (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => patch({ length: p.length, width: p.width })}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition cursor-pointer ${
                        active
                          ? "bg-blue-600 text-white"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700"
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>
              <div className="rc-fields">
                {field("length", tr("Длина здания · A"))}
                {field("width", tr("Ширина здания · B"))}
              </div>
              <p className="rc-help">{tr("Размеры по наружным стенам, без свесов.")}</p>
            </Step>
            <Step n="03" title={tr("Геометрия крыши")}>
              <div className="rc-mode" aria-label={tr("Способ расчёта")}>
                {input.type !== "mansard" ? (
                  <>
                    <button
                      aria-pressed={input.mode === "angle"}
                      className={input.mode === "angle" ? "selected" : ""}
                      onClick={() => patch({ mode: "angle", angle: result?.g.angle ?? 30 })}
                    >
                      {tr("По углу наклона")}
                    </button>
                    <button
                      aria-pressed={input.mode === "height"}
                      className={input.mode === "height" ? "selected" : ""}
                      onClick={() => patch({ mode: "height", height: result?.g.height ?? 2 })}
                    >
                      {tr("По высоте")}
                    </button>
                  </>
                ) : (
                  <span>{tr("Симметричная ломаная крыша")}</span>
                )}
              </div>
              <div className="rc-fields">
                {input.mode === "angle" || input.type === "mansard"
                  ? field(
                      "angle",
                      tr(input.type === "mansard" ? "Верхний угол" : "Угол наклона"),
                      "°",
                    )
                  : field("height", tr("Высота над стенами · H"))}
                <div className="rc-derived">
                  <span>
                    {tr(input.mode === "angle" ? "Высота над стенами · H" : "Угол наклона")}
                  </span>
                  <b>
                    {result
                      ? `${f(input.mode === "angle" ? result.g.height : result.g.angle)} ${input.mode === "angle" ? unitM : "°"}`
                      : "—"}
                  </b>
                  <small>{tr("Рассчитывается автоматически")}</small>
                </div>
              </div>
              {input.type === "mansard" && (
                <div className="rc-fields rc-extra-row">
                  {field("lowerAngle", tr("Нижний угол"), "°")}
                  {field(
                    "breakRun",
                    tr("До излома по горизонтали"),
                    unitM,
                    tr("От наружной стены внутрь здания"),
                  )}
                </div>
              )}
              <div className="rc-fields rc-extra-row">
                {field("eaves", tr(input.type === "hip" ? "Свес по периметру" : "Карнизный свес"))}
                {input.type !== "hip" ? (
                  field("gable", tr("Фронтонный свес"))
                ) : (
                  <div className="rc-inline-note">
                    <Info />
                    {tr("У всех скатов одинаковый угол и общий уровень карниза.")}
                  </div>
                )}
              </div>
              <p className="rc-help">
                <Info />
                {tr("Свесы измеряются по горизонтали. H — от верха стен.")}
              </p>
            </Step>
            <Step n="04" title={tr("Кровельный материал")}>
              <label className="rc-material-label">
                {tr("Материал")}
                <select
                  value={input.material}
                  onChange={(e) => {
                    const material = e.target.value as RoofMaterialId;
                    const m = MATERIALS[material];
                    patch({
                      material,
                      sheetWidth: m.sheetWidth,
                      sheetLength: m.sheetLength,
                      overlap: m.overlap,
                      screws: m.screws,
                    });
                  }}
                >
                  {Object.entries(MATERIALS).map(([id, m]) => (
                    <option key={id} value={id}>
                      {tr(m.name)}
                    </option>
                  ))}
                </select>
              </label>

              {/* RAL Color Swatches */}
              <div className="mt-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Palette className="w-3.5 h-3.5" />
                    {proCopy.colorLabel}
                  </span>
                  <span className="font-mono text-[11px]">
                    {ROOF_COLORS.find((c) => c.hex === input.roofColor)?.ral ?? "RAL"}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {ROOF_COLORS.map((c) => {
                    const active = input.roofColor === c.hex;
                    return (
                      <button
                        key={c.hex}
                        type="button"
                        onClick={() => patch({ roofColor: c.hex })}
                        title={`${c.label[locale]} (${c.ral})`}
                        aria-label={`${c.label[locale]} (${c.ral})`}
                        className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer flex items-center justify-center ${
                          active
                            ? "border-blue-600 scale-110 shadow-sm"
                            : "border-white dark:border-slate-800 shadow-xs hover:scale-105"
                        }`}
                        style={{ backgroundColor: c.hex }}
                      >
                        {active && <Check className="w-3.5 h-3.5 text-white drop-shadow" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {result && result.g.angle < MATERIALS[input.material].minAngle && (
                <div className="mt-3 rounded-xl border border-amber-300/80 bg-amber-50 dark:bg-amber-950/40 dark:border-amber-800/60 px-3 py-2 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{proCopy.minPitchWarn}</span>
                </div>
              )}

              <div className="rc-fields rc-extra-row">
                {field("sheetWidth", tr("Рабочая ширина листа"), unitM)}
                {field("sheetLength", tr("Длина листа"), unitM)}
              </div>
              <details className="rc-advanced">
                <summary>
                  {tr("Нахлёст и запас")}
                  <ChevronDown />
                </summary>
                <div className="rc-fields">
                  {field("overlap", tr("Продольный нахлёст"), unitM)}
                  {field("waste", tr("Дополнительный запас"), "%")}
                  {field("screws", tr("Саморезов на м²"), unitPcs)}
                </div>
                <p className="rc-help">
                  {tr("Параметры материала — пример. Уточните их у поставщика.")}
                </p>
              </details>
            </Step>
            <div className="rc-form-footer">
              <Button
                variant="outline"
                aria-label={tr("Сбросить параметры")}
                onClick={resetToDefaults}
              >
                <RotateCcw />
              </Button>
              <Button
                disabled={!valid}
                onClick={() => {
                  setTab("result");
                  resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
              >
                <Calculator />
                {tr("Показать расчёт")}
                <ArrowDown />
              </Button>
            </div>
            <p className="rc-live">
              <span />
              {tr("Результат обновляется при изменении параметров")}
            </p>
          </section>
        </div>

        {/* Right column: Results & Visualizer (matching loan-calculator layout) */}
        <div className="lg:col-span-6 xl:col-span-6 flex flex-col gap-5">
          {result && (
            <RoofMetricsCards
              geometry={result.g}
              materials={result.m}
              input={input}
              totalCost={result.rows.reduce((s, r) => s + r.total, 0)}
              onCopyAll={handleCopySummary}
              copied={copied}
            />
          )}

          <section
            className="rc-result rc-card"
            ref={resultRef}
            aria-label={tr("Результаты расчёта")}
          >
            <div className="rc-result-top">
              <div className="rc-tabs" role="tablist" aria-label={tr("Результаты")}>
                {(
                  [
                    ["result", tr("Результат")],
                    ["drawing", tr("Чертёж")],
                    ["materials", tr("Материалы")],
                    ["estimate", tr("Смета")],
                  ] as [Tab, string][]
                ).map(([id, label]) => (
                  <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}>
                    {label}
                  </button>
                ))}
              </div>
              <span className="rc-local">
                <LockKeyhole />
                {tr("Локально")}
              </span>
            </div>
            {!result ? (
              <div className="rc-invalid" role="status">
                <Info />
                <h2>{tr("Проверьте параметры")}</h2>
                <p>{tr("Исправьте отмеченные поля — и здесь появится расчёт.")}</p>
              </div>
            ) : (
              <>
                <div
                  role="tabpanel"
                  aria-label={
                    {
                      result: tr("Результат"),
                      drawing: tr("Чертёж"),
                      materials: tr("Материалы"),
                      estimate: tr("Смета"),
                    }[tab]
                  }
                >
                  {(tab === "result" || tab === "drawing") && (
                    <>
                      <div className="rc-preview-toolbar flex-wrap gap-2">
                        <span>
                          <span
                            className="rc-status-dot"
                            style={{ backgroundColor: input.roofColor }}
                          />
                          {tr(ROOF_NAMES[input.type])} {tr("крыша")} · {f(result.g.angle, 1)}°
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {viewMode === "3d" && tab !== "drawing" && (
                            <>
                              {(
                                [
                                  ["roof", proCopy.layerRoof],
                                  ["framing", proCopy.layerFraming],
                                  ["xray", proCopy.layerXray],
                                ] as [RoofLayerMode, string][]
                              ).map(([lm, lbl]) => (
                                <button
                                  key={lm}
                                  type="button"
                                  className={layerMode === lm ? "selected" : ""}
                                  onClick={() => setLayerMode(lm)}
                                >
                                  {lbl}
                                </button>
                              ))}
                              <span className="h-4 w-px bg-slate-200 dark:bg-slate-700 mx-0.5" />
                              {(
                                [
                                  ["iso", proCopy.camIso],
                                  ["top", proCopy.camTop],
                                  ["side", proCopy.camSide],
                                ] as [RoofCameraPreset, string][]
                              ).map(([cp, lbl]) => (
                                <button
                                  key={cp}
                                  type="button"
                                  className={cameraPreset === cp ? "selected" : ""}
                                  onClick={() => {
                                    setCameraPreset(cp);
                                    setPresetTick((v) => v + 1);
                                  }}
                                  title={lbl}
                                >
                                  {lbl}
                                </button>
                              ))}
                              <span className="h-4 w-px bg-slate-200 dark:bg-slate-700 mx-0.5" />
                            </>
                          )}
                          {(viewMode === "2d" || tab === "drawing") && (
                            <button
                              title={tr("Повернуть схему")}
                              aria-label={tr("Повернуть схему")}
                              onClick={() => setRotate(!rotate)}
                            >
                              <RotateCcw size={15} />
                            </button>
                          )}
                          <button
                            className={viewMode === "3d" && tab !== "drawing" ? "selected" : ""}
                            onClick={() => {
                              setViewMode("3d");
                              setFlat(false);
                              setTab("result");
                            }}
                          >
                            3D
                          </button>
                          <button
                            className={viewMode === "2d" || tab === "drawing" ? "selected" : ""}
                            onClick={() => {
                              setViewMode("2d");
                              setFlat(true);
                            }}
                          >
                            2D
                          </button>
                        </div>
                      </div>
                      <div className="rc-visual">
                        {viewMode === "3d" && tab !== "drawing" ? (
                          <Roof3DScene
                            ref={roof3DRef}
                            input={input}
                            geometry={result.g}
                            locale={locale}
                            layerMode={layerMode}
                            cameraPreset={cameraPreset}
                            presetTick={presetTick}
                          />
                        ) : (
                          <RoofView
                            input={input}
                            geometry={result.g}
                            locale={locale}
                            flat={flat || tab === "drawing"}
                            rotate={rotate}
                          />
                        )}
                      </div>
                      <div className="rc-metrics !grid-cols-2 sm:!grid-cols-4">
                        <Metric
                          label={tr(
                            input.type === "mansard" ? "Длина двух частей ската" : "Длина ската",
                          )}
                          value={`${f(result.g.slope)} ${unitM}`}
                        />
                        <Metric
                          label={tr("Проекция со свесами")}
                          value={`${f(result.g.projection)} ${unitM2}`}
                        />
                        <Metric label={tr("Длина конька")} value={`${f(result.g.ridge)} ${unitM}`} />
                        <Metric
                          label={proCopy.pitchLabel}
                          value={`${f(result.g.angle, 0)}° / ${MATERIALS[input.material].minAngle}°`}
                        />
                      </div>
                      {tab === "drawing" && (
                        <div className="space-y-4 mt-3">
                          <RoofCutLayout
                            input={input}
                            geometry={result.g}
                            materials={result.m}
                            locale={locale}
                          />
                          <div className="rc-panel-list">
                            {result.g.panels.map((p) => (
                              <div key={p.name}>
                                <span>{tr(p.name)}</span>
                                <b>
                                  {f(polygonArea(p.points))} {unitM2}
                                </b>
                              </div>
                            ))}
                            <p>
                              {tr(
                                "Контур строится по введённым размерам. Это геометрическая схема, не расчёт несущей способности.",
                              )}
                            </p>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                  {(tab === "result" || tab === "materials") && (
                    <div className="rc-material-results space-y-4">
                      <div className="rc-section-title">
                        <h2>{tr("Что понадобится")}</h2>
                        <span>
                          {tr("С запасом")} {input.waste}%
                        </span>
                      </div>

                      {/* Group 1: Roofing Cover, Trims & Fasteners */}
                      <div className="space-y-2.5">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          {proCopy.groupCoverTitle}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-3 flex items-start justify-between gap-2">
                            <div className="space-y-0.5">
                              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                                <Layers className="w-3.5 h-3.5 text-blue-600" />
                                {tr(MATERIALS[input.material].name)}
                              </div>
                              <div className="text-xl font-bold text-slate-900 dark:text-slate-100">
                                {result.m.sheets} {unitPcs}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                {result.m.baseSheets} + {result.m.reserve} {tr("в запас")} · {f(result.m.materialArea)} {unitM2}
                              </div>
                            </div>
                          </div>

                          <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-3 flex items-start justify-between gap-2">
                            <div className="space-y-0.5">
                              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                                <Ruler className="w-3.5 h-3.5 text-blue-600" />
                                {tr("Конёк и рёбра")}
                              </div>
                              <div className="text-xl font-bold text-slate-900 dark:text-slate-100">
                                {result.m.ridgePieces + result.m.hipPieces} {unitPcs}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                {tr("Планки 2 м, нахлёст 0,1 м")}
                              </div>
                            </div>
                          </div>

                          <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-3">
                            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                              {proCopy.flashings}
                            </div>
                            <div className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                              {result.m.extras.eavesFlashingPieces + result.m.extras.gableFlashingPieces} {unitPcs}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">
                              {proCopy.eavesPlusGable}: {result.m.extras.eavesFlashingPieces} + {result.m.extras.gableFlashingPieces}
                            </div>
                          </div>

                          <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-3">
                            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                              <Box className="w-3.5 h-3.5 text-blue-600" />
                              {tr("Саморезы")}
                            </div>
                            <div className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                              {result.m.screws} {unitPcs}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">
                              {input.screws} {unitPcs}/{unitM2} · ~{Math.max(1, Math.ceil(result.m.screws / 250))} {proCopy.packsShort}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Group 2: Framing Lumber & Waterproofing Membrane */}
                      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-100">
                          <span className="inline-flex items-center gap-1.5">
                            <Eye className="w-3.5 h-3.5 text-blue-600" />
                            {proCopy.groupTimberTitle}
                          </span>
                          <span className="inline-flex items-center rounded-md bg-amber-500/15 text-amber-800 dark:text-amber-300 px-2 py-0.5 text-[11px] font-mono">
                            {f(result.m.extras.lumberTotalM3)} {unitM3} {proCopy.lumberUnit}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 px-3 py-2 flex items-center justify-between gap-2">
                            <div>
                              <span className="text-slate-700 dark:text-slate-200 font-medium block">{proCopy.rafters}</span>
                              <span className="text-[11px] text-slate-500">
                                {proCopy.rafterStepHint} {f(result.m.extras.singleRafterLength)} {unitM}
                              </span>
                            </div>
                            <b className="text-slate-900 dark:text-slate-100 whitespace-nowrap text-right">
                              {result.m.extras.rafterCount} {unitPcs} · {f(result.m.extras.rafterVolumeM3)} {unitM3}
                            </b>
                          </div>
                          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 px-3 py-2 flex items-center justify-between gap-2">
                            <div>
                              <span className="text-slate-700 dark:text-slate-200 font-medium block">{proCopy.battens}</span>
                              <span className="text-[11px] text-slate-500">
                                {f(result.m.extras.battenVolumeM3)} {unitM3}
                              </span>
                            </div>
                            <b className="text-slate-900 dark:text-slate-100 whitespace-nowrap text-right">
                              {f(result.m.extras.battenTotalM, 0)} + {f(result.m.extras.counterBattenM, 0)} {unitM}
                            </b>
                          </div>
                          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 px-3 py-2 flex items-center justify-between gap-2">
                            <span className="text-slate-700 dark:text-slate-200 font-medium inline-flex items-center gap-1.5">
                              <Droplets className="w-3.5 h-3.5 text-sky-500" />
                              {proCopy.membrane}
                            </span>
                            <b className="text-slate-900 dark:text-slate-100 whitespace-nowrap">
                              {result.m.extras.membraneRolls} {unitRolls}
                            </b>
                          </div>
                          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 px-3 py-2 flex items-center justify-between gap-2">
                            <span className="text-slate-700 dark:text-slate-200 font-medium">{proCopy.gutter}</span>
                            <b className="text-slate-900 dark:text-slate-100 whitespace-nowrap">
                              {result.m.extras.gutterMeters} {unitM} · {result.m.extras.downpipesCount} {proCopy.downpipes}
                            </b>
                          </div>
                        </div>
                      </div>

                      {tab === "materials" && (
                        <div className="space-y-2.5">
                          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            {proCopy.groupGutterTitle}
                          </div>
                          <div className="rc-panel-list">
                            {result.m.layout.map((p) => (
                              <div key={p.name}>
                                <span>
                                  {tr(p.name)} · {p.columns} {tr("полос")}
                                </span>
                                <b>
                                  {p.sheets} {tr("листов")}
                                </b>
                              </div>
                            ))}
                          </div>
                          <p className="rc-help">
                            {tr(
                              "Каждая полоса покрывается целыми листами по её максимальной длине. Обрезки между скатами не используются повторно. Для вальм итог консервативный, без оптимизации раскроя.",
                            )}
                          </p>
                          <p className="rc-help">
                            {tr("Площадь покрытия с запасом:")} {f(result.m.materialArea)} {unitM2}.{" "}
                            {tr("Условная площадь заказанных листов по рабочей ширине:")}{" "}
                            {f(result.m.purchasedWorkingArea)} {unitM2}.
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                  {tab === "estimate" && (() => {
                    const totalEstimate = result.rows.reduce((s, r) => s + r.total, 0);
                    const coverSum = result.rows
                      .filter((r) => r.group === "cover")
                      .reduce((s, r) => s + r.total, 0);
                    const lumberSum = result.rows
                      .filter((r) => r.group === "lumber")
                      .reduce((s, r) => s + r.total, 0);
                    const trimSum = result.rows
                      .filter((r) => r.group === "trim")
                      .reduce((s, r) => s + r.total, 0);
                    const curSym = CURRENCIES[input.currency].symbol;
                    const groups: Array<{
                      id: "cover" | "lumber" | "trim";
                      title: string;
                      color: string;
                    }> = [
                      { id: "cover", title: proCopy.estCoverGroup, color: "bg-emerald-500" },
                      { id: "lumber", title: proCopy.estLumberGroup, color: "bg-amber-500" },
                      { id: "trim", title: proCopy.estTrimGroup, color: "bg-blue-500" },
                    ];
                    const groupTotals = { cover: coverSum, lumber: lumberSum, trim: trimSum };
                    return (
                      <div className="rc-estimate space-y-4">
                        <div className="rc-section-title">
                          <h2>{tr("Предварительная смета")}</h2>
                          <select
                            aria-label={proCopy.currencyLabel}
                            value={input.currency}
                            onChange={(e) => {
                              manualCurrencyRef.current = true;
                              patch({ currency: e.target.value as CurrencyCode });
                            }}
                            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                          >
                            {Object.entries(CURRENCIES).map(([code, c]) => (
                              <option key={code} value={code}>
                                {c.label} · {c.symbol}
                              </option>
                            ))}
                          </select>
                        </div>

                        {totalEstimate > 0 ? (
                          <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3.5 space-y-2.5">
                            <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
                              <span>{proCopy.estShareLabel}</span>
                              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                                {proCopy.estPerM2}: {f(totalEstimate / Math.max(0.1, result.g.area), 0)} {curSym}/{unitM2}
                              </span>
                            </div>
                            <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden flex">
                              {groups.map((g) => {
                                const pct = (groupTotals[g.id] / totalEstimate) * 100;
                                if (pct <= 0) return null;
                                return (
                                  <div
                                    key={g.id}
                                    className={`${g.color} h-full transition-all duration-300`}
                                    style={{ width: `${pct}%` }}
                                    title={`${g.title}: ${f(pct, 0)}%`}
                                  />
                                );
                              })}
                            </div>
                            <div className="flex flex-wrap gap-3 text-[11px] text-slate-600 dark:text-slate-300">
                              {groups.map((g) => {
                                const sum = groupTotals[g.id];
                                const pct = Math.round((sum / totalEstimate) * 100);
                                return (
                                  <span key={g.id} className="inline-flex items-center gap-1.5">
                                    <span className={`w-2 h-2 rounded-full ${g.color}`} />
                                    {g.title}: <b className="text-slate-900 dark:text-slate-100">{pct}%</b>
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                        ) : (
                          <p>{proCopy.estEmptyHint}</p>
                        )}

                        {groups.map((g) => {
                          const items = result.rows.filter((r) => r.group === g.id);
                          return (
                            <div key={g.id} className="space-y-2">
                              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 pt-1">
                                <span className="inline-flex items-center gap-1.5">
                                  <span className={`w-2 h-2 rounded-full ${g.color}`} />
                                  {g.title}
                                </span>
                                {groupTotals[g.id] > 0 && (
                                  <span className="font-mono text-slate-700 dark:text-slate-200">
                                    {f(groupTotals[g.id], 0)} {curSym}
                                  </span>
                                )}
                              </div>
                              {items.map((row) => {
                                const pct = totalEstimate > 0 ? Math.round((row.total / totalEstimate) * 100) : 0;
                                return (
                                  <div className="rc-price-row" key={row.key}>
                                    <div>
                                      <b>{tr(row.name)}</b>
                                      <span>
                                        {row.quantity} {tr(row.unit)}
                                      </span>
                                    </div>
                                    {field(row.key, tr("Цена за единицу"), curSym)}
                                    <strong className="flex flex-col items-end gap-0.5">
                                      <span>
                                        {f(row.total, 0)} {curSym}
                                      </span>
                                      {row.total > 0 && (
                                        <small className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                          {pct}%
                                        </small>
                                      )}
                                    </strong>
                                  </div>
                                );
                              })}
                            </div>
                          );
                        })}

                        <div className="rc-estimate-total">
                          <div>
                            <span className="block">{tr("Итого по введённым ценам")}</span>
                            {totalEstimate > 0 && (
                              <small className="text-xs text-slate-500 dark:text-slate-400">
                                {proCopy.estPerM2}: {f(totalEstimate / Math.max(0.1, result.g.area), 0)} {curSym}/{unitM2}
                              </small>
                            )}
                          </div>
                          <b>
                            {f(totalEstimate, 0)} <small>{CURRENCIES[input.currency].label}</small>
                          </b>
                        </div>
                        <Button onClick={download} variant="outline">
                          <Download />
                          {tr("Скачать смету CSV")}
                        </Button>
                      </div>
                    );
                  })()}
                </div>
                <div className="rc-notice">
                  <ShieldCheck />
                  <p>
                    <b>{tr("Геометрия, пирог кровли и ориентировочный заказ материалов.")}</b>{" "}
                    {tr("В расчёте учтены покрытие, доборы, стропила, обрешётка, мембрана и водосток. Без утепления, доставки и монтажных работ.")}
                    {input.type === "mansard" ? ` ${tr("Планки излома также не включены.")}` : ""}
                  </p>
                </div>
                <div className="rc-result-actions">
                  <Button onClick={() => save()}>
                    <Bookmark />
                    {tr("Сохранить расчёт")}
                  </Button>
                  <Button variant="outline" onClick={handleDownloadPdf}>
                    <Download />
                    {proCopy.downloadPdf}
                  </Button>
                  <Button variant="outline" onClick={() => window.print()}>
                    <Printer />
                    {tr("Печать")}
                  </Button>
                </div>
              </>
            )}
          </section>
        </div>
      </div>
        <section className="rc-saved rc-card mt-6">
          <button
            className="rc-saved-toggle"
            onClick={() => setHistoryOpen(!historyOpen)}
            aria-expanded={historyOpen}
          >
            <History />
            <span>
              {tr("Мои расчёты")} <small>{saved.length}</small>
            </span>
            <span className="rc-device-note">{tr("Только на этом устройстве")}</span>
            <ChevronDown />
          </button>
          {historyOpen && (
            <div className="rc-saved-list">
              {!saved.length ? (
                <p>{tr("Сохраните первый расчёт, чтобы вернуться к нему позже.")}</p>
              ) : (
                saved.map((p) => (
                  <div key={p.id}>
                    <button
                      onClick={() => {
                        setInput(p.input);
                        setTab("result");
                        toast.success(tr("Параметры восстановлены"));
                      }}
                    >
                      <b>
                        {tr(ROOF_NAMES[p.input.type])} · {f(p.area)} m²
                      </b>
                      <span>
                        {f(p.input.length)} × {f(p.input.width)} m ·{" "}
                        {new Date(p.at).toLocaleDateString(
                          locale === "en" ? "en-US" : locale === "uz" ? "uz-UZ" : "ru-RU",
                        )}
                      </span>
                      <ArrowUpRight />
                    </button>
                    <button
                      aria-label={tr(
                        p.favorite ? "Убрать расчёт из избранного" : "Добавить расчёт в избранное",
                      )}
                      onClick={() =>
                        changeSaved(
                          saved.map((s) => (s.id === p.id ? { ...s, favorite: !s.favorite } : s)),
                        )
                      }
                    >
                      <Star fill={p.favorite ? "currentColor" : "none"} />
                    </button>
                    <button
                      aria-label={tr("Удалить сохранённый расчёт")}
                      onClick={() => changeSaved(saved.filter((s) => s.id !== p.id))}
                    >
                      <Trash2 />
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </section>
        <RoofGuide locale={locale} />
    </div>
  );
}
function Step({ n, title, children }: { n: string; title: string; children: ReactNode }) {
  return (
    <section className="rc-step">
      <h2>
        <span>{n}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}
function RoofGuide({ locale }: { locale: keyof typeof ROOF_GUIDE_COPY }) {
  const copy = ROOF_GUIDE_COPY[locale];
  return (
    <section className="rc-guide" aria-label={copy.howTitle}>
      <details className="rc-card rc-guide-card">
        <summary>
          <span className="rc-guide-icon">
            <FileText />
          </span>
          <span>
            <b>{copy.howTitle}</b>
            <small>{copy.howSubtitle}</small>
          </span>
          <ChevronDown className="rc-guide-chevron" />
        </summary>
        <div className="rc-guide-body">
          <p>{copy.howIntro}</p>
          <ol>
            {copy.howSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <p className="rc-guide-note">
            <Info />
            {copy.howNote}
          </p>
        </div>
      </details>

      <details className="rc-card rc-guide-card">
        <summary>
          <span className="rc-guide-icon">
            <Ruler />
          </span>
          <span>
            <b>{copy.methodTitle}</b>
            <small>{copy.methodSubtitle}</small>
          </span>
          <ChevronDown className="rc-guide-chevron" />
        </summary>
        <div className="rc-guide-body">
          {copy.methodParagraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <p>{copy.formulaLead}</p>
          <code>S = 2 × (A + 2g) × (B/2 + e) / cos α</code>
          <p>{copy.formulaNote}</p>
        </div>
      </details>

      <details className="rc-card rc-guide-card">
        <summary>
          <span className="rc-guide-icon">
            <Info />
          </span>
          <span>
            <b>{copy.faqTitle}</b>
            <small>{copy.faqSubtitle}</small>
          </span>
          <ChevronDown className="rc-guide-chevron" />
        </summary>
        <div className="rc-guide-body rc-guide-faq">
          {copy.faqs.map(([question, answer]) => (
            <details key={question}>
              <summary>
                <span>{question}</span>
                <ChevronDown />
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </details>
    </section>
  );
}
function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span>{label}</span>
      <b>{value}</b>
    </div>
  );
}
function RoofIcon({ type }: { type: RoofType }) {
  const outlines = {
    gable: "M8 30 L32 12 L56 30 M14 26 V47 H50 V26",
    hip: "M6 30 L23 13 H41 L58 30 Z M23 13 L18 30 M41 13 L47 30 M13 31 V47 H51 V31",
    shed: "M6 28 L57 13 M13 27 V47 H51 V16",
    mansard: "M6 32 L17 17 L32 9 L47 17 L58 32 M13 30 V47 H51 V30",
  };
  return (
    <svg viewBox="0 0 64 54" aria-hidden="true">
      <path
        d={outlines[type]}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}
