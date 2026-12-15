import { seoHead } from "@/lib/seo";
import { useI18n } from "@/lib/i18n";
import { type Locale, localizedInfoPath, localizedPathForLocale } from "@/lib/i18n/config";

const LAST_UPDATED = "2026-12-15";

const PRIVACY_META: Record<Locale, { title: string; description: string }> = {
  ru: {
    title: "Политика конфиденциальности — Toolboxi.uz",
    description:
      "Политика конфиденциальности Toolboxi.uz: обработка данных, файлы cookie, реклама Google AdSense и управление настройками конфиденциальности.",
  },
  uz: {
    title: "Maxfiylik siyosati — Toolboxi.uz",
    description:
      "Toolboxi.uz maxfiylik siyosati: ma'lumotlarni qayta ishlash, cookie fayllari, Google AdSense reklamasi va sozlamalarni boshqarish.",
  },
  en: {
    title: "Privacy Policy — Toolboxi.uz",
    description:
      "Toolboxi.uz Privacy Policy: browser-side data processing, cookies, Google AdSense advertising, and user privacy controls.",
  },
};

const TERMS_META: Record<Locale, { title: string; description: string }> = {
  ru: {
    title: "Условия использования — Toolboxi.uz",
    description:
      "Условия использования бесплатных онлайн-калькуляторов, генераторов и конвертеров Toolboxi.uz, отказ от ответственности и правила размещения рекламы.",
  },
  uz: {
    title: "Foydalanish shartlari — Toolboxi.uz",
    description:
      "Toolboxi.uz bepul onlayn kalkulyatorlari, generatorlari va konverterlaridan foydalanish shartlari hamda javobgarlikdan voz kechish.",
  },
  en: {
    title: "Terms of Use — Toolboxi.uz",
    description:
      "Terms of Use for Toolboxi.uz free online calculators, generators, and converters, including disclaimers and third-party advertising.",
  },
};

export function privacyHead(locale: Locale) {
  const path = localizedInfoPath("privacy", locale);
  return seoHead({
    ...PRIVACY_META[locale],
    path,
    alternates: [
      { hrefLang: "en", href: localizedPathForLocale(path, "en") ?? "/privacy" },
      { hrefLang: "ru", href: localizedPathForLocale(path, "ru") ?? "/ru/privacy" },
      { hrefLang: "uz", href: localizedPathForLocale(path, "uz") ?? "/uz/privacy" },
    ],
  });
}

export function termsHead(locale: Locale) {
  const path = localizedInfoPath("terms", locale);
  return seoHead({
    ...TERMS_META[locale],
    path,
    alternates: [
      { hrefLang: "en", href: localizedPathForLocale(path, "en") ?? "/terms" },
      { hrefLang: "ru", href: localizedPathForLocale(path, "ru") ?? "/ru/terms" },
      { hrefLang: "uz", href: localizedPathForLocale(path, "uz") ?? "/uz/terms" },
    ],
  });
}

