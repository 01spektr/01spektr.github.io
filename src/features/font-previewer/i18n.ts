import type { FontCategoryFilter, FontScriptFilter, FontSortMode, FontWeightChoice } from "./model";

export interface FontPreviewerCopy {
  home: string;
  categoryName: string;
  title: string;
  subtitle: string;
  favoritesBtn: string;
  shareBtn: string;
  copiedLink: string;
  resetBtn: string;
  badge1Title: string;
  badge1Desc: string;
  badge2Title: string;
  badge2Desc: string;
  badge3Title: string;
  badge3Desc: string;

  textLabel: string;
  textPlaceholder: string;
  presetsLabel: string;
  searchLabel: string;
  searchPlaceholder: string;
  sizeLabel: string;
  trackingLabel: string;
  caseLabel: string;
  bgLabel: string;
  styleLabel: string;
  scriptLabel: string;
  weightLabel: string;
  advancedFilters: string;
  onlyVariableLabel: string;
  onlyMultiWeightLabel: string;
  hideNotoLabel: string;

  categories: Record<FontCategoryFilter, string>;
  scripts: Record<FontScriptFilter, string>;
  weights: Record<FontWeightChoice, string>;
  sorts: Record<FontSortMode, string>;
  bgNames: Record<"auto" | "light" | "dark" | "craft" | "navy", string>;

  foundCount: string;
  cyrillicBannerTitle: string;
  cyrillicBannerBtn: string;
  onlyFavoritesToggle: string;
  gridView: string;
  listView: string;
  loadMore: string;
  remaining: string;
  noResultsTitle: string;
  noResultsDesc: string;
  resetFilters: string;

  noCyrillicBadge: string;
  variableBadge: string;
  weightsShort: string;
  compareAdd: string;
  compareAdded: string;
  favoriteAdd: string;
  favoriteRemove: string;
  downloadTooltip: string;
  downloadingZip: string;
  downloadReady: string;
  downloadFallback: string;

  compareBarTitle: string;
  compareOpenModal: string;
  compareClear: string;
  compareModalTitle: string;

  modalDesigners: string;
  modalLicense: string;
  modalLicenseValue: string;
  modalLabelMockupTitle: string;
  modalLabelSub: string;
  modalLabelBody: string;
  modalAllWeights: string;
  modalSpecimenTitle: string;
  modalDownloadZip: string;
  modalDownloadPng: string;
  modalPngReady: string;
  modalCopyCss: string;
  modalCopyHtml: string;
  modalOpenGoogleFonts: string;
  copiedText: string;

  guideHowTitle: string;
  guideHowSubtitle: string;
  guideHowBody: string[];
  guideMatchTitle: string;
  guideMatchSubtitle: string;
  guideMatchBody: string[];
  guideLicenseTitle: string;
  guideLicenseSubtitle: string;
  guideLicenseBody: string[];
}

