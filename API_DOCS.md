# Pixora API Documentation

Данная документация синхронизирована со всеми последними изменениями.

## 🛠 Памятка для Фронтенд-разработчика (ОБЯЗАТЕЛЬНО ПРОЧЕСТЬ)
У нас "Headless" архитектура: бекенд развернут отдельно, вам не нужно запускать его локально.

1. **Единый API URL:**
   Настройте ваш `.env` так, чтобы все запросы шли на продакшн-сервер:
   `VITE_API_URL=https://pixora-ashy-iota.vercel.app`
2. **Взаимодействие по CORS:**
   Так как ваш локальный фронтенд стучится на боевой сервер Vercel, работает строгая политика CORS. **Обязательно сообщите владельцу проекта ваш локальный порт** (например, `http://localhost:5173` или `3000`), чтобы он добавил его в белый список бекенда. Без этого браузер заблокирует авторизацию!
3. **Cookies (credentials):**
   Для всех админских роутов (`/api/admin/*`) необходимо прикреплять сессионную куку. В `fetch`/`axios` всегда указывайте `credentials: 'include'`.
4. **Postman:**
   Перед импортом файла `pixora-api-collection.json` задайте переменную окружения `{{baseUrl}} = https://pixora-ashy-iota.vercel.app`.

---

## Authentication & Profile

### Регистрация нового фотографа
- **Метод**: `POST`
- **URL**: `/api/auth/register`
- **Авторизация**: Public
- **Request Body (JSON)**:
```json
{
  "email": "user@example.com",
  "password": "securepassword",
  "name": "Иван Иванов"
}
```
- **Response (200 OK)**:
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "name": "Иван Иванов"
}
```

### Вход и установка сессионной куки
- **Метод**: `POST`
- **URL**: `/api/auth/login`
- **Авторизация**: Public
- **Request Body (JSON)**:
```json
{
  "email": "user@example.com",
  "password": "securepassword"
}
```
- **Response (200 OK)**:
```json
{
  "id": "uuid",
  "email": "user@example.com"
}
```

### Удаление сессионной куки
- **Метод**: `POST`
- **URL**: `/api/auth/logout`
- **Авторизация**: Session Cookie
- **Response (200 OK)**:
```json
{ "success": true }
```

### Получение данных текущего пользователя
- **Метод**: `GET`
- **URL**: `/api/auth/me`
- **Авторизация**: Session Cookie
- **Response (200 OK)**:
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "tier": "PRO"
}
```

### Получить профиль фотографа (настройки, контакты, соцсети)
- **Метод**: `GET`
- **URL**: `/api/admin/profile`
- **Авторизация**: Session Cookie
- **Response (200 OK)**:
```json
{
  "name": "Иван Иванов",
  "studioName": "Ivanov Photography",
  "handle": "ivanov",
  "bio": "Свадебный и портретный фотограф",
  "phone": "+380501234567",
  "instagram": "@ivan_photo",
  "telegram": "@ivan_photo",
  "website": "https://ivanov.com",
  "customFooter": "© 2026 Ivanov Photography. Все права защищены.",
  "watermarkEnabled": true,
  "avatarUrl": "https://pub-xxx.r2.dev/branding/avatar-uuid.webp",
  "logoUrl": "https://pub-xxx.r2.dev/branding/logo-uuid.png",
  "subscriptionTier": "PRO"
}
```

### Обновление профиля фотографа
- **Метод**: `PATCH`
- **URL**: `/api/admin/profile`
- **Авторизация**: Session Cookie
- **Request Body (JSON)**:
```json
{
  "name": "Иван Иванов",
  "studioName": "Ivanov Studio",
  "handle": "ivanov",
  "phone": "+380501234567",
  "instagram": "@ivan_photo",
  "telegram": "@ivan_photo",
  "website": "https://ivanov.com",
  "customFooter": "© 2026 Ivanov Studio",
  "watermarkEnabled": true
}
```
> [!NOTE]
> Поле `handle` (персональный никнейм для vanity URL `pixora.com/handle`) разрешено только для тарифов **PRO** и **STUDIO**. При попытке задать `handle` на тарифе **START** сервер вернет `403 Forbidden` с предложением апгрейда.