export function PrivacyPage() {
  const { locale } = useI18n();
  const contactUrl = localizedInfoPath("contact", locale);

  if (locale === "uz") {
    return (
      <article className="legal-page">
        <p className="legal-kicker">Toolboxi.uz • Yangilangan: {LAST_UPDATED}</p>
        <h1>Maxfiylik siyosati</h1>
        <p>
          Toolboxi.uz foydalanuvchilarning maxfiyligini hurmat qiladi. Saytdagi ko‘pchilik
          kalkulyatorlar, generatorlar va konverterlar kiritilgan ma’lumotlarni bevosita
          brauzeringizda qayta ishlaydi — biz ushbu hisob-kitob ma’lumotlarini serverlarimizda
          saqlamaymiz va uchinchi shaxslarga sotmaymiz.
        </p>

        <h2>1. Mahalliy saqlash (localStorage) va texnik ma’lumotlar</h2>
        <p>
          Foydalanish qulayligi uchun tanlangan til, mavzu (yorug‘/qorong‘i), sevimli vositalar va
          tarix brauzeringizning mahalliy xotirasida (localStorage) saqlanishi mumkin. Siz istalgan
          vaqtda brauzer sozlamalari orqali ushbu ma’lumotlarni tozalashingiz mumkin.
        </p>

        <h2>2. Cookie fayllari va Google AdSense reklamasi</h2>
        <p>
          Saytda bepul xizmat ko‘rsatishni qo‘llab-quvvatlash uchun uchinchi tomon reklama
          tarmoqlari, jumladan <strong>Google AdSense</strong> ishlatilishi mumkin.
        </p>
        <ul>
          <li>
            Uchinchi tomon yetkazib beruvchilari, shu jumladan Google, foydalanuvchining ushbu
            saytga va boshqa veb-saytlarga oldingi tashriflari asosida reklama ko‘rsatish uchun
            cookie fayllaridan (jumladan, Google reklama cookie fayllaridan) foydalanadi.
          </li>
          <li>
            Reklama cookie fayllaridan foydalanish Google va uning hamkorlariga foydalanuvchilarga
            Toolboxi.uz va internetdagi boshqa saytlarga tashriflariga asoslangan moslashtirilgan
            reklamalarni ko‘rsatish imkonini beradi.
          </li>
          <li>
            Foydalanuvchilar moslashtirilgan reklamalarni{" "}
            <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer">
              Google Reklama sozlamalari
            </a>{" "}
            sahifasida o‘chirib qo‘yishlari mumkin. Shuningdek, uchinchi tomon cookie fayllarini{" "}
            <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">
              www.aboutads.info
            </a>{" "}
            orqali boshqarishingiz mumkin.
          </li>
        </ul>

        <h2>3. Qayta aloqa shakli</h2>
        <p>
          Agar siz{" "}
          <a href={contactUrl}>qayta aloqa sahifasi</a> orqali murojaat yuborsangiz, ko‘rsatilgan
          ism, elektron pochta manzili va xabar matni faqat so‘rovingizni ko‘rib chiqish va sizga
          javob berish uchun ishlatiladi. Iltimos, shakl orqali parollar, bank karta ma’lumotlari
          yoki boshqa maxfiy ma’lumotlarni yubormang.
        </p>

        <h2>4. Uchinchi tomon havolalari</h2>
        <p>
          Saytimizda tashqi resurslarga havolalar bo‘lishi mumkin. Biz ushbu tashqi saytlarning
          maxfiylik siyosati yoki mazmuni uchun javobgar emasmiz.
        </p>

        <h2>5. Siyosatdagi o‘zgarishlar va aloqa</h2>
        <p>
          Biz ushbu Maxfiylik siyosatini vaqti-vaqti bilan yangilab turishimiz mumkin. Savollar
          yoki takliflar bo‘lsa, <a href={contactUrl}>aloqa sahifasi</a> orqali biz bilan
          bog‘laning.
        </p>
      </article>
    );
  }

  if (locale === "en") {
    return (
      <article className="legal-page">
        <p className="legal-kicker">Toolboxi.uz • Last updated: {LAST_UPDATED}</p>
        <h1>Privacy Policy</h1>
        <p>
          Toolboxi.uz respects your privacy. Most calculators, generators, and converters on this
          website process your input directly in your browser. We do not store your calculation
          inputs on our servers, and we never sell personal data to third parties.
        </p>

        <h2>1. Local Storage &amp; Technical Information</h2>
        <p>
          To improve usability, preferences such as selected language, theme (light/dark), favorite
          tools, and recent tool history may be stored locally in your browser (localStorage). You
          can clear this data at any time through your browser settings.
        </p>

        <h2>2. Cookies &amp; Google AdSense Advertising</h2>
        <p>
          To keep all tools free for users, Toolboxi.uz may display advertisements served by
          third-party advertising partners, including <strong>Google AdSense</strong>.
        </p>
        <ul>
          <li>
            Third-party vendors, including Google, use cookies to serve ads based on a user&apos;s
            prior visits to this website or other websites on the internet.
          </li>
          <li>
            Google&apos;s use of advertising cookies enables it and its partners to serve ads to
            users based on their visit to Toolboxi.uz and/or other sites on the internet.
          </li>
          <li>
            Users may opt out of personalized advertising by visiting{" "}
            <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer">
              Google Ads Settings
            </a>
            . You can also opt out of some third-party vendors&apos; uses of cookies for
            personalized advertising by visiting{" "}
            <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">
              www.aboutads.info
            </a>
            .
          </li>
        </ul>

        <h2>3. Contact Form</h2>
        <p>
          When you voluntarily submit a message via our <a href={contactUrl}>Contact page</a>, the
          name, email address, and message you provide are used solely to review your inquiry and
          reply to you. Please do not submit passwords, payment details, or sensitive confidential
          information through the form.
        </p>

        <h2>4. Third-Party Links</h2>
        <p>
          Our website may contain links to external sites. We are not responsible for the privacy
          practices or content of external websites.
        </p>

        <h2>5. Updates &amp; Contact</h2>
        <p>
          We may update this Privacy Policy from time to time. If you have any questions about this
          policy or your data, please reach out via the <a href={contactUrl}>Contact page</a>.
        </p>
      </article>
    );
  }

  return (
    <article className="legal-page">
      <p className="legal-kicker">Toolboxi.uz • Обновлено: {LAST_UPDATED}</p>
      <h1>Политика конфиденциальности</h1>
      <p>
        Toolboxi.uz уважает конфиденциальность пользователей. Большинство калькуляторов, генераторов
        и конвертеров на сайте обрабатывают введённые данные непосредственно в вашем браузере — мы
        не сохраняем эти расчётные данные на своих серверах и не продаём персональную информацию
        третьим лицам.
      </p>

      <h2>1. Локальное хранилище (localStorage) и технические данные</h2>
      <p>
        Для удобства работы выбранный язык интерфейса, тема оформления (светлая/тёмная), избранные
        инструменты и история использования могут сохраняться локально в вашем браузере
        (localStorage). Вы можете в любой момент очистить эти данные в настройках браузера.
      </p>

      <h2>2. Файлы cookie и реклама Google AdSense</h2>
      <p>
        Чтобы инструменты оставались бесплатными, на сайте может размещаться реклама сторонних
        поставщиков, включая сервис <strong>Google AdSense</strong>.
      </p>
      <ul>
        <li>
          Сторонние поставщики, включая компанию Google, используют файлы cookie для показа
          объявлений на основе предыдущих посещений пользователем этого или других веб-сайтов.
        </li>
        <li>
          Использование рекламных файлов cookie позволяет компании Google и её партнёрам
          показывать пользователям релевантную рекламу при посещении Toolboxi.uz и других сайтов в
          интернете.
        </li>
        <li>
          Пользователи могут в любой момент отключить персонализированную рекламу в{" "}
          <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer">
            Настройках рекламы Google
          </a>
          . Вы также можете отказаться от использования файлов cookie некоторых сторонних
          поставщиков для персонализированной рекламы на сайте{" "}
          <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">
            www.aboutads.info
          </a>
          .
        </li>
      </ul>

      <h2>3. Обратная связь</h2>
      <p>
        Если вы добровольно отправляете обращение через{" "}
        <a href={contactUrl}>страницу контактов</a>, указанные имя, адрес электронной почты и
        текст сообщения используются исключительно для рассмотрения запроса и ответа вам. Не
        отправляйте через форму пароли, платёжные реквизиты или иную конфиденциальную информацию.
      </p>

      <h2>4. Сторонние ссылки</h2>
      <p>
        На сайте могут встречаться ссылки на внешние ресурсы. Мы не несём ответственности за
        политику конфиденциальности и содержание сторонних сайтов.
      </p>

      <h2>5. Обновления и контакты</h2>
      <p>
        Мы можем периодически обновлять настоящую Политику конфиденциальности. По любым вопросам,
        связанным с конфиденциальностью и обработкой данных, свяжитесь с нами через{" "}
        <a href={contactUrl}>страницу контактов</a>.
      </p>
    </article>
  );
}

