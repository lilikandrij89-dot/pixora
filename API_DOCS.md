# Pixora API Documentation

## Обзор (Overview)
Данный документ описывает публичные и внутренние API эндпоинты платформы Pixora.
API позволяет управлять галереями, фотографиями, профилем фотографа, а также получать данные для клиентской части.

### Базовые URL
- **Production**: `https://pixora-ashy-iota.vercel.app`
- **Local**: `http://localhost:3000`

### Авторизация
Большинство `/api/admin/*` маршрутов требуют авторизации на основе сессионной куки, которая устанавливается при успешном логине (`/api/auth/login`).
Внешний фронтенд при кросс-доменных запросах должен передавать credentials (куки):
```javascript
fetch('https://pixora-ashy-iota.vercel.app/api/admin/galleries', {
  credentials: 'omit', // или 'include' для авторизованных запросов
})
```

---

## 1. Авторизация (Auth)

### Регистрация
- **URL**: `/api/auth/register`
- **Метод**: `POST`
- **Request Body**: 
  ```json
  {
    "email": "user@example.com",
    "password": "securepassword",
    "name": "Иван Иванов"
  }
  ```
- **Response**: `200 OK`
  ```json
  { "id": "uuid", "email": "user@example.com", "name": "Иван Иванов" }
  ```

### Логин
- **URL**: `/api/auth/login`
- **Метод**: `POST`
- **Request Body**: 
  ```json
  {
    "email": "user@example.com",
    "password": "securepassword"
  }
  ```
- **Response**: `200 OK` (устанавливает session cookie)

### Текущий пользователь
- **URL**: `/api/auth/me`
- **Метод**: `GET`
- **Response**: `200 OK`
  ```json
  { "id": "...", "email": "...", "name": "...", "tier": "PRO" }
  ```

---

## 2. Галереи (Admin Galleries)

### Получить все галереи фотографа
- **URL**: `/api/admin/galleries`
- **Метод**: `GET`
- **Response**: `200 OK`
  ```json
  [
    {
      "id": "uuid",
      "title": "Свадьба",
      "status": "DRAFT",
      "coverUrl": "..."
    }
  ]
  ```

### Создать галерею
- **URL**: `/api/admin/galleries`
- **Метод**: `POST`
- **Request Body**:
  ```json
  {
    "title": "Love Story",
    "clientName": "Anna & John"
  }
  ```
- **Response**: `201 Created`

### Получить галерею по ID
- **URL**: `/api/admin/galleries/[id]`
- **Метод**: `GET`

### Обновить галерею
- **URL**: `/api/admin/galleries/[id]`
- **Метод**: `PATCH`
- **Request Body**:
  ```json
  {
    "title": "Новое название",
    "status": "PUBLISHED"
  }
  ```

### Удалить галерею
- **URL**: `/api/admin/galleries/[id]`
- **Метод**: `DELETE`

---

## 3. Фотографии (Photos)

### Загрузить фото (FormData)
- **URL**: `/api/admin/galleries/[id]/photos`
- **Метод**: `POST`
- **Request Body**: `multipart/form-data`
  - `file`: файл изображения

### Удалить фото
- **URL**: `/api/admin/galleries/[id]/photos/[photoId]`
- **Метод**: `DELETE`

---

## 4. Клиентская часть (Client View)

### Получить публичную галерею
- **URL**: `/api/client/g/[accessToken]`
- **Метод**: `GET`
- **Описание**: Получение данных галереи для отображения клиенту без авторизации (по токену доступа).
- **Response**: `200 OK`
  ```json
  {
    "id": "uuid",
    "title": "Свадьба",
    "photos": [...],
    "photographer": { "name": "..." }
  }
  ```

### Отправить отбор клиентом
- **URL**: `/api/client/galleries/[id]/selections`
- **Метод**: `POST`
- **Request Body**:
  ```json
  {
    "clientName": "Anna",
    "clientEmail": "anna@example.com",
    "photoIds": ["photo-uuid-1", "photo-uuid-2"],
    "comment": "Сделайте теплее"
  }
  ```
- **Response**: `200 OK`

---