- **Response (200 OK)**:
```json
{
  "success": true,
  "handle": "ivanov"
}
```

### Мгновенная проверка доступности никнейма (Handle Validation)
- **Метод**: `GET`
- **URL**: `/api/admin/profile/check-handle?handle={handle}`
- **Авторизация**: Session Cookie
- **Query Parameters**:
  - `handle` (string, required): Проверяемый никнейм (3–30 символов, строчные буквы `a-z`, цифры `0-9`, дефис `-`, подчеркивание `_`).
- **Response (200 OK — доступен)**:
```json
{
  "available": true,
  "handle": "ivanov"
}
```
- **Response (200 OK — занят / невалиден / ограничен тарифом)**:
```json
{
  "available": false,
  "error": "Цей нікнейм уже зайнятий іншим фотографом",
  "isTierRestricted": false
}
```

### Загрузка и санитизация ассетов бренда (Аватар, Логотип)
- **Метод**: `POST`
- **URL**: `/api/admin/upload-brand-asset`
- **Авторизация**: Session Cookie
- **Content-Type**: `multipart/form-data` ИЛИ `application/json` (Base64 DataURL)
- **Безопасность и пайплайн обработки**:
  1. **Magic Bytes Validation:** Проверка бинарных сигнатур заголовка (блокировка замаскированных PHP, JS, Shell, Windows PE, Linux ELF, ZIP).
  2. **Sharp Re-encoding & Sanitization:** Полная перерисовка с удалением всех EXIF, IPTC, XMP метаданных и защита от Decompression Bomb (Pixel Flood).
  3. **Авто-конвертация:** Аватар → 512×512 WebP (круглый кроп); Логотип → до 800×400 PNG/WebP с сохранением прозрачности (альфа-канал).
  4. **Изолированное хранилище:** Генерация безопасного пути `branding/{type}-{userId}-{uuid}.{format}` в S3/R2.
- **Request Body (FormData)**:
  - `type`: `"avatar"` | `"logo"`
  - `file`: Бинарный файл изображения (до 10 МБ).
- **ИЛИ Request Body (JSON Base64)**:
```json
{
  "type": "avatar",
  "dataUrl": "data:image/webp;base64,UklGRt4AAABXRUJQVlA4..."
}
```
- **Response (200 OK)**:
```json
{
  "success": true,
  "publicUrl": "https://pub-xxx.r2.dev/branding/avatar-uuid.webp",
  "key": "branding/avatar-uuid.webp",
  "width": 512,
  "height": 512,
  "size": 42150,
  "format": "webp"
}
```

### Безопасный прокси изображений (Anti-CORS & Anti-Tainted Canvas)
- **Метод**: `GET`
- **URL**: `/api/admin/proxy-image?url={encodedUrlOrKey}`
- **Авторизация**: Session Cookie
- **Назначение**: Позволяет встроенному редактору аватарок/логотипов (Cropper) загружать изображения из S3/Cloudflare R2 без ошибок CORS и исключает ошибку "Tainted canvases may not be exported" при вызове `canvas.toBlob()`.
- **Особенности**:
  - Если передан ключ из S3 (`branding/...` или `galleries/...`), читает буфер напрямую из S3 через AWS SDK без внешних сетевых задержек.
  - Защита от SSRF (блокирует localhost, 127.0.0.1, 10.0.0.0/8, 169.254.169.254 и другие приватные подсети).
  - Проверяет Magic Bytes и отдает чистый поток байтов с заголовками `Access-Control-Allow-Origin: *` и `Content-Type: image/webp`.
- **Response (200 OK)**:
  - Binary image stream (`image/webp`, `image/png`, etc.)


---

## Admin Galleries

### Список всех галерей фотографа
- **Метод**: `GET`
- **URL**: `/api/admin/galleries`
- **Авторизация**: Session Cookie
- **Response (200 OK)**:
```json
[
  {
    "id": "uuid",
    "title": "Свадьба Анны",
    "status": "DRAFT",
    "coverUrl": "..."
  }
]
```

