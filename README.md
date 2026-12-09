# Kromly — новий сайт

Редизайн сайту [kromly.com.ua](https://kromly.com.ua/) (меблі на замовлення, Київ).
Статичний сайт на [Astro](https://astro.build/): швидкий, без серверної частини, з повністю робочими формами заявок.

## Запуск

```bash
npm install
npm run dev      # локальна розробка: http://localhost:4321
npm run build    # збірка в dist/
npm run preview  # перегляд зібраної версії
```

Потрібен Node.js 22.23 або новіший (вимога Astro).

### Змінні середовища для збірки

| Змінна      | За замовчуванням         | Призначення |
|-------------|--------------------------|-------------|
| `SITE_URL`  | `https://kromly.com.ua`  | Домен для canonical, hreflang, sitemap, OpenGraph |
| `BASE_PATH` | `/`                      | Префікс шляху, якщо сайт лежить не в корені (наприклад, `/kromly/` для GitHub Pages) |

```bash
SITE_URL=https://example.github.io BASE_PATH=/kromly/ npm run build
```

## Де що лежить

- `src/data/site.ts`: телефон, email, адреса, графік, соцмережі, месенджери, налаштування форм і аналітики. Це єдине джерело контактів для всього сайту.
- `src/data/projects.json` і `src/data/images.json`: проєкти портфоліо (UA/EN) та метадані зображень.
- `src/lib/projects.ts`: категорії, порядок «рекомендованих» проєктів (`FEATURED`), обкладинки категорій, бренди матеріалів, клієнти.
- `src/i18n/uk.ts` і `src/i18n/en.ts`: усі тексти інтерфейсу.
- `src/data/posts.ts`: статті блогу.
- `src/styles/global.css`: дизайн-система (токени, типографіка, компоненти).
- `src/scripts/main.ts`: уся клієнтська логіка (меню, модальне вікно, форми, квіз, фільтр портфоліо, лайтбокс, аналітика).
- `public/img/p/`: оптимізовані WebP-зображення (640/1280/1920 px).

## Заявки

Форми (модальне вікно, форма на сторінках, квіз «Розрахувати вартість») надсилають дані
в **наявну форму Contact Form 7 №761** на поточному WordPress-сайті через REST API:

```
POST https://kromly.com.ua/wp-json/contact-form-7/v1/contact-forms/761/feedback
```

Листи приходять туди ж, куди й зараз. Оскільки форма №761 має лише поля «ім'я» (`text-257`)
і «телефон» (`tel-529`), відповіді квізу та коментар додаються до поля імені, наприклад:
`Олена — Квартира | Кухня, Шафи | Так, є дизайн-проєкт | зв'язок: Telegram | сторінка: /`.

Щоб приймати заявки в інше місце (CRM, Telegram-бот, власний бекенд), змініть у `src/data/site.ts`:

```ts
lead: { mode: 'json', endpoint: 'https://your-endpoint', ... }
```

У режимі `json` усі поля надсилаються окремими ключами.

> Якщо WordPress-сайт буде вимкнено після переїзду, endpoint потрібно замінити, інакше заявки не доходитимуть
> (користувач побачить повідомлення про помилку з телефоном і месенджерами).

## Аналітика

Підключено ті самі Google Tag Manager (`GTM-T4H3GSZ`) і Meta Pixel (`647377864103183`), що й на поточному сайті.
Вони завантажуються відкладено (після першої взаємодії або через 3,5 с) і **лише на домені kromly.com.ua**,
тому тестові й прев'ю-копії не засмічують статистику.

Події в `dataLayer`: `lead_submit` (+ Pixel `Lead`), `lead_open`, `lead_error`, `quiz_step`, `contact_click`.

## SEO

- Збережено всі URL поточного сайту (UA та EN), тож наявні позиції й посилання не губляться.
- `/privacy-policy/` перенаправляє на українську політику конфіденційності.
- Для кожної сторінки є title, description, canonical, hreflang (uk/en/x-default) і OpenGraph.
- Розмітка Schema.org: FurnitureStore, BreadcrumbList, FAQPage, CollectionPage, CreativeWork, BlogPosting.
- `sitemap.xml` і `robots.txt` генеруються автоматично.

## Деплой

Підійде будь-який статичний хостинг (Netlify, Cloudflare Pages, Vercel, GitHub Pages, звичайний nginx): достатньо
викласти вміст `dist/`. Для GitHub Pages є workflow `.github/workflows/pages.yml`
(запускається з гілки `main`, з гілки розробки або вручну).