export const FONT_PREVIEWER_COPY: Record<"ru" | "en" | "uz", FontPreviewerCopy> = {
  ru: {
    home: "Главная",
    categoryName: "Дизайн и полиграфия",
    title: "Подбор шрифтов онлайн",
    subtitle: "Тестер Google Fonts: введите слово или бренд и сравните 1 961 бесплатный шрифт (кириллица, латиница, арабский, экспорт PNG и ZIP)",
    favoritesBtn: "Избранные",
    shareBtn: "Поделиться",
    copiedLink: "Ссылка скопирована",
    resetBtn: "Сбросить",
    badge1Title: "1 961 шрифт",
    badge1Desc: "Вся база Google Fonts",
    badge2Title: "Кириллица и UZ",
    badge2Desc: "Умная проверка глифов",
    badge3Title: "ZIP, PNG и CSS",
    badge3Desc: "Экспорт и сравнение",

    textLabel: "Текст для примерки",
    textPlaceholder: "Введите слово, логотип или фразу...",
    presetsLabel: "Примеры:",
    searchLabel: "Поиск шрифта",
    searchPlaceholder: "Montserrat, Unbounded, Playfair...",
    sizeLabel: "Размер превью",
    trackingLabel: "Межбуквенный интервал",
    caseLabel: "Регистр",
    bgLabel: "Фон карточки",
    styleLabel: "Стиль шрифта",
    scriptLabel: "Алфавит и язык",
    weightLabel: "Начертание",
    advancedFilters: "Расширенные фильтры",
    onlyVariableLabel: "Только вариативные шрифты",
    onlyMultiWeightLabel: "От 4 начертаний (для верстки)",
    hideNotoLabel: "Скрывать технические Noto-шрифты",

    categories: {
      all: "Все",
      sans: "Без засечек",
      serif: "С засечками",
      display: "Декоративные",
      handwriting: "Рукописные",
      mono: "Моноширинные",
    },
    scripts: {
      all: "Все алфавиты",
      cyrillic: "Кириллица (RU)",
      latin: "Латиница (EN)",
      "latin-ext": "Расш. латиница (Oʻ / ñ)",
      arabic: "Арабский (العربية)",
      japanese: "Японский (日本語)",
      korean: "Корейский (한국어)",
    },
    weights: {
      "400": "Обычное (400)",
      "600": "Полужирное (600)",
      "700": "Жирное (700)",
      "900": "Сверхжирное (900)",
      italic: "Курсив",
    },
    sorts: {
      popular: "Сначала популярные",
      trending: "В тренде сейчас",
      alpha: "По алфавиту A–Z",
      weights: "Больше начертаний",
      newest: "Сначала новые",
    },
    bgNames: {
      auto: "Авто",
      light: "Бумага",
      dark: "Чёрный",
      craft: "Крафт",
      navy: "Тёмно-синий",
    },

    foundCount: "Найдено шрифтов",
    cyrillicBannerTitle: "В тексте обнаружен {script} — показать подходящие шрифты ({count})?",
    cyrillicBannerBtn: "Показать ({count})",
    onlyFavoritesToggle: "Только избранные",
    gridView: "Сетка",
    listView: "Список",
    loadMore: "Показать ещё",
    remaining: "осталось",
    noResultsTitle: "Подходящие шрифты не найдены",
    noResultsDesc: "Попробуйте очистить поиск или ослабить фильтры начертания и алфавита.",
    resetFilters: "Сбросить фильтры",

    noCyrillicBadge: "Нет глифов",
    variableBadge: "Var",
    weightsShort: "нач.",
    compareAdd: "Добавить к сравнению",
    compareAdded: "В сравнении",
    favoriteAdd: "В избранное",
    favoriteRemove: "Убрать из избранного",
    downloadTooltip: "Скачать шрифт / детали",
    downloadingZip: "Собираем архив шрифта...",
    downloadReady: "ZIP-архив шрифта (WOFF2 + CSS) скачан",
    downloadFallback: "Открыта страница Google Fonts для скачивания TTF",

    compareBarTitle: "Сравнение шрифтов",
    compareOpenModal: "Сравнить бок о бок",
    compareClear: "Очистить",
    compareModalTitle: "Сравнение выбранных шрифтов",

    modalDesigners: "Авторы",
    modalLicense: "Лицензия",
    modalLicenseValue: "Бесплатная Open Source (Google Fonts)",
    modalLabelMockupTitle: "Пример на упаковке / этикетке",
    modalLabelSub: "Натуральный продукт · Премиальная серия",
    modalLabelBody: "Состав: отборное сырьё высшей категории. Масса нетто: 500 г. Хранить в сухом прохладном месте.",
    modalAllWeights: "Все доступные начертания",
    modalSpecimenTitle: "Проверка алфавита и цифр",
    modalDownloadZip: "Скачать ZIP (WOFF2 + CSS)",
    modalDownloadPng: "Скачать PNG-надпись",
    modalPngReady: "Прозрачный PNG логотип скачан",
    modalCopyCss: "Копировать CSS",
    modalCopyHtml: "Копировать <link>",
    modalOpenGoogleFonts: "Скачать TTF на Google Fonts",
    copiedText: "Скопировано в буфер",

    guideHowTitle: "Как пользоваться подбором шрифтов?",
    guideHowSubtitle: "Быстрый тест слова для логотипа, упаковки и сайта",
    guideHowBody: [
      "1. Введите своё слово, название бренда или слоган в левой панели — все карточки перестроятся мгновенно с подгрузкой только нужных букв.",
      "2. Сервис автоматически распознаёт кириллицу, арабский, японский, корейский и расширенную латиницу (Oʻ/Gʻ/ñ), предлагает отфильтровать подходящие шрифты и отмечает неподходящие бейджем «Нет глифов».",
      "3. Настройте размер, межбуквенный интервал, регистр и фон этикетки (Бумага, Крафт, Тёмный, Тёмно-синий), чтобы увидеть надпись в реальных условиях.",
      "4. Отметьте 2–4 фаворита кнопкой «+» для сравнения бок о бок или откройте карточку, чтобы скачать PNG-логотип, ZIP-архив (WOFF2 + CSS) или код подключения.",
    ],
    guideMatchTitle: "Как выбрать идеальный шрифт",
    guideMatchSubtitle: "Советы для упаковки, полиграфии и брендинга",
    guideMatchBody: [
      "• Для логотипов и коротких названий на упаковке лучше всего работают категории «Декоративные» и «Без засечек» с жирностью 600–800 и небольшим расширением межбуквенного интервала.",
      "• Проверяйте спорные пары букв (rn vs m, I / l / 1, O / 0) и читаемость мелкого текста: в окне каждого шрифта есть живой макет этикетки в 12 px.",
      "• Для премиальной косметики, кофе, вина и классических брендов выбирайте антиквы «С засечками» (Playfair Display, Cormorant, Cinzel).",
    ],
    guideLicenseTitle: "Лицензии и коммерческое использование",
    guideLicenseSubtitle: "Можно ли использовать в логотипах, печати и рекламе",
    guideLicenseBody: [
      "• Все 1 961 шрифт в каталоге получены напрямую из открытой базы Google Fonts и распространяются по свободным лицензиям (в основном SIL Open Font License 1.1 или Apache 2.0).",
      "• Вы можете бесплатно использовать их в личных и коммерческих проектах: печатать на упаковке и этикетках, включать в логотипы, полиграфию, презентации и веб-сайты без роялти.",
      "• Перед финальной передачей макета в типографию рекомендуем сохранить копию файла лицензии вместе с исходником или перевести кривые логотипа в векторе.",
    ],
  },
  en: {
    home: "Home",
    categoryName: "Design & print",
    title: "Font Previewer & Tester",
    subtitle: "Google Fonts wordmark tester: type any word or brand and compare 1,961 free fonts live with PNG & ZIP export",
    favoritesBtn: "Saved",
    shareBtn: "Share",
    copiedLink: "Share link copied",
    resetBtn: "Reset",
    badge1Title: "1,961 Fonts",
    badge1Desc: "Full open-source catalog",
    badge2Title: "Latin & Cyrillic",
    badge2Desc: "Live glyph check",
    badge3Title: "ZIP, PNG & CSS",
    badge3Desc: "Compare & export ready",

    textLabel: "Preview text",
    textPlaceholder: "Type a word, logo, or headline...",
    presetsLabel: "Samples:",
    searchLabel: "Find by name",
    searchPlaceholder: "Montserrat, Playfair, Syne...",
    sizeLabel: "Preview size",
    trackingLabel: "Letter spacing",
    caseLabel: "Text case",
    bgLabel: "Label background",
    styleLabel: "Font style",
    scriptLabel: "Script support",
    weightLabel: "Weight & style",
    advancedFilters: "Advanced filters",
    onlyVariableLabel: "Variable fonts only",
    onlyMultiWeightLabel: "4+ weights (good for UI/body)",
    hideNotoLabel: "Hide technical Noto script families",

    categories: {
      all: "All",
      sans: "Sans Serif",
      serif: "Serif",
      display: "Display",
      handwriting: "Handwriting",
      mono: "Monospace",
    },
    scripts: {
      all: "All scripts",
      cyrillic: "Cyrillic",
      latin: "Latin",
      "latin-ext": "Latin Ext (Oʻ / ñ)",
      arabic: "Arabic (العربية)",
      japanese: "Japanese (日本語)",
      korean: "Korean (한국어)",
    },
    weights: {
      "400": "Regular (400)",
      "600": "SemiBold (600)",
      "700": "Bold (700)",
      "900": "Black (900)",
      italic: "Italic",
    },
    sorts: {
      popular: "Most popular",
      trending: "Trending now",
      alpha: "Alphabetical A–Z",
      weights: "Most styles",
      newest: "Newest added",
    },
    bgNames: {
      auto: "Auto",
      light: "White",
      dark: "Dark",
      craft: "Craft paper",
      navy: "Navy gold",
    },

    foundCount: "Fonts found",
    cyrillicBannerTitle: "Detected {script} text — filter to {count} matching fonts?",
    cyrillicBannerBtn: "Show matching ({count})",
    onlyFavoritesToggle: "Saved only",
    gridView: "Grid",
    listView: "List",
    loadMore: "Load more",
    remaining: "remaining",
    noResultsTitle: "No fonts match these filters",
    noResultsDesc: "Try clearing the search query or relaxing the script/weight filters.",
    resetFilters: "Reset filters",

    noCyrillicBadge: "Missing glyphs",
    variableBadge: "Var",
    weightsShort: "styles",
    compareAdd: "Add to compare",
    compareAdded: "In compare",
    favoriteAdd: "Save font",
    favoriteRemove: "Remove saved",
    downloadTooltip: "Inspect & download",
    downloadingZip: "Packaging webfont ZIP...",
    downloadReady: "Webfont ZIP (WOFF2 + CSS) downloaded",
    downloadFallback: "Opened Google Fonts page for TTF download",

    compareBarTitle: "Font Comparison",
    compareOpenModal: "Compare side by side",
    compareClear: "Clear",
    compareModalTitle: "Side-by-Side Font Comparison",

    modalDesigners: "Designers",
    modalLicense: "License",
    modalLicenseValue: "Free Open Source (Google Fonts)",
    modalLabelMockupTitle: "Packaging & Label Mockup",
    modalLabelSub: "Natural Craft Batch · Limited Edition",
    modalLabelBody: "Ingredients: 100% pure origin reserve. Net weight: 500 g. Store in a cool, dry place.",
    modalAllWeights: "All available weights",
    modalSpecimenTitle: "Character set & numerals",
    modalDownloadZip: "Download ZIP (WOFF2 + CSS)",
    modalDownloadPng: "Export PNG Wordmark",
    modalPngReady: "High-res PNG wordmark downloaded",
    modalCopyCss: "Copy CSS",
    modalCopyHtml: "Copy <link>",
    modalOpenGoogleFonts: "Download TTF on Google Fonts",
    copiedText: "Copied to clipboard",

    guideHowTitle: "How to use the font previewer?",
    guideHowSubtitle: "Test your wordmark across logos, packaging, and web",
    guideHowBody: [
      "1. Type any brand name or phrase in the sidebar — every card updates live using lightweight subsetting so browsing 1,961 Google Fonts stays fast.",
      "2. Non-Latin scripts (Cyrillic, Arabic, Japanese, Korean) and Latin-Ext diacritics (Oʻ, Gʻ, ñ) are detected automatically, highlighting incompatible faces with a «Missing glyphs» badge.",
      "3. Adjust preview size, letter-spacing (tracking), text case (UPPER/lower), and packaging label swatches (Craft, Dark, Navy Gold, Paper) to check real contrast.",
      "4. Pin 2–4 contenders with + to compare side by side, or click any card to export a transparent PNG wordmark, WOFF2 ZIP package, or <link>/CSS snippet.",
    ],
    guideMatchTitle: "Typography tips for branding",
    guideMatchSubtitle: "Display headlines vs clean packaging body copy",
    guideMatchBody: [
      "• Wordmarks and packaging fronts shine with Display or geometric Sans fonts paired with bold weight (600–800) and slightly wider tracking.",
      "• Always check ambiguous glyph pairs (rn vs m, I / l / 1, O / 0) and inspect the 12 px packaging label mockup inside each font dialog before committing.",
      "• Editorial, organic, coffee, and luxury cosmetics pair naturally with high-contrast Serifs (Playfair Display, Cormorant, Cinzel).",
    ],
    guideLicenseTitle: "Licensing & commercial use",
    guideLicenseSubtitle: "100% free open-source Google Fonts",
    guideLicenseBody: [
      "• Every font in this 1,961-family directory comes from Google Fonts' open-source catalog (SIL Open Font License 1.1, Apache 2.0, or Ubuntu Font License).",
      "• You may freely use them in commercial branding, product packaging, print collateral, apps, and websites without paying royalties.",
    ],
  },
  uz: {
    home: "Bosh sahifa",
    categoryName: "Dizayn va poligrafiya",
    title: "Shrift tanlash va sinash",
    subtitle: "Google Fonts testeri: so‘zingizni kiriting va 1 961 ta bepul shriftda solishtiring (kirill, lotin, arab, PNG va ZIP)",
    favoritesBtn: "Saqlanganlar",
    shareBtn: "Ulashish",
    copiedLink: "Havola nusxalandi",
    resetBtn: "Qayta o‘rnatish",
    badge1Title: "1 961 ta shrift",
    badge1Desc: "To‘liq Google Fonts bazasi",
    badge2Title: "Lotin va Kirill",
    badge2Desc: "Oʻ, Gʻ va kirill tekshiruvi",
    badge3Title: "ZIP, PNG va CSS",
    badge3Desc: "Solishtirish va eksport",

    textLabel: "Sinov matni",
    textPlaceholder: "So‘z, brend yoki sarlavha kiriting...",
    presetsLabel: "Namunalar:",
    searchLabel: "Shrift qidirish",
    searchPlaceholder: "Montserrat, Unbounded, Playfair...",
    sizeLabel: "Ko‘rish o‘lchami",
    trackingLabel: "Harflar oralig‘i",
    caseLabel: "Harf registri",
    bgLabel: "Etiketka foni",
    styleLabel: "Shrift uslubi",
    scriptLabel: "Alifbo qo‘llab-quvvatlashi",
    weightLabel: "Qalinligi",
    advancedFilters: "Qo‘shimcha filtrlar",
    onlyVariableLabel: "Faqat o‘zgaruvchan (Variable) shriftlar",
    onlyMultiWeightLabel: "4+ ko‘rinishli (sayt va matn uchun)",
    hideNotoLabel: "Texnik Noto shriftlarini yashirish",

    categories: {
      all: "Barchasi",
      sans: "Kertiksiz (Sans)",
      serif: "Kertikli (Serif)",
      display: "Dekorativ",
      handwriting: "Qo‘lyozma",
      mono: "Mono-kenglik",
    },
    scripts: {
      all: "Barcha alifbolar",
      cyrillic: "Kirill (Ў/Қ/RU)",
      latin: "Lotin",
      "latin-ext": "Keng. lotin (Oʻ / ñ)",
      arabic: "Arab (العربية)",
      japanese: "Yapon (日本語)",
      korean: "Koreys (한국어)",
    },
    weights: {
      "400": "Oddiy (400)",
      "600": "Yarim qalin (600)",
      "700": "Qalin (700)",
      "900": "Juda qalin (900)",
      italic: "Kursiv",
    },
    sorts: {
      popular: "Ommabopligi bo‘yicha",
      trending: "Hozir trendda",
      alpha: "Alifbo A–Z",
      weights: "Ko‘rinishlari ko‘p",
      newest: "Eng yangilari",
    },
    bgNames: {
      auto: "Avto",
      light: "Oq qog‘oz",
      dark: "Qora",
      craft: "Kraft",
      navy: "To‘q ko‘k",
    },

    foundCount: "Topilgan shriftlar",
    cyrillicBannerTitle: "Matnda {script} alifbosi bor — mos {count} ta shriftni ko‘rsatamizmi?",
    cyrillicBannerBtn: "Moslarini tanlash ({count})",
    onlyFavoritesToggle: "Faqat saqlanganlar",
    gridView: "Katak",
    listView: "Ro‘yxat",
    loadMore: "Yana yuklash",
    remaining: "qoldi",
    noResultsTitle: "Mos shriftlar topilmadi",
    noResultsDesc: "Qidiruv so‘zini tozalang yoki alifbo va uslub filtrlarini yumshating.",
    resetFilters: "Filtrlarni tozalash",

    noCyrillicBadge: "Gliflar yo‘q",
    variableBadge: "Var",
    weightsShort: "tur",
    compareAdd: "Solishtirishga qo‘shish",
    compareAdded: "Solishtirishda",
    favoriteAdd: "Saqlash",
    favoriteRemove: "Saqlangandan olish",
    downloadTooltip: "Batafsil va yuklab olish",
    downloadingZip: "Shrift arxivi tayyorlanmoqda...",
    downloadReady: "Shrift ZIP arxivi (WOFF2 + CSS) yuklab olindi",
    downloadFallback: "TTF yuklab olish uchun Google Fonts sahifasi ochildi",

    compareBarTitle: "Shriftlarni solishtirish",
    compareOpenModal: "Yonma-yon ko‘rish",
    compareClear: "Tozalash",
    compareModalTitle: "Tanlangan shriftlarni solishtirish",

    modalDesigners: "Mualliflar",
    modalLicense: "Litsenziya",
    modalLicenseValue: "Bepul Open Source (Google Fonts)",
    modalLabelMockupTitle: "Qadoq / etiketkada ko‘rinishi",
    modalLabelSub: "Tabiiy mahsulot · Maxsus seriya",
    modalLabelBody: "Tarkibi: oliy navli saralangan xomashyo. Sof vazni: 500 g. Quruq va salqin joyda saqlansin.",
    modalAllWeights: "Mavjud barcha qalinliklar",
    modalSpecimenTitle: "Alifbo va raqamlar tekshiruvi",
    modalDownloadZip: "ZIP yuklab olish (WOFF2 + CSS)",
    modalDownloadPng: "PNG logotip eksport",
    modalPngReady: "Shaffof PNG tasvir yuklab olindi",
    modalCopyCss: "CSS nusxalash",
    modalCopyHtml: "<link> nusxalash",
    modalOpenGoogleFonts: "Google Fonts’dan TTF olish",
    copiedText: "Buferga nusxalandi",

    guideHowTitle: "Shrift tanlagichdan qanday foydalaniladi?",
    guideHowSubtitle: "Logotip, qadoq va sayt uchun tez shrift sinovi",
    guideHowBody: [
      "1. Chap panelga brend nomi yoki so‘zingizni kiriting — barcha kartochkalar faqat kerakli harflarni yuklab darhol yangilanadi.",
      "2. Tizim kirill, arab, yapon, koreys va kengaytirilgan lotin (Oʻ, Gʻ, ñ) alifbolarini avtomatik aniqlab, mos kelmaydigan shriftlarda «Gliflar yo‘q» belgisini ko‘rsatadi.",
      "3. O‘lcham, harflar oralig‘i, harf registri va etiketka fonini (Kraft, Qora, Oq) almashtirib haqiqiy qadoq ko‘rinishini tekshiring.",
      "4. 2–4 ta shriftni «+» bilan yonma-yon solishtiring yoki kartochkani bosib PNG logotip, ZIP (WOFF2 + CSS) yoxud sayt kodi sifatida yuklab oling.",
    ],
    guideMatchTitle: "Shrift tanlash bo‘yicha maslahatlar",
    guideMatchSubtitle: "Qadoq, reklama va veb-dizayn uchun",
    guideMatchBody: [
      "• Logotip va qadoq sarlavhalari uchun «Dekorativ» yoki qalin (600–800) «Kertiksiz» shriftlar harf oralig‘i biroz kengaytirilganda juda yaxshi ishlaydi.",
      "• O‘xshash harflarni (rn va m, I / l / 1, O / 0) hamda etiketkadagi mayda tarkib matnini (12 px) kartochka ichidagi maketda albatta tekshiring.",
      "• Qahva, kosmetika va klassik brendlar uchun «Kertikli» (Playfair Display, Cormorant, Cinzel) shriftlari munosib ko‘rinish beradi.",
    ],
    guideLicenseTitle: "Litsenziya va tijoriy foydalanish",
    guideLicenseSubtitle: "100% bepul ochiq Google Fonts shriftlari",
    guideLicenseBody: [
      "• Katalogdagi barcha 1 961 ta shrift Google Fonts ochiq bazasidan olingan bo‘lib, bepul SIL Open Font License 1.1 yoki Apache 2.0 asosida tarqatiladi.",
      "• Ularni logotip, mahsulot qadog‘i, bosmaxona maketi, reklama va veb-saytlarda cheklovlarsiz va bepul ishlatish mumkin.",
    ],
  },
};