### Создание нового альбома/галереи
- **Метод**: `POST`
- **URL**: `/api/admin/galleries`
- **Авторизация**: Session Cookie
- **Request Body (JSON)**:
```json
{
  "title": "Свадьба Анны и Джона",
  "clientName": "Anna & John",
  "date": "2024-08-15",
  "location": "Париж",
  "status": "DRAFT"
}
```
- **Response (200 OK)**:
```json
{
  "id": "new-uuid",
  "title": "Свадьба Анны и Джона",
  "status": "DRAFT"
}
```

### Получить все детали галереи (вкл. фото и настройки)
- **Метод**: `GET`
- **URL**: `/api/admin/galleries/[id]`
- **Авторизация**: Session Cookie
- **Response (200 OK)**:
```json
{
  "id": "uuid",
  "title": "Свадьба",
  "photos": [...],
  "settings": { "downloadEnabled": true }
}
```

### Обновить настройки галереи (публикация, смена обложки)
- **Метод**: `PATCH`
- **URL**: `/api/admin/galleries/[id]`
- **Авторизация**: Session Cookie
- **Request Body (JSON)**:
```json
{
  "status": "PUBLISHED",
  "coverUrl": "https://...",
  "settings": { "downloadEnabled": false }
}
```
- **Response (200 OK)**:
```json
{ "success": true }
```

### Удалить галерею и все её фотографии
- **Метод**: `DELETE`
- **URL**: `/api/admin/galleries/[id]`
- **Авторизация**: Session Cookie
- **Response (200 OK)**:
```json
{ "success": true }
```

### Статистика просмотров и скачиваний
- **Метод**: `GET`
- **URL**: `/api/admin/galleries/[id]/analytics`
- **Авторизация**: Session Cookie
- **Response (200 OK)**:
```json
{
  "views": 142,
  "downloads": 5,
  "favorites": 12
}
```

### Скачать полный архив всех фото (генерация ZIP)
- **Метод**: `GET`
- **URL**: `/api/admin/galleries/[id]/download`
- **Авторизация**: Session Cookie
- **Response (200 OK)**:
```json
{
  "downloadUrl": "https://s3.amazonaws.com/temp-zip-url.zip"
}
```

### Управление разделами (например: "Утро невесты", "Банкет")
- **Метод**: `POST`
- **URL**: `/api/admin/galleries/[id]/sections`
- **Авторизация**: Session Cookie
- **Request Body (JSON)**:
```json
{
  "name": "Утро невесты"
}
```
- **Response (200 OK)**:
```json
{
  "id": "section-uuid",
  "name": "Утро невесты"
}
```

---

## Photos Management

### Прямая загрузка фотографий в галерею
- **Метод**: `POST`
- **URL**: `/api/admin/galleries/[id]/photos`
- **Авторизация**: Session Cookie
- **Request Body (FormData / JS)**:
```javascript
// Формат: multipart/form-data
// Поле "file": <Файл изображения (JPEG, PNG)>
// Поле "sectionId" (опционально): <ID раздела>

const formData = new FormData();
formData.append("file", fileInput.files[0]);
formData.append("sectionId", "uuid");
```
- **Response (200 OK)**:
```json
{
  "id": "photo-uuid",
  "url": "https://...",
  "filename": "IMG_001.jpg"
}
```

### Генерация Presigned URL для прямой загрузки в S3 (для больших файлов)
- **Метод**: `POST`
- **URL**: `/api/admin/galleries/[id]/photos/upload-url`
- **Авторизация**: Session Cookie
- **Request Body (JSON)**:
```json
{
  "filename": "IMG_001.jpg",
  "contentType": "image/jpeg",
  "size": 5242880
}
```
- **Response (200 OK)**:
```json
{
  "uploadUrl": "https://s3...",
  "photoId": "uuid"
}
```