export function TermsPage() {
  const { locale } = useI18n();
  const privacyUrl = localizedInfoPath("privacy", locale);
  const contactUrl = localizedInfoPath("contact", locale);

  if (locale === "uz") {
    return (
      <article className="legal-page">
        <p className="legal-kicker">Toolboxi.uz • Yangilangan: {LAST_UPDATED}</p>
        <h1>Foydalanish shartlari</h1>
        <p>
          Toolboxi.uz saytidan foydalanish orqali siz ushbu shartlarga rozilik bildirasiz. Sayt
          kundalik, biznes, muhandislik va dizayn vazifalari uchun bepul onlayn vositalarni taqdim
          etadi.
        </p>

        <h2>1. Hisob-kitoblarning aniqligi va javobgarlikdan voz kechish</h2>
        <p>
          Saytdagi barcha kalkulyatorlar, konverterlar va generatorlar faqat ma’lumot olish va
          yordamchi hisob-kitoblar uchun mo‘ljallangan. Muhim moliyaviy, soliq, bojxona, qurilish,
          tibbiy yoki huquqiy qarorlar qabul qilishdan oldin natijalarni mustaqil ravishda
          tekshiring va tegishli mutaxassis bilan maslahatlashing.
        </p>

        <h2>2. Intellektual mulk</h2>
        <p>
          Sayt dizayni, interfeysi, matnlari va dasturiy kodi Toolboxi.uz mulki hisoblanadi.
          Vositalar yordamida yaratilgan natijalar (masalan, QR-kodlar, shtrix-kodlar, qadoq
          belgilari) foydalanuvchi tomonidan qonuniy maqsadlarda erkin ishlatilishi mumkin.
        </p>

        <h2>3. Reklama va uchinchi tomon xizmatlari</h2>
        <p>
          Xizmatni bepul saqlash uchun saytda Google AdSense kabi uchinchi tomon reklama tarmoqlari
          e’lonlari ko‘rsatilishi mumkin. Reklama va cookie fayllaridan foydalanish tartibi{" "}
          <a href={privacyUrl}>Maxfiylik siyosati</a>da batafsil bayon etilgan.
        </p>

        <h2>4. Xizmatdan foydalanish va o‘zgartirishlar</h2>
        <p>
          Biz sayt xavfsizligi va sifatini oshirish maqsadida istalgan vaqtda vositalarni
          yangilash, o‘zgartirish yoki vaqtincha to‘xtatish huquqini saqlab qolamiz. Savollar
          bo‘yicha <a href={contactUrl}>aloqa sahifasi</a>ga murojaat qiling.
        </p>
      </article>
    );
  }

  if (locale === "en") {
    return (
      <article className="legal-page">
        <p className="legal-kicker">Toolboxi.uz • Last updated: {LAST_UPDATED}</p>
        <h1>Terms of Use</h1>
        <p>
          By accessing and using Toolboxi.uz, you agree to these Terms of Use. Toolboxi.uz provides
          free online calculators, generators, and converters for everyday, business, engineering, and
          design tasks.
        </p>

        <h2>1. Accuracy &amp; Disclaimer</h2>
        <p>
          All tools on this website are provided for informational and convenience purposes only.
          While we strive for accuracy, Toolboxi.uz does not guarantee error-free outputs. Always
          verify results independently before making financial, tax, customs, construction, medical,
          or legal decisions.
        </p>

        <h2>2. Intellectual Property</h2>
        <p>
          The website design, code, and editorial content belong to Toolboxi.uz. Outputs generated by
          the tools (such as QR codes, barcodes, color palettes, and packaging symbols) may be used
          freely for personal and commercial projects in accordance with applicable laws.
        </p>

        <h2>3. Advertising &amp; Third-Party Services</h2>
        <p>
          To keep Toolboxi.uz free, third-party advertisements (including Google AdSense) may appear
          on the site. Details on cookies and ad personalization are described in our{" "}
          <a href={privacyUrl}>Privacy Policy</a>.
        </p>

        <h2>4. Service Availability &amp; Contact</h2>
        <p>
          We may update, modify, or temporarily suspend any tool to maintain quality and security.
          If you have questions, please contact us via the <a href={contactUrl}>Contact page</a>.
        </p>
      </article>
    );
  }

  return (
    <article className="legal-page">
      <p className="legal-kicker">Toolboxi.uz • Обновлено: {LAST_UPDATED}</p>
      <h1>Условия использования</h1>
      <p>
        Используя сайт Toolboxi.uz, вы соглашаетесь с настоящими Условиями использования. Сервис
        предоставляет бесплатные онлайн-калькуляторы, генераторы и конвертеры для повседневных,
        деловых, инженерных и дизайнерских задач.
      </p>

      <h2>1. Точность расчётов и отказ от ответственности</h2>
      <p>
        Все инструменты на сайте носят информационный и вспомогательный характер. Мы стремимся к
        максимальной точности формул и справочников, но не гарантируем отсутствие ошибок. Перед
        принятием важных финансовых, налоговых, таможенных, строительных или иных ответственных
        решений обязательно перепроверяйте результаты и при необходимости обращайтесь к
        профильному специалисту.
      </p>

      <h2>2. Интеллектуальная собственность</h2>
      <p>
        Дизайн, программный код и текстовые материалы сайта принадлежат Toolboxi.uz. Результаты,
        сгенерированные с помощью инструментов (QR-коды, штрихкоды, палитры, макеты знаков
        упаковки и т.д.), вы можете свободно использовать в личных и коммерческих проектах.
      </p>

      <h2>3. Реклама и сторонние сервисы</h2>
      <p>
        Для поддержания бесплатного доступа на сайте может отображаться реклама сторонних систем
        (включая Google AdSense). Порядок использования файлов cookie и управления персонализацией
        рекламы подробно описан в <a href={privacyUrl}>Политике конфиденциальности</a>.
      </p>

      <h2>4. Доступность сервиса и обратная связь</h2>
      <p>
        Мы оставляем за собой право обновлять, изменять или временно отключать отдельные
        инструменты для улучшения работы и безопасности сервиса. По всем вопросам обращайтесь через{" "}
        <a href={contactUrl}>страницу контактов</a>.
      </p>
    </article>
  );
}