## 5. Биллинг (Billing & Stripe)

### Создать сессию оплаты (Checkout)
- **URL**: `/api/admin/billing/checkout`
- **Метод**: `POST`
- **Request Body**: `{ "tier": "PRO" }`

### Портал управления подпиской
- **URL**: `/api/admin/billing/portal`
- **Метод**: `POST`

### Статус биллинга
- **URL**: `/api/admin/billing/status`
- **Метод**: `GET`

### Синхронизация сессии/хранилища
- **URL**: `/api/admin/billing/sync-session` (POST)
- **URL**: `/api/admin/billing/sync-storage` (POST)

---

## 6. Профиль и Настройки (Profile & Brand)

### Профиль фотографа
- **URL**: `/api/admin/profile`
- **Метод**: `GET, PATCH`

### Загрузить ассет бренда (логотип, водяной знак)
- **URL**: `/api/admin/upload-brand-asset`
- **Метод**: `POST`

---

## 7. Расширенные роуты галерей (Advanced Admin Gallery)

### Аналитика галереи
- **URL**: `/api/admin/galleries/[id]/analytics`
- **Метод**: `GET`

### Скачать галерею (Admin ZIP)
- **URL**: `/api/admin/galleries/[id]/download`
- **Метод**: `GET`

### Разделы галереи (Sections)
- **URL**: `/api/admin/galleries/[id]/sections`
- **Метод**: `POST`

### Выборки клиентов (Selections)
- **URL**: `/api/admin/galleries/[id]/selections`
- **Метод**: `GET`
- **URL**: `/api/admin/galleries/[id]/selections/[selectionId]`
- **Метод**: `DELETE`
- **URL**: `/api/admin/galleries/[id]/selections/[selectionId]/export`
- **Метод**: `GET` (Экспорт для Lightroom)

### Массовые операции и обработка фото
- **URL**: `/api/admin/galleries/[id]/photos/batch`
- **Метод**: `DELETE`
- **URL**: `/api/admin/galleries/[id]/photos/process`
- **Метод**: `POST`
- **URL**: `/api/admin/galleries/[id]/photos/upload-url`
- **Метод**: `POST` (Получение presigned URL)

---

## 8. Расширенные клиентские роуты (Advanced Client)

### Управление доступом клиента
- **URL**: `/api/client/g/[accessToken]/lock`
- **Метод**: `POST` (Блокировка доступа)
- **URL**: `/api/client/g/[accessToken]/photos/[photoId]`
- **Метод**: `PATCH`

### Данные по ID галереи
- **URL**: `/api/client/galleries/[id]`
- **Метод**: `GET`

### Скачивание для клиента (ZIP и фото)
- **URL**: `/api/client/galleries/[id]/download`
- **Метод**: `GET`
- **URL**: `/api/client/galleries/[id]/download-token`
- **Метод**: `POST`
- **URL**: `/api/client/galleries/[id]/photos/[photoId]/download`
- **Метод**: `GET`

---

## 9. Webhooks
- **URL**: `/api/webhooks/stripe`
- **Метод**: `POST`

---

## Обработка Ошибок (Error Handling)
Платформа возвращает стандартизированные ошибки:
- `400 Bad Request` — Неверные параметры (Zod validation error).
- `401 Unauthorized` — Пользователь не авторизован (отсутствует или истекла сессия).
- `403 Forbidden` — Нет прав доступа (например, чужая галерея) или превышен лимит тарифа (Quota Exceeded).
- `404 Not Found` — Ресурс не найден.
- `500 Internal Server Error` — Внутренняя ошибка сервера.

Пример ответа с ошибкой:
```json
{
  "error": "Текст ошибки",
  "details": ["Подробности валидации"]
}
```

---

## Пример использования (Frontend Fetch Client)
```javascript
const API_URL = "https://pixora-ashy-iota.vercel.app";

async function fetchGalleries() {
  try {
    const response = await fetch(`${API_URL}/api/admin/galleries`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json"
      },
      credentials: "omit"
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to fetch");
    }
    
    const data = await response.json();
    return data;
  } catch (err) {
    console.error("API Error:", err);
  }
}
```