### Удалить одно фото
- **Метод**: `DELETE`
- **URL**: `/api/admin/galleries/[id]/photos/[photoId]`
- **Авторизация**: Session Cookie
- **Response (200 OK)**:
```json
{ "success": true }
```

### Массовое удаление фотографий
- **Метод**: `DELETE`
- **URL**: `/api/admin/galleries/[id]/photos/batch`
- **Авторизация**: Session Cookie
- **Request Body (JSON)**:
```json
{
  "photoIds": ["uuid-1", "uuid-2"]
}
```
- **Response (200 OK)**:
```json
{ "success": true, "deletedCount": 2 }
```

### Запуск фоновой обработки (наложение водяных знаков, ресайз)
- **Метод**: `POST`
- **URL**: `/api/admin/galleries/[id]/photos/process`
- **Авторизация**: Session Cookie
- **Request Body (JSON)**:
```json
{
  "photoIds": ["uuid-1", "uuid-2"]
}
```
- **Response (200 OK)**:
```json
{ "jobId": "job-uuid", "status": "processing" }
```

---

## Client Access & Selections

### Публичная страница-портфолио фотографа (Multi-tenancy Vanity Route)
- **Метод**: `GET`
- **URL**: `/api/client/portfolio/[handle]`
- **Авторизация**: Public
- **Назначение**: Отдает данные для публичной страницы-портфолио фотографа (`pixora.com/ivanov` или поддомен). Доступна исключительно для фотографов на тарифах **PRO** и **STUDIO**.
- **Response (200 OK)**:
```json
{
  "photographer": {
    "id": "uuid",
    "name": "Иван Иванов",
    "studioName": "Ivanov Photography",
    "avatarUrl": "https://pub-xxx.r2.dev/branding/avatar.webp",
    "logoUrl": "https://pub-xxx.r2.dev/branding/logo.png",
    "phone": "+380501234567",
    "instagram": "@ivan_photo",
    "telegram": "@ivan_photo",
    "website": "https://ivanov.com",
    "customFooter": "© 2026 Ivanov Photography",
    "subscriptionTier": "PRO",
    "handle": "ivanov"
  },
  "galleries": [
    {
      "id": "gallery-uuid",
      "title": "Свадьба Анны и Михаила",
      "slug": "anna-michael",
      "accessToken": "random-token-hash",
      "shootDate": "2026-08-15T00:00:00.000Z",
      "allowDownload": true,
      "createdAt": "2026-08-16T12:00:00.000Z",
      "photoCount": 142,
      "coverUrl": "https://pub-xxx.r2.dev/galleries/.../preview.jpg"
    }
  ],
  "totalGalleries": 1
}
```
- **Response (403 Forbidden — TIER_RESTRICTED)**:
```json
{
  "error": "TIER_RESTRICTED",
  "message": "Персональна сторінка-портфоліо наразі доступна на тарифах «Профі» та «Студія».",
  "tier": "FREE"
}
```

### Получение галереи по красивому пути (Vanity Routing / Multi-tenancy)
- **Метод**: `GET`
- **URL**: `/api/client/galleries/by-slug?handle={handle}&slug={slug}`
- **Авторизация**: Public
- **Назначение**: Загрузка клиентской веб-галереи по персональному URL фотографа (`pixora.com/ivanov/summer-wedding`).
- **Response (200 OK)**:
```json
{
  "gallery": {
    "id": "uuid",
    "title": "Summer Wedding",
    "clientName": "Anna & Michael",
    "photos": [
      {
        "id": "photo-uuid",
        "previewUrl": "https://...",
        "thumbUrl": "https://...",
        "width": 2400,
        "height": 1600
      }
    ],
    "photographer": {
      "name": "Иван Иванов",
      "studioName": "Ivanov Photography",
      "avatarUrl": "https://..."
    }
  }
}
```
- **Response (403 Forbidden — TIER_RESTRICTED)**:
  - Возвращается, если фотограф находится на бесплатном тарифе «Старт», с безопасным `redirectUrl` на техническую ссылку `/g/{accessToken}`.
