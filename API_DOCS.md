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
  "bio": "Свадебный фотограф",
  "instagram": "@ivan_photo",
  "watermarkEnabled": true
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
  "bio": "Свадебный фотограф",
  "instagram": "@ivan_photo",
  "watermarkEnabled": true
}
```
- **Response (200 OK)**:
```json
{ "success": true }
```

### Загрузка ассетов бренда (аватар, лого, вотермарк)
- **Метод**: `POST`
- **URL**: `/api/admin/upload-brand-asset`
- **Авторизация**: Session Cookie
- **Request Body (FormData / JS)**:
```javascript
// Формат: multipart/form-data
// Поле "type": "avatar" | "logo" | "watermark"
// Поле "file": <Файл изображения (JPEG, PNG, WEBP)>

const formData = new FormData();
formData.append("type", "avatar");
formData.append("file", fileInput.files[0]);
```
- **Response (200 OK)**:
```json
{
  "url": "https://s3.amazonaws.com/.../avatar.jpg"
}
```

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

### Публичные данные галереи по токену (для клиентов)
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

### Блокировка доступа клиентом (пин-код или пароль)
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

### Экспорт имен файлов для Lightroom (Копирование списка)
- **Метод**: `GET`
- **URL**: `/api/admin/galleries/[id]/selections/[selectionId]/export`
- **Авторизация**: Session Cookie
- **Response (200 OK)**:
```json
{
  "filenames": ["IMG_001.jpg", "IMG_002.jpg"]
}
```

---

## Billing & Webhooks

### Создать Stripe Checkout Session для оплаты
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
  "url": "https://checkout.stripe.com/..."
}
```

### Генерация ссылки на Stripe Portal для управления картой
- **Метод**: `POST`
- **URL**: `/api/admin/billing/portal`
- **Авторизация**: Session Cookie
- **Response (200 OK)**:
```json
{
  "url": "https://billing.stripe.com/..."
}
```

### Текущий статус подписки фотографа
- **Метод**: `GET`
- **URL**: `/api/admin/billing/status`
- **Авторизация**: Session Cookie
- **Response (200 OK)**:
```json
{
  "tier": "PRO",
  "active": true,
  "expiresAt": "2024-12-31T00:00:00Z"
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

### Перерасчет и синхронизация использованного места (Storage)
- **Метод**: `POST`
- **URL**: `/api/admin/billing/sync-storage`
- **Авторизация**: Session Cookie
- **Response (200 OK)**:
```json
{
  "usedBytes": 10485760,
  "limitBytes": 107374182400
}
```

### Обработчик событий от Stripe (invoice.paid, etc)
- **Метод**: `POST`
- **URL**: `/api/webhooks/stripe`
- **Авторизация**: Public

---

