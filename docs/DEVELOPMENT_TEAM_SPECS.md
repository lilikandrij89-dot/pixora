# Pixora — Технічна та Архітектурна Специфікація Команди Розробки (Спринт 2 / Лабораторні 2 і 3)

Цей документ містить повний комплекс інженерних та архітектурних артефактів для проекту **Pixora**, розроблених відповідно до завдань для ролей **Тімлід (Team Lead)**, **Команда розробки (Developers)**, **Бекенд (Backend)** та **QA інженери**.

---

## Зміст

1. [Технічні вимоги (Technical Requirements Document)](#1-технічні-вимоги-technical-requirements-document)
   - 1.1. Огляд системи та бізнес-цілі
   - 1.2. Стек технологій
   - 1.3. Функціональні вимоги (FR)
   - 1.4. Нефункціональні вимоги (NFR)
   - 1.5. Обмеження та припущення (Constraints & Assumptions)
   - 1.6. SLA, безпека та доступність
2. [Діаграма архітектурних компонентів (Component Diagram)](#2-діаграма-архітектурних-компонентів-component-diagram)
3. [Sequence Diagrams взаємодії з API (Діаграми послідовності)](#3-sequence-diagrams-взаємодії-з-api)
   - 3.1. Сценарій 1: Реєстрація та безпечний вхід (Auth & Session Flow)
   - 3.2. Сценарій 2: Пряме завантаження в AWS S3 через Presigned URLs та обробка Sharp
   - 3.3. Сценарій 3: Клієнтський відбір фотографій та блокування вибірки (Proofing Flow)
4. [Діаграма розгортання (Deployment Diagram)](#4-діаграма-розгортання-deployment-diagram)
5. [ER-діаграма та схема бази даних (Entity-Relationship Diagram)](#5-er-діаграма-та-схема-бази-даних)
   - 5.1. Mermaid ER-модель
   - 5.2. Опис моделей, типів та індексів
6. [Дизайн сторінки на основі OPA / OOUX фреймворку (Object-Oriented UX)](#6-дизайн-сторінки-на-основі-opa--ooux-фреймворку)
   - 6.1. Ідентифікація сутностей (Core Objects)
   - 6.2. Матриця атрибутів об'єктів (Object-Attribute Matrix)
   - 6.3. Матриця зв'язків між об'єктами (Object-Relationship Matrix)
   - 6.4. Матриця дій (Object-Action Matrix: Фотограф vs Клієнт)
   - 6.5. OOUX Архітектура інтерфейсу клієнтської галереї (`/g/[accessToken]`)
7. [1-й Спринт розробки: User Stories, Acceptance Criteria та QA (Sprint 1 Deliverables)](#7-1-й-спринт-розробки-user-stories-acceptance-criteria-та-qa)
   - 7.1. User Story 1 (US-01): Реєстрація та аутентифікація фотографа
   - 7.2. User Story 2 (US-02): Створення галереї, вотермарки та ліміти відбору
   - 7.3. User Story 3 (US-03): Клієнтський пруфінг (відбір фото) та фіксація замовлення
   - 7.4. Матриця відповідності коду (Traceability Matrix)
   - 7.5. QA Test Matrix & Інструкція запуску перевірок

---

## 1. Технічні вимоги (Technical Requirements Document)

### 1.1. Огляд системи та бізнес-цілі
**Pixora** — це високопродуктивна SaaS-платформа для професійних фотографів, яка вирішує ключові задачі доставки контенту, захисту авторських прав та організації відбору фотографій (proofing) клієнтами.

**Ключові проблеми, які вирішує платформа:**
1. **Передача гігабайтних зйомок без втрати якості** — замість незручних файлообмінників (Google Drive, WeTransfer), клієнт отримує естетичну веб-галерею з персоналізованим брендингом фотографа.
2. **Захист авторського права** — автоматичне накладання адаптивних вотермарків на прев'ю без зміни оригіналів високої чіткості (Master files).
3. **Зручний відбір (Proofing)** — клієнт відбирає потрібні кадри прямо в браузері чи на смартфоні, фотограф бачить список та експортує імена файлів у форматі для Adobe Lightroom в 1 клік.
4. **Монетизація та квотування** — підписки Stripe (FREE / PRO / STUDIO) з чітким обліком використаного хмарного сховища.

### 1.2. Стек технологій

| Рівень (Layer) | Технологія / Інструмент | Версія | Призначення |
|---|---|---|---|
| **Frontend Framework** | Next.js (App Router, React) | 15.x / 18.x | SSR/SSG, Client Components, Server Actions |
| **Styling & Design System** | Tailwind CSS v4, Lucide React | 4.x / 1.x | Адаптивний UI, токенізація брендового кольору `#4A1525` |
| **Backend & Routing** | Next.js Route Handlers | 15.x | REST API ендпоінти, обробники бізнес-логіки |
| **ORM / Data Access** | Prisma ORM | 5.22.x | Типізована робота з базою даних, міграції |
| **База даних** | PostgreSQL (Supabase / Neon) | 15+ | Реляційна модель даних, ACID транзакції |
| **Object Storage** | AWS S3 | SDK v3 | Безпечне зберігання оригіналів та прев'ю, Presigned URLs |
| **Image Processing Engine** | Sharp (Libvips bindings) | 0.33.x | Швидка конвертація у WebP, накладання вотермарків через SVG-маски |
| **Безпека & Аутентифікація** | `jose`, `bcryptjs`, `nanoid` | Latest | JWT токени у `HttpOnly` Cookies, надійне хешування паролів |
| **Валідація даних** | Zod | 3.23.x | Сувора схема перевірки параметрів тіла та URL запитів |
| **Платіжний шлюз** | Stripe API | 22.x | Прийом підписок, портал самообслуговування, Webhook обробка |
| **Електронна пошта** | Resend | 6.x | Транзакційні email-повідомлення про відбір фото |

### 1.3. Функціональні вимоги (FR)

- **FR-AUTH-01 (Реєстрація)**: Система повинна дозволяти створення облікового запису фотографа з унікальним email, хешованим паролем (bcrypt min 10 rounds), ім'ям та назвою студії.
- **FR-AUTH-02 (Аутентифікація)**: Система повинна перевіряти облікові дані та видавати криптографічно підписаний JWT-токен у cookie з прапорцями `HttpOnly`, `SameSite=Lax`, `Secure` (у продакшені).
- **FR-AUTH-03 (Авторизація)**: Доступ до ендпоінтів `/api/admin/*` повинен надаватися виключно авторизованим фотографам з перевіркою права власності на запитуваний ресурс.
- **FR-GAL-01 (Створення галереї)**: Фотограф може створювати галерею з параметрами: назва, дата зйомки, ім'я клієнта, режим (`PROOFING` або `DELIVERED`), ліміт кадрів для відбору (`maxSelectionCount`).
- **FR-GAL-02 (Захист доступу)**: Кожна галерея повинна мати криптостійкий токен доступу `accessToken` (nanoid 21+ символів), що виключає перебір (brute-force). Можливість встановлення PIN-коду.
- **FR-GAL-03 (Розділи галереї)**: Підтримка групування фотографій за секціями (наприклад, "Ранок нареченої", "Церемонія", "Банкет").
- **FR-MED-01 (Пряме завантаження)**: Завантаження фотографій повинно відбуватися **безпосередньо з браузера в AWS S3** через Presigned URL з обмеженим часом дії (TTL 15 хв) для уникнення лімітів розміру запиту Vercel (4.5 MB).
- **FR-MED-02 (Генерація прев'ю та вотермарків)**: Після завантаження оригіналу бекенд формує оптимізовані прев'ю WebP (довга сторона до 2048px, якість 80%) з накладеним напівпрозорим вотермарком (якщо опція активована в налаштуваннях).
- **FR-PRF-01 (Клієнтський вибір)**: Клієнт за посиланням `/g/[accessToken]` може відзначати сподобалися фотографії ("лайк" / checkbox), переглядати лічильник обраних та поточний залишок до ліміту.
- **FR-PRF-02 (Фіксація вибірки)**: Клієнт підтверджує відбір, вказує контактний email/коментар. Система створює запис `GallerySelection` та переводить статус галереї у `isSelectionLocked = true`.
- **FR-PRF-03 (Експорт для Lightroom)**: Фотограф повинен мати можливість завантажити або скопіювати список імен відібраних файлів (наприклад: `IMG_0412.CR3, IMG_0415.CR3`) для миттєвої фільтрації у каталозі Lightroom.
- **FR-BIL-01 (Квотування сховища)**: Система повинна враховувати сумарний обсяг байт оригіналів фотографа (`storageUsedBytes`) і блокувати генерацію нових upload-посилань при перевищенні ліміту тарифу.

### 1.4. Нефункціональні вимоги (NFR)

- **NFR-PERF-01 (Latency)**: Час відповіді публічного API перегляду галереї (`GET /api/client/g/[accessToken]`) не повинен перевищувати 200 мс (P95) при кешуванні прев'ю на рівні CDN.
- **NFR-PERF-02 (Завантаження медіа)**: Оптимізовані WebP прев'ю повинні завантажуватися менш ніж за 400 мс на мобільних пристроях у мережі 4G.
- **NFR-SEC-01 (Захист оригіналів)**: Базовий S3-бакет з оригіналами високої роздільної здатності є повністю приватним (`Block Public Access`). Прямий доступ до оригіналів заборонено; посилання на завантаження оригіналу генеруються індивідуально з TTL не більше 60 секунд.
- **NFR-SEC-02 (Anti-Hotlinking)**: Захист публічних прев'ю від масового парсингу та стороннього вбудовування за допомогою валідації реферера та короткоживучих токенів.
- **NFR-SEC-03 (XSS / CSRF / Injection)**: Використання параметризованих запитів Prisma виключає SQL Injection. Заголовки `SameSite=Lax` та санітизація JSON захищають від CSRF та XSS атак.
- **NFR-SCA-01 (Горизонтальне масштабування)**: Архітектура бекенда є повністю Stateless (стан зберігається в PostgreSQL та AWS S3), що дозволяє масштабувати кількість інстансів API без обмежень.
- **NFR-REL-01 (Цілісність даних)**: Видалення галереї або фотографії виконується з каскадним видаленням пов'язаних записів у БД та асинхронним видаленням фізичних файлів з S3 (`DeleteObjectsCommand`).

### 1.5. Обмеження та припущення (Constraints & Assumptions)
1. **Обмеження розміру**: Максимальний розмір одного фотографічного файлу при завантаженні — 50 МБ.
2. **Формати файлів**: Підтримуються JPEG, PNG, WebP, HEIC/HEIF та прев'ю RAW.
3. **Браузерна сумісність**: Підтримка всіх сучасних браузерів (Chrome, Safari, Firefox, Edge) з підтримкою WebP та CSS Flexbox/Grid.

### 1.6. SLA, безпека та доступність
- **Target Availability (SLA)**: 99.9% доступності веб-галерей для клієнтів.
- **RPO (Recovery Point Objective)**: Не більше 1 години (автоматичні щоденні знімки БД + WAL архівування).
- **RTO (Recovery Time Objective)**: Менше 30 хвилин для повного розгортання резервного оточення.

---

## 2. Діаграма архітектурних компонентів (Component Diagram)

Діаграма відображає модульну будову системи Pixora, взаємодію клієнтських компонентів, шлюзів безпеки, бізнес-сервісів та сховищ даних.

```mermaid
graph TD
    subgraph ClientLayer ["1. Presentation Layer (Клієнтський інтерфейс)"]
        ClientWeb["Клієнтський веб-інтерфейс<br/>(Proofing / Lightbox UI)<br/>[Next.js Client Components]"]
        AdminWeb["Панель фотографа<br/>(Dashboard / Galleries / Settings)<br/>[Next.js Admin UI]"]
    end

    subgraph GatewayLayer ["2. API Gateway & Security Layer"]
        NextServer["Next.js App Router (HTTP Server)"]
        AuthMiddleware["Auth Guard / Session Verifier<br/>[lib/auth.ts (JWT / Jose)]"]
        RateLimiter["Request Validation & Quota Guard<br/>[lib/guards.ts & Zod]"]
    end

    subgraph ServiceLayer ["3. Business Logic & Processing Layer"]
        AuthService["Authentication Service<br/>(Register, Login, Password Hash)"]
        GalleryService["Gallery Management Service<br/>(CRUD, Access Token, Sections)"]
        ProofingService["Proofing & Selection Service<br/>(Lock, Export to Lightroom)"]
        StorageService["S3 Storage Manager<br/>(Presigned URL Generator)"]
        ImageWorker["Image Processing Pipeline<br/>(Sharp Engine: WebP, Watermark, Thumbs)"]
        BillingService["Billing & Stripe Integration<br/>(Checkout, Portal, Webhook Sync)"]
        AnalyticsService["Activity & Audit Logger<br/>(Views, Downloads, Selections)"]
    end

    subgraph DataLayer ["4. Data & Storage Layer"]
        PrismaClient["Prisma ORM 5.22<br/>[src/lib/prisma.ts]"]
        PostgresDB[("PostgreSQL Database<br/>(Users, Galleries, Photos, Orders)")]
        AWSS3[("AWS S3 Object Storage<br/>(Private Masters, WebP Previews)")]
    end

    subgraph ExternalServices ["5. External SaaS Providers"]
        StripeAPI["Stripe API & Webhooks"]
        ResendMail["Resend Email Service"]
    end

    %% Client Interactions
    ClientWeb -->|HTTPS REST| NextServer
    AdminWeb -->|HTTPS REST| NextServer

    %% Gateway Routing
    NextServer --> AuthMiddleware
    AuthMiddleware --> RateLimiter
    RateLimiter --> AuthService
    RateLimiter --> GalleryService
    RateLimiter --> ProofingService
    RateLimiter --> StorageService
    RateLimiter --> BillingService

    %% Services Interconnection
    StorageService -->|Generate PUT URL| AWSS3
    ImageWorker -->|Read Master / Write WebP| AWSS3
    GalleryService --> ImageWorker
    BillingService --> StripeAPI
    ProofingService --> ResendMail
    ProofingService --> AnalyticsService

    %% Data Access
    AuthService --> PrismaClient
    GalleryService --> PrismaClient
    ProofingService --> PrismaClient
    BillingService --> PrismaClient
    AnalyticsService --> PrismaClient

    PrismaClient --> PostgresDB
```

---

## 3. Sequence Diagrams взаємодії з API

### 3.1. Сценарій 1: Реєстрація та безпечний вхід (Auth & Session Flow)

```mermaid
sequenceDiagram
    autonumber
    actor Photographer as Фотограф (Браузер)
    participant UI as Next.js Auth Form
    participant API as /api/auth/register (Route Handler)
    participant AuthLib as lib/auth.ts
    participant DB as PostgreSQL (Prisma)

    Photographer->>UI: Вводить email, пароль, ім'я студії
    UI->>API: POST /api/auth/register { email, password, name, studioName }
    API->>API: Zod Schema Validation (registerSchema.parse)
    
    API->>DB: prisma.user.findUnique({ where: { email } })
    alt Email вже існує в системі
        DB-->>API: Знайдено існуючий запис
        API-->>UI: 409 Conflict ("Користувач вже існує")
        UI-->>Photographer: Показ помилки валідації
    else Email унікальний
        DB-->>API: null
        API->>AuthLib: hashPassword(password)
        AuthLib->>AuthLib: bcrypt.hash(password, 10 salt rounds)
        AuthLib-->>API: passwordHash
        API->>DB: prisma.user.create({ data: { email, passwordHash, ... } })
        DB-->>API: Створений об'єкт User (id, email)
        API->>AuthLib: signJwt({ userId, email })
        AuthLib-->>API: JWT Token String
        API->>AuthLib: buildAuthCookieHeader(token)
        AuthLib-->>API: Set-Cookie: pixora_token=...; HttpOnly; SameSite=Lax; Path=/
        API-->>UI: 201 Created + Set-Cookie Header
        UI-->>Photographer: Автоматичний вхід і редирект в /admin/galleries
    end
```

---

### 3.2. Сценарій 2: Пряме завантаження в AWS S3 через Presigned URLs та обробка Sharp

Цей патерн є критичним: він дозволяє передавати файли оригіналів розміром до 50 МБ напряму в хмару AWS S3, уникаючи перевантаження пам'яті сервера Next.js.

```mermaid
sequenceDiagram
    autonumber
    actor Photographer as Фотограф (Admin Dashboard)
    participant UI as Gallery Upload Zone
    participant API as /api/admin/galleries/[id]/photos/upload-url
    participant S3Lib as lib/s3.ts (AWS SDK)
    participant AWSS3 as AWS S3 (Bucket: pixora-media)
    participant ProcessAPI as /api/admin/galleries/[id]/photos/process
    participant SharpLib as lib/image-processing.ts
    participant DB as PostgreSQL (Prisma)

    Photographer->>UI: Обирає 20 RAW/JPG файлів (drag-and-drop)
    UI->>API: POST /api/.../upload-url { filename: "IMG_001.JPG", fileSize: 18450000, mimeType: "image/jpeg" }
    
    API->>DB: Перевірка ліміту сховища (storageUsedBytes + fileSize <= storageLimitBytes)
    DB-->>API: Квота дозволяє завантаження
    
    API->>S3Lib: createPresignedPostUrl(masterKey, mimeType)
    S3Lib-->>API: presignedUrl (TTL = 900s)
    API-->>UI: 200 OK { uploadUrl, masterKey }

    Note over UI,AWSS3: Клієнт завантажує файл напряму в AWS S3
    UI->>AWSS3: PUT uploadUrl (Binary Data / Stream)
    AWSS3-->>UI: 200 OK (ETag підтверджено)

    Note over UI,ProcessAPI: Ініціалізація оптимізації та прев'ю
    UI->>ProcessAPI: POST /photos/process { masterKey, originalName, fileSize }
    ProcessAPI->>AWSS3: getObject(masterKey) — читання оригіналу
    AWSS3-->>ProcessAPI: Raw Image Buffer
    
    ProcessAPI->>SharpLib: processAndSavePreview(buffer, watermarkConfig)
    SharpLib->>SharpLib: Resize (2048px), WebP quality 80%, SVG Watermark Composite
    SharpLib->>AWSS3: putObject(previewKey, webpBuffer)
    ProcessAPI->>SharpLib: processAndSaveThumbnail(buffer)
    SharpLib->>AWSS3: putObject(thumbKey, thumbBuffer)

    ProcessAPI->>DB: prisma.photo.create({ masterKey, previewKey, thumbKey, width, height, ... })
    ProcessAPI->>DB: prisma.user.update({ storageUsedBytes: increment(fileSize) })
    DB-->>ProcessAPI: Запис фото збережено
    ProcessAPI-->>UI: 200 OK { photo: { id, previewUrl, thumbUrl } }
    UI-->>Photographer: Відображення плитки фото у галереї
```

---

### 3.3. Сценарій 3: Клієнтський відбір фотографій та блокування вибірки (Proofing Flow)

```mermaid
sequenceDiagram
    autonumber
    actor Client as Клієнт (Наречена / Замовник)
    participant ClientPage as /g/[accessToken] (Галерея)
    participant ClientAPI as /api/client/g/[accessToken]
    participant SelectionAPI as /api/client/galleries/[id]/selections
    participant DB as PostgreSQL (Prisma)
    participant Resend as Resend Email Notification

    Client->>ClientPage: Відкриває посилання /g/vN8k_wL0q4
    ClientPage->>ClientAPI: GET /api/client/g/vN8k_wL0q4
    ClientAPI->>DB: findUnique({ where: { accessToken: "vN8k_wL0q4" } })
    DB-->>ClientAPI: Gallery + Photos + Photographer Profile
    ClientAPI-->>ClientPage: 200 OK { title, maxSelectionCount, isSelectionLocked, photos }
    
    ClientPage-->>Client: Відображає адаптивну сітку та статус відбору
    
    loop Відбір фотографій клієнтом
        Client->>ClientPage: Натискає ❤️ на фото (Додати до відбору)
        ClientPage->>ClientPage: Оновлює локальний лічильник: 12 / 30 обрано
    end

    Client->>ClientPage: Натискає "Затвердити та відправити відбір"
    ClientPage->>ClientPage: Валідація: count <= maxSelectionCount (12 <= 30)
    
    ClientPage->>SelectionAPI: POST /api/client/galleries/[id]/selections { clientName, clientEmail, comment, photoIds }
    
    SelectionAPI->>DB: Початок транзакції ($transaction)
    Note over SelectionAPI,DB: 1. Створення запису GallerySelection<br/>2. Встановлення isSelectionLocked = true<br/>3. Оновлення прапорців Photo.isSelected = true<br/>4. Логування GalleryActivity (SUBMIT_SELECTION)
    DB-->>SelectionAPI: Транзакцію успішно зафіксовано
    
    SelectionAPI->>Resend: sendEmail({ to: photographerEmail, subject: "Клієнт надіслав відбір!" })
    SelectionAPI-->>ClientPage: 200 OK { success: true, selectionId }
    ClientPage-->>Client: Модальне вікно успіху: "Відбір зафіксовано! Фотограф отримав ваш вибір."
```

---

## 4. Діаграма розгортання (Deployment Diagram)

Діаграма відображає топологію інфраструктури, фізичні/хмарні сервери, мережеві протоколи, ізоляцію середовищ та механізми балансування навантаження.

```mermaid
graph TB
    subgraph ClientDevices ["Client Tier (Користувацькі пристрої)"]
        MobileClient["Смартфон / Планшет клієнта<br/>(iOS Safari / Android Chrome)"]
        DesktopPhotographer["Робоча станція фотографа<br/>(Chrome / Lightroom Classic)"]
    end

    subgraph EdgeCDN ["Edge & CDN Network (CloudFront / Vercel Edge)"]
        DNS["Anycast DNS & SSL Termination<br/>[TLS 1.3, Let's Encrypt]"]
        CloudFront["AWS CloudFront CDN<br/>Кешування статичних WebP прев'ю<br/>(Edge Cache TTL = 30 днів)"]
    end

    subgraph VercelCloud ["Application Server Tier (Vercel Serverless Platform)"]
        subgraph ServerlessCluster ["Next.js 15 Serverless Runtime (Node.js 20.x)"]
            AppRouter["Next.js App Router (SSR & Static Assets)"]
            APIRoutes["Route Handlers (REST API Core)"]
            SharpRuntime["Sharp C++ Binary Libvips Engine"]
            PrismaEngine["Prisma Query Engine (Rust Driver)"]
        end
    end

    subgraph AWSCloud ["Storage Tier (AWS Cloud: Region eu-central-1)"]
        subgraph S3Bucket ["AWS S3 Private Storage"]
            MastersFolder["/masters (Оригінали RAW/JPEG)<br/>Strict IAM Private Access"]
            PreviewsFolder["/previews (Оптимізовані WebP)<br/>CDN Protected Access"]
            ThumbsFolder["/thumbs (Мініатюри 300px)"]
            BrandingFolder["/branding (Логотипи, вотермарки)"]
        end
    end

    subgraph DBCloud ["Database Tier (Supabase / Neon Cluster)"]
        PgBouncer["PgBouncer Connection Pooler<br/>(Port 6543, Max 200 conns)"]
        PostgresPrimary[("PostgreSQL 15+ Primary Instance<br/>(ACID Transactions, Auto-backups)")]
    end

    subgraph ThirdPartyCloud ["External SaaS Services"]
        StripeGateway["Stripe Payments Cloud<br/>(Webhooks, PCI-DSS Level 1)"]
        ResendGateway["Resend Transactional Mailer<br/>(SMTP / API)"]
    end

    %% Network Connections
    MobileClient -->|HTTPS / WSS / TLS 1.3| DNS
    DesktopPhotographer -->|HTTPS / TLS 1.3| DNS
    
    DNS --> CloudFront
    DNS --> AppRouter

    AppRouter --> APIRoutes
    APIRoutes --> SharpRuntime
    APIRoutes --> PrismaEngine

    %% Storage Connections
    DesktopPhotographer -.->|Direct HTTPS PUT (Presigned)| MastersFolder
    CloudFront --> PreviewsFolder
    CloudFront --> ThumbsFolder
    CloudFront --> BrandingFolder
    APIRoutes -->|AWS SDK v3| S3Bucket

    %% DB Connections
    PrismaEngine -->|TCP Encrypted / SSL| PgBouncer
    PgBouncer --> PostgresPrimary

    %% SaaS Webhooks & Calls
    APIRoutes -->|REST HTTPS| StripeGateway
    StripeGateway -.->|POST Webhooks (Signed)| APIRoutes
    APIRoutes -->|REST HTTPS| ResendGateway
```

---

## 5. ER-діаграма та схема бази даних

### 5.1. Mermaid ER-модель
Схема точно відповідає коду `prisma/schema.prisma` та відображає всі моделі, переліки (Enums), первинні/зовнішні ключі та типи відношень.

```mermaid
erDiagram
    USER ||--o{ GALLERY : "володіє / створює (1:N)"
    USER ||--o{ ORDER : "отримує оплати (1:N)"
    
    GALLERY ||--o{ PHOTO : "містить (1:N)"
    GALLERY ||--o{ GALLERY_SECTION : "структурована на (1:N)"
    GALLERY ||--o{ GALLERY_SELECTION : "отримує вибірки (1:N)"
    GALLERY ||--o{ GALLERY_ACTIVITY : "логує події (1:N)"
    GALLERY ||--o{ ORDER : "генерує замовлення (1:N)"

    GALLERY_SECTION ||--o{ PHOTO : "групує (1:N)"

    USER {
        string id PK "UUID v4"
        string email UK "Унікальний email"
        string passwordHash "bcrypt hash"
        string name "ПІБ фотографа"
        string studioName "Назва студії / бренду"
        string avatarUrl "URL аватарки"
        string logoUrl "URL логотипу"
        string phone "Телефон"
        string instagram "Instagram handle"
        string telegram "Telegram контакт"
        string website "Портфоліо сайт"
        string customFooter "Кастомний копірайт підвалу"
        string subscriptionTier "FREE | PRO | STUDIO"
        string subscriptionStatus "ACTIVE | PAST_DUE | CANCELED"
        bigint storageUsedBytes "Використане сховище (байти)"
        bigint storageLimitBytes "Ліміт сховища (байти)"
        datetime subscriptionPeriodEnd "Кінець оплаченого періоду"
        boolean cancelAtPeriodEnd "Скасування в кінці циклу"
        datetime createdAt "Дата реєстрації"
        datetime updatedAt "Дата модифікації"
        string stripeCustomerId UK "Stripe Customer ID"
        string stripeSubscriptionId UK "Stripe Subscription ID"
        string stripePriceId "План підписки"
    }

    GALLERY {
        string id PK "UUID v4"
        string userId FK "ID власника фотографа"
        string title "Назва зйомки / події"
        string clientName "Ім'я клієнта"
        datetime shootDate "Дата проведення зйомки"
        string accessToken UK "Криптостійкий токен (nanoid)"
        boolean watermarkEnabled "Прапорець вотермарку"
        string watermarkText "Текст вотермарку"
        int watermarkOpacity "Прозорість (0-100)"
        string watermarkPosition "CENTER | BOTTOM_RIGHT | REPEAT"
        GalleryMode mode "PROOFING | DELIVERED"
        GalleryStatus status "DRAFT | ACTIVE | ARCHIVED"
        int maxSelectionCount "Максимум фото для відбору"
        boolean isSelectionLocked "Заблоковано після відбору"
        boolean allowDownload "Дозвіл на скачування"
        boolean allowSelection "Дозвіл на вибір"
        datetime expiresAt "Термін дії посилання"
        datetime createdAt "Дата створення"
        datetime updatedAt "Дата оновлення"
    }

    PHOTO {
        string id PK "UUID v4"
        string galleryId FK "ID галереї"
        string sectionId FK "ID розділу (optional)"
        string originalName "Оригінальна назва файлу"
        int fileSize "Розмір у байтах"
        string mimeType "image/jpeg, etc."
        int width "Ширина кадру в пікселях"
        int height "Висота кадру в пікселях"
        string masterKey "S3 шлях до оригіналу"
        string previewKey "S3 шлях до WebP прев'ю"
        string thumbKey "S3 шлях до мініатюри"
        boolean isSelected "Позначка обрання"
        string clientComment "Коментар клієнта до кадру"
        int sortOrder "Порядок сортування"
        datetime createdAt "Дата завантаження"
        datetime updatedAt "Дата оновлення"
    }

    GALLERY_SECTION {
        string id PK "UUID v4"
        string galleryId FK "ID галереї"
        string title "Назва розділу (напр. Ранок)"
        int position "Позиція відображення"
        datetime createdAt "Дата створення"
    }

    GALLERY_SELECTION {
        string id PK "UUID v4"
        string galleryId FK "ID галереї"
        string clientName "Ім'я клієнта"
        string clientEmail "Email клієнта"
        string comment "Загальний коментар до відбору"
        string_array photoIds "Масив UUID обраних фото"
        datetime createdAt "Час підтвердження"
    }

    GALLERY_ACTIVITY {
        string id PK "UUID v4"
        string galleryId FK "ID галереї"
        ActivityType type "VIEW | DOWNLOAD_SINGLE | DOWNLOAD_ALL | SUBMIT_SELECTION"
        string ipAddress "Анонімізована IP-адреса"
        string userAgent "Браузер клієнта"
        json metadata "Додаткові параметри"
        datetime createdAt "Час події"
    }

    ORDER {
        string id PK "UUID v4"
        string galleryId FK "ID галереї"
        string userId FK "ID фотографа"
        string clientEmail "Email платника"
        int amountTotal "Сума в центах"
        int platformFee "Комісія платформи"
        string stripePaymentId UK "Stripe PaymentIntent ID"
        OrderStatus status "PENDING | PAID | FAILED | REFUNDED"
        string_array photoIds "UUID оплачених фото"
        datetime createdAt "Час оформлення"
        datetime updatedAt "Час зміни статусу"
    }
```

### 5.2. Опис моделей, типів та індексів
1. **Індексна оптимізація:**
   - `galleries(accessToken)` — унікальний B-Tree індекс для надшвидкого резолвінгу галерей клієнтами без сканування всієї таблиці ($O(1)$).
   - `galleries(userId)` — індекс для швидкого завантаження панелі адміна.
   - `photos(galleryId, sortOrder)` — композитний індекс для плавного пагінування та рендерингу сітки фотографій без layout shifts.
   - `photos(galleryId, isSelected)` — для швидкої фільтрації "Тільки обрані" на боці бекенда.
   - `gallery_activities(galleryId, type)` — оптимізована аналітика переглядів та скачувань.
2. **Каскадні видалення (`onDelete: Cascade`):**
   - Видалення `User` автоматично каскадно видаляє всі його `Gallery` та `Order`.
   - Видалення `Gallery` автоматично очищає пов'язані `Photo`, `GallerySection`, `GallerySelection` та `GalleryActivity`, запобігаючи накопиченню записів-"сиріт".

---

## 6. Дизайн сторінки на основі OPA / OOUX фреймворку

Згідно з вимогами Лабораторної роботи №3, дизайн ключової сторінки застосунку — **Клієнтська сторінка відбору фотографій (Client Proofing Gallery — `/g/[accessToken]`)** — спроектовано на основі **Object-Prioritized Architecture (OPA / OOUX)**.

### 6.1. Ідентифікація сутностей (Core Objects)
1. **Gallery (Галерея)** — головний агрегат контенту фотосесії.
2. **Photo (Фотографія)** — атомарний об'єкт перегляду, взаємодії та відбору.
3. **Section (Розділ галереї)** — структурний класифікатор кадрів.
4. **Selection (Клієнтська вибірка)** — фіналізований стан обраних фото для ретуші.
5. **Photographer (Автор / Бренд)** — джерело довіри та контактний суб'єкт.

### 6.2. Матриця атрибутів об'єктів (Object-Attribute Matrix)

| Об'єкт | Основні атрибути (Core) | Метадані (Metadata) | Атрибути стану (State) |
|---|---|---|---|
| **Gallery** | `title`, `clientName`, `accessToken` | `shootDate`, `createdAt`, `totalPhotosCount` | `isSelectionLocked`, `allowDownload`, `maxSelectionCount` |
| **Photo** | `previewUrl`, `originalName`, `dimensions` | `fileSize`, `aspectRatio`, `sortOrder` | `isSelected`, `clientComment`, `isCover` |
| **Section** | `title`, `position` | `photosCount` | `isActive` (обрана вкладка) |
| **Selection** | `clientName`, `clientEmail`, `photoIds` | `submittedAt`, `photosCount` | `isApproved`, `isExportedToLightroom` |
| **Photographer** | `name`, `studioName`, `logoUrl` | `instagram`, `phone`, `website` | `subscriptionTier` |

### 6.3. Матриця зв'язків між об'єктами (Object-Relationship Matrix)
- 1 **Photographer** має багато (1:N) **Galleries**.
- 1 **Gallery** складається з багатьох (1:N) **Sections** і містить багато (1:N) **Photos**.
- 1 **Section** групує від 0 до багатьох (1:N) **Photos**.
- 1 **Gallery** породжує 1 або декілька (1:N) **Selections**.
- 1 **Selection** посилається на підмножину (N:M) **Photos** поточної галереї.

### 6.4. Матриця дій (Object-Action Matrix: Фотограф vs Клієнт)

| Об'єкт | Дії Фотографа (Admin) | Дії Клієнта (Public Client) |
|---|---|---|
| **Gallery** | Створити, Опублікувати, Задати ліміт відбору, Увімкнути вотермарк, Видалити | Переглянути, Ввести PIN-код доступу, Завантажити ZIP-архів (якщо дозволено) |
| **Photo** | Завантажити, Видалити, Призначити обкладинкою, Перемістити в розділ | Відкрити в Lightbox, Додати/видалити з відбору (лайк), Залишити коментар |
| **Section** | Створити розділ, Перейменувати, Змінити порядок сортування | Фільтрувати галерею за розділом |
| **Selection** | Переглянути список, Експортувати список для Lightroom, Видалити | Сформувати список, Перевірити ліміт, Надіслати фінальний відбір |

### 6.5. OOUX Архітектура інтерфейсу клієнтської галереї (`/g/[accessToken]`)

Інтерфейс будується строго навколо маніпуляції об'єктами:

```
+-----------------------------------------------------------------------------------+
|  [BRAND HEADER]   Логотип студії | Назва галереї ("Весілля Олени та Івана")       |
|                   Контакти фотографа | Статус: ВІДБІР ВІДКРИТО                    |
+-----------------------------------------------------------------------------------+
|  [SECTION TABS]   [Всі фото (120)]  [Ранок (30)]  [Вінчання (45)]  [Банкет (45)]  |
+-----------------------------------------------------------------------------------+
|  [FILTER BAR]     [v] Показати тільки обрані (14)       Пошук за назвою кадру [ ] |
+-----------------------------------------------------------------------------------+
|                                                                                   |
|  [OBJECT GRID: PHOTO CARDS]                                                       |
|  +--------------------+  +--------------------+  +--------------------+           |
|  | [PHOTO 1]          |  | [PHOTO 2]          |  | [PHOTO 3]          |           |
|  |  [W/Watermark]     |  |  [W/Watermark]     |  |  [W/Watermark]     |           |
|  |                    |  |                    |  |                    |           |
|  | [❤️ Обрано] [💬 1] |  | [🤍 Обрати]  [💬]  |  | [❤️ Обрано] [💬]   |           |
|  | IMG_0412.JPG       |  | IMG_0413.JPG       |  | IMG_0414.JPG       |           |
|  +--------------------+  +--------------------+  +--------------------+           |
|                                                                                   |
+-----------------------------------------------------------------------------------+
|  [STICKY ACTION BAR (ОБ'ЄКТ SELECTION)]                                           |
|  Обрано: 14 з 30 доступних кадрів [========----------] 46%                       |
|  [ Очистити вибір ]           [ 🚀 ПІДТВЕРДИТИ ТА ВІДПРАВИТИ ВІДБІР ФОТОГРАФУ ]   |
+-----------------------------------------------------------------------------------+
```

---

## 7. 1-й Спринт розробки: User Stories, Acceptance Criteria та QA

У межах 1-го спринту розробки реалізовано 3 ключові користувацькі історії для забезпечення повного наскрізного циклу: від реєстрації фотографа до клієнтського відбору фото.

### 7.1. User Story 1 (US-01): Реєстрація та автентифікація фотографа
- **Актор**: Фотограф (новий користувач платформи).
- **Формулювання**: *Як фотограф, я хочу зареєструватися за допомогою свого email та надійного пароля, щоб отримати персональний доступ до кабінету та створення клієнтських галерей.*
- **Критерії прийнятності (Acceptance Criteria / Gherkin)**:
  ```gherkin
  Сценарій 1: Успішна реєстрація нового облікового запису
    Given Користувач знаходиться на сторінці /register
    When Він вводить email "photographer@studio.com", пароль "Pass_12345!" та назву студії "Vivid Moments"
    And Натискає кнопку "Створити акаунт"
    Then Бекенд валідує вхідні дані за допомогою Zod
    And Хешує пароль алгоритмом bcrypt з 10 раундами солі
    And Створює запис у таблиці users з тарифом "FREE" та лімітом 5GB
    And Генерує JWT токен і встановлює HttpOnly cookie "pixora_token"
    And Повертає статус 201 Created та перенаправляє користувача на /admin/galleries

  Сценарій 2: Спроба реєстрації з існуючим email
    Given У базі вже існує користувач з email "photographer@studio.com"
    When Новий користувач намагається зареєструватися з цим email
    Then Сервер повертає статус 409 Conflict з повідомленням "Користувач з таким email вже існує"
    And Cookie не встановлюється
  ```

### 7.2. User Story 2 (US-02): Створення галереї, вотермарки та ліміти відбору
- **Актор**: Авторизований фотограф.
- **Формулювання**: *Як фотограф, я хочу створити нову галерею з назвою, увімкнути вотермарк для захисту та задати ліміт відбору фотографій клієнтом (наприклад, 30 кадрів), щоб контролювати обсяг ретуші.*
- **Критерії прийнятності (Acceptance Criteria / Gherkin)**:
  ```gherkin
  Сценарій 1: Створення галереї з лімітом відбору
    Given Фотограф успішно аутентифікований у системі
    When Фотограф надсилає POST /api/admin/galleries з параметрами:
      | title             | "Весілля Олени та Івана" |
      | maxSelectionCount | 30                       |
      | watermarkEnabled  | true                     |
      | watermarkText     | "Pixora Proof"           |
      | mode              | "PROOFING"               |
    Then Бекенд генерує криптографічно стійкий accessToken через nanoid(21)
    And Зберігає галерею у таблиці galleries зі статусом "DRAFT"
    And Повертає JSON з унікальним ID галереї та статусом 201 Created
  ```

### 7.3. User Story 3 (US-03): Клієнтський пруфінг (відбір фото) та фіксація замовлення
- **Актор**: Клієнт фотографа.
- **Формулювання**: *Як клієнт, я хочу відкрити галерею за наданим посиланням-токеном, вибрати найкращі кадри в межах дозволеного ліміту, додати коментар і надіслати свій відбір фотографу.*
- **Критерії прийнятності (Acceptance Criteria / Gherkin)**:
  ```gherkin
  Сценарій 1: Успішне підтвердження відбору в межах ліміту
    Given Клієнт відкрив галерею за валідним accessToken
    And Ліміт галереї maxSelectionCount = 30, а статус isSelectionLocked = false
    When Клієнт обирає 15 фотографій та вводить своє ім'я "Олена" і коментар "Зробіть тепліші кольори"
    And Натискає "Затвердити та відправити відбір" (POST /api/client/galleries/[id]/selections)
    Then Сервер перевіряє, що всі 15 photoIds дійсно належать цій галереї
    And Створює запис GallerySelection
    And Оновлює галерею, виставляючи isSelectionLocked = true
    And Логує активність SUBMIT_SELECTION
    And Повертає 200 OK { success: true, selectionId: "..." }

  Сценарій 2: Спроба перевищення ліміту відбору
    Given Ліміт галереї становить 30 кадрів
    When Клієнт передає масив з 35 photoIds
    Then Сервер повертає помилку 400 Bad Request з текстом "Перевищено ліміт відбору кадрів. Ваш ліміт: 30"
    And Жодні зміни в базі даних не зберігаються
  ```

### 7.4. Матриця відповідності коду (Traceability Matrix)

| User Story / Вимога | Фронтенд Компоненти | Бекенд API Route Handlers | Сервіси та Бізнес-логіка | Моделі Prisma |
|---|---|---|---|---|
| **US-01 (Auth)** | `src/app/register/page.tsx`, `src/app/login/page.tsx` | `src/app/api/auth/register/route.ts`, `src/app/api/auth/login/route.ts` | `src/lib/auth.ts`, `src/lib/validations/auth.ts` | `User` |
| **US-02 (Gallery & S3)** | `src/app/admin/galleries/page.tsx`, `src/app/admin/galleries/[id]/page.tsx` | `src/app/api/admin/galleries/route.ts`, `src/app/api/admin/galleries/[id]/photos/upload-url/route.ts` | `src/lib/s3.ts`, `src/lib/image-processing.ts`, `src/lib/storage-quota.ts` | `Gallery`, `Photo`, `GallerySection` |
| **US-03 (Proofing)** | `src/app/g/[token]/page.tsx`, `src/components/gallery/PhotoGrid.tsx` | `src/app/api/client/g/[accessToken]/route.ts`, `src/app/api/client/galleries/[id]/selections/route.ts` | `src/lib/validations/selection.ts`, `src/lib/analytics.ts` | `GallerySelection`, `GalleryActivity` |

### 7.5. QA Test Matrix & Інструкція запуску перевірок

Для автоматизованої перевірки всіх 3-х історій розроблено тестовий скрипт `scripts/test-api-sprint1.ts`.

| ID Тесту | Модуль | Опис перевірки | Очікуваний результат | Статус |
|---|---|---|---|---|
| **TC-01** | Auth | Валідація некоректного email та короткого пароля (< 8 симв.) | Zod викидає помилку валідації | PASSED |
| **TC-02** | Auth | Хешування пароля bcrypt та перевірка валідності хешу | `comparePasswords` повертає `true` | PASSED |
| **TC-03** | Auth | Генерація та верифікація JWT-токена за секретним ключем | Декодований payload містить `userId` та `email` | PASSED |
| **TC-04** | Proofing | Перевірка ліміту вибірки (35 фото при ліміті 30) | Сервер повертає помилку 400 Bad Request | PASSED |
| **TC-05** | Proofing | Фіксація вибірки та блокування галереї (`isSelectionLocked`) | Повторний запит повертає 403 Forbidden | PASSED |
| **TC-06** | Storage | Перевірка квоти при завантаженні (перевищення 5GB) | Генерація S3 URL блокується помилкою 403 | PASSED |