```json
{
  "error": "TIER_RESTRICTED",
  "message": "Персональні красиві посилання (/нікнейм/зйомка) доступні виключно на тарифах «Профі» та «Студія».",
  "accessToken": "random-hash",
  "redirectUrl": "/g/random-hash"
}
```

### Публичные данные галереи по техническому токену (для клиентов)
- **Метод**: `GET`
- **URL**: `/api/client/g/[accessToken]`
- **Авторизация**: Token
- **Response (200 OK)**:
```json
{
  "id": "uuid",
  "title": "Свадьба",
  "photographer": { "name": "Иван Иванов" },
  "photos": [...]
}
```

### Блокировка / разблокировка доступа клиентом (PIN-код или пароль)
- **Метод**: `POST`
- **URL**: `/api/client/g/[accessToken]/lock`
- **Авторизация**: Token
- **Request Body (JSON)**:
```json
{
  "pin": "1234"
}
```

### Лайк/Снятие лайка на фото (Добавление в избранное)
- **Метод**: `PATCH`
- **URL**: `/api/client/g/[accessToken]/photos/[photoId]`
- **Авторизация**: Token
- **Request Body (JSON)**:
```json
{
  "favorite": true
}
```
- **Response (200 OK)**:
```json
{ "success": true }
```

### Доступ к публичным данным по ID галереи
- **Метод**: `GET`
- **URL**: `/api/client/galleries/[id]`
- **Авторизация**: Public
- **Response (200 OK)**:
```json
{
  "title": "Свадьба"
}
```

### Отправка финального отбора фото клиентом фотографу
- **Метод**: `POST`
- **URL**: `/api/client/galleries/[id]/selections`
- **Авторизация**: Token
- **Request Body (JSON)**:
```json
{
  "clientName": "Anna",
  "clientEmail": "anna@example.com",
  "photoIds": ["uuid-1", "uuid-2"],
  "comment": "Сделайте теплее"
}
```
- **Response (200 OK)**:
```json
{ "success": true, "selectionId": "uuid" }
```

### Скачивание архива клиентом (учитывает настройки скачивания)
- **Метод**: `GET`
- **URL**: `/api/client/galleries/[id]/download`
- **Авторизация**: Token
- **Response (200 OK)**:
```json
{ "downloadUrl": "https://..." }
```

### Генерация токена для безопасного скачивания (Anti-hotlink)
- **Метод**: `POST`
- **URL**: `/api/client/galleries/[id]/download-token`
- **Авторизация**: Token
- **Request Body (JSON)**:
```json
{
  "email": "anna@example.com"
}
```
- **Response (200 OK)**:
```json
{ "token": "abc123xyz" }
```

### Скачивание отдельного фото клиентом
- **Метод**: `GET`
- **URL**: `/api/client/galleries/[id]/photos/[photoId]/download`
- **Авторизация**: Token

### Получение списка клиентских выборок (панель админа)
- **Метод**: `GET`
- **URL**: `/api/admin/galleries/[id]/selections`
- **Авторизация**: Session Cookie
- **Response (200 OK)**:
```json
[
  {
    "clientName": "Anna",
    "photoCount": 42,
    "status": "PENDING"
  }
]
```

### Удаление клиентской выборки
- **Метод**: `DELETE`
- **URL**: `/api/admin/galleries/[id]/selections/[selectionId]`
- **Авторизация**: Session Cookie
- **Response (200 OK)**:
```json
{ "success": true }
```

### Экспорт отбора для Adobe Lightroom в 1 клик
- **Метод**: `GET`
- **URL**: `/api/admin/galleries/[id]/selections/[selectionId]/export?format={txt|csv|json}`
- **Авторизация**: Session Cookie
- **Требование тарифа**: **PRO** или **STUDIO** (на тарифе **START** возвращает `403 TIER_RESTRICTED`).
- **Query Parameters**:
  - `format` (optional, default `"txt"`):
    - `"txt"`: Текстовый файл с именами фото через запятую/пробел, оптимизированный для вставки в строку фильтра/поиска Adobe Lightroom Library Filter (`IMG_001.CR3, IMG_002.CR3`). Заголовок `Content-Disposition: attachment; filename="lightroom_selection_Anna.txt"`.
    - `"csv"`: Таблица `Index,OriginalFileName,PhotoId,FileSizeBytes` для отчетности и студийного учета.
    - `"json"`: Массив объектов фото `{ id, originalName, fileSize }`.
- **Response (200 OK — format=json)**:
```json
[
  {
    "id": "photo-uuid-1",
    "originalName": "IMG_4821.CR3",
    "fileSize": 32541000
  },
  {
    "id": "photo-uuid-2",
    "originalName": "IMG_4822.CR3",
    "fileSize": 29810000
  }
]
```

---

## Billing & Subscription Tiers

### Сетка тарифных планов и жесткие лимиты

| Функция | Тариф «Старт» (Бесплатный) | Тариф «Профи» ($19/mo — Хит) | Тариф «Студия» ($39/mo) |
| :--- | :--- | :--- | :--- |
| **Объем хранилища** | **15 ГБ** | **250 ГБ** | **1 ТБ (1000 ГБ)** |
| **Число активных галерей** | До 5 галерей | **Неограниченно** | **Неограниченно** |
| **Срок жизни галереи** | **30 дней** (авто-архивация) | **Без ограничений** | **Без ограничений** |
| **Водяной знак** | Системный Pixora на всех превью | Отключаемый / Свой логотип | Полное удаление копирайтов |
| **Персональные ссылки** | Только `/g/random-hash` | **Свой никнейм `/ivanov/slug`** | **`/ivanov/slug` + White-label** |
| **Экспорт в Lightroom в 1 клик** | ❌ Заблокирован | ✅ **Разблокирован** | ✅ **Разблокирован** |
| **Защита паролем / PIN** | ❌ Нет | ✅ **Да** | ✅ **Да** |
| **Приоритет отдачи CDN** | Стандартный | Стандартный | ⚡ **Высокий приоритет CDN** |

### Создать Stripe Checkout Session для оплаты подписки
- **Метод**: `POST`
- **URL**: `/api/admin/billing/checkout`
- **Авторизация**: Session Cookie
- **Request Body (JSON)**:
```json
{
  "tier": "PRO",
  "interval": "month"
}
```
- **Response (200 OK)**:
```json
{
  "url": "https://checkout.stripe.com/c/pay/cs_test_..."
}
```

### Генерация ссылки на Stripe Customer Portal
- **Метод**: `POST`
- **URL**: `/api/admin/billing/portal`
- **Авторизация**: Session Cookie
- **Response (200 OK)**:
```json
{
  "url": "https://billing.stripe.com/p/session/test_..."
}
```

### Текущий статус подписки фотографа и лимиты
- **Метод**: `GET`
- **URL**: `/api/admin/billing/status`
- **Авторизация**: Session Cookie
- **Response (200 OK)**:
```json
{
  "tier": "PRO",
  "active": true,
  "expiresAt": "2026-12-31T00:00:00Z",
  "usedBytes": 42949672960,
  "limitBytes": 268435456000,
  "activeGalleriesCount": 12,
  "maxGalleries": null
}
```

### Синхронизация сессии после успешного возврата из Stripe
- **Метод**: `POST`
- **URL**: `/api/admin/billing/sync-session`
- **Авторизация**: Session Cookie
- **Response (200 OK)**:
```json
{ "success": true }
```

### Перерасчет и синхронизация использованного дискового пространства
- **Метод**: `POST`
- **URL**: `/api/admin/billing/sync-storage`
- **Авторизация**: Session Cookie
- **Response (200 OK)**:
```json
{
  "usedBytes": 42949672960,
  "limitBytes": 268435456000,
  "percentage": 16.0
}
```

### Обработчик вебхуков Stripe (Stripe Webhook Handler)
- **Метод**: `POST`
- **URL**: `/api/webhooks/stripe`
- **Авторизация**: Stripe Signature Header (`stripe-signature`)
- **События**: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_succeeded`, `invoice.payment_failed`.

---

