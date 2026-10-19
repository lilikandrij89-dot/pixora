"use client";

import React, { useState } from "react";
import { Search, Download, Copy, Check, ChevronRight, Terminal } from "lucide-react";

// Types
type HttpMethod = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

interface Endpoint {
  id: string;
  method: HttpMethod;
  path: string;
  description: string;
  auth: "Session Cookie" | "Public" | "Token";
  req?: string;
  res?: string;
}

interface Category {
  id: string;
  name: string;
  endpoints: Endpoint[];
}

// Full API Data Map
const apiData: Category[] = [
  {
    id: "auth",
    name: "Authentication & Profile",
    endpoints: [
      { id: "register", method: "POST", path: "/api/auth/register", description: "Реєстрація нового фотографа", auth: "Public", req: `{
  "email": "user@example.com",
  "password": "securepassword",
  "name": "Іван Коваленко"
}`, res: `{
  "id": "uuid",
  "email": "user@example.com",
  "name": "Іван Коваленко"
}` },
      { id: "login", method: "POST", path: "/api/auth/login", description: "Вхід та встановлення сесійної куки", auth: "Public", req: `{
  "email": "user@example.com",
  "password": "securepassword"
}`, res: `{
  "id": "uuid",
  "email": "user@example.com"
}` },
      { id: "logout", method: "POST", path: "/api/auth/logout", description: "Вихід та видалення сесійної куки", auth: "Session Cookie", res: `{ "success": true }` },
      { id: "me", method: "GET", path: "/api/auth/me", description: "Отримання даних поточного користувача", auth: "Session Cookie", res: `{
  "id": "uuid",
  "email": "user@example.com",
  "tier": "PRO"
}` },
      { id: "profile-get", method: "GET", path: "/api/admin/profile", description: "Отримати профіль фотографа (налаштування бренду, нікнейм, контакти)", auth: "Session Cookie", res: `{
  "name": "Іван Коваленко",
  "studioName": "Kovalenko Studio",
  "handle": "kovalenko",
  "bio": "Весільний фотограф",
  "phone": "+380501234567",
  "instagram": "@ivan_photo",
  "telegram": "@ivan_photo",
  "website": "https://kovalenko.com",
  "customFooter": "© 2026 Kovalenko Studio",
  "watermarkEnabled": true,
  "avatarUrl": "https://pub-xxx.r2.dev/branding/avatar.webp",
  "logoUrl": "https://pub-xxx.r2.dev/branding/logo.png",
  "subscriptionTier": "PRO"
}` },
      { id: "profile-patch", method: "PATCH", path: "/api/admin/profile", description: "Оновлення профілю та брендингу (нікнейм handle вимагає тариф PRO/STUDIO)", auth: "Session Cookie", req: `{
  "name": "Іван Коваленко",
  "studioName": "Kovalenko Studio",
  "handle": "kovalenko",
  "phone": "+380501234567",
  "instagram": "@ivan_photo",
  "telegram": "@ivan_photo",
  "website": "https://kovalenko.com",
  "customFooter": "© 2026 Kovalenko Studio",
  "watermarkEnabled": true
}`, res: `{
  "success": true,
  "handle": "kovalenko"
}` },
      { id: "check-handle", method: "GET", path: "/api/admin/profile/check-handle", description: "Миттєва перевірка доступності персонального нікнейму (?handle=xxx)", auth: "Session Cookie", res: `{
  "available": true,
  "handle": "kovalenko"
}` },
      { id: "upload-brand", method: "POST", path: "/api/admin/upload-brand-asset", description: "Завантаження брендового ресурсу (аватар 512×512 WebP / логотип 800×400 PNG) з Magic Bytes валідацією та санітизацією Sharp", auth: "Session Cookie", req: `// Підтримує FormData або JSON Base64
const formData = new FormData();
formData.append("type", "avatar"); // або "logo"
formData.append("file", fileInput.files[0]);`, res: `{
  "success": true,
  "publicUrl": "https://pub-xxx.r2.dev/branding/avatar-uuid.webp",
  "key": "branding/avatar-uuid.webp",
  "width": 512,
  "height": 512,
  "size": 42150,
  "format": "webp"
}` },
      { id: "proxy-image", method: "GET", path: "/api/admin/proxy-image", description: "Безпечний серверний проксі для кадрування/редактора (обхід CORS, захист від Canvas Tainting, пряме S3-читання)", auth: "Session Cookie", res: `// Повертає чистий бінарний потік зображення з заголовками:
// Content-Type: image/webp
// Access-Control-Allow-Origin: *` },
    ],
  },
  {
    id: "admin-galleries",
    name: "Admin Galleries",
    endpoints: [
      { id: "get-galleries", method: "GET", path: "/api/admin/galleries", description: "Список усіх галерей фотографа", auth: "Session Cookie", res: `[
  {
    "id": "uuid",
    "title": "Весілля Анни",
    "status": "DRAFT",
    "coverUrl": "..."
  }
]` },
      { id: "create-gallery", method: "POST", path: "/api/admin/galleries", description: "Створення нового альбому / галереї", auth: "Session Cookie", req: `{
  "title": "Весілля Анни та Михайла",
  "clientName": "Anna & Michael",
  "date": "2024-08-15",
  "location": "Київ",
  "status": "DRAFT"
}`, res: `{
  "id": "new-uuid",
  "title": "Весілля Анни та Михайла",
  "status": "DRAFT"
}` },
      { id: "get-gallery", method: "GET", path: "/api/admin/galleries/[id]", description: "Отримати всі деталі галереї (вкл. фото та налаштування)", auth: "Session Cookie", res: `{
  "id": "uuid",
  "title": "Весілля",
  "photos": [...],
  "settings": { "downloadEnabled": true }
}` },
      { id: "update-gallery", method: "PATCH", path: "/api/admin/galleries/[id]", description: "Оновити налаштування галереї (публікація, зміна обкладинки)", auth: "Session Cookie", req: `{
  "status": "PUBLISHED",
  "coverUrl": "https://...",
  "settings": { "downloadEnabled": false }
}`, res: `{ "success": true }` },
      { id: "delete-gallery", method: "DELETE", path: "/api/admin/galleries/[id]", description: "Видалити галерею та всі її фотографії", auth: "Session Cookie", res: `{ "success": true }` },
      { id: "analytics", method: "GET", path: "/api/admin/galleries/[id]/analytics", description: "Статистика переглядів та завантажень", auth: "Session Cookie", res: `{
  "views": 142,
  "downloads": 5,
  "favorites": 12
}` },
      { id: "download", method: "GET", path: "/api/admin/galleries/[id]/download", description: "Завантажити повний архів усіх фото (генерація ZIP)", auth: "Session Cookie", res: `{
  "downloadUrl": "https://s3.amazonaws.com/temp-zip-url.zip"
}` },
      { id: "sections", method: "POST", path: "/api/admin/galleries/[id]/sections", description: "Керування розділами (наприклад: \"Ранок нареченої\", \"Церемонія\")", auth: "Session Cookie", req: `{
  "name": "Ранок нареченої"
}`, res: `{
  "id": "section-uuid",
  "name": "Ранок нареченої"
}` },
    ],
  },
  {
    id: "photos",
    name: "Photos Management",
    endpoints: [
      { id: "upload", method: "POST", path: "/api/admin/galleries/[id]/photos", description: "Пряме завантаження фотографій у галерею", auth: "Session Cookie", req: `// Формат: multipart/form-data
// Поле "file": <Файл зображення (JPEG, PNG)>
// Поле "sectionId" (опціонально): <ID розділу>

const formData = new FormData();
formData.append("file", fileInput.files[0]);
formData.append("sectionId", "uuid");`, res: `{
  "id": "photo-uuid",
  "url": "https://...",
  "filename": "IMG_001.jpg"
}` },
      { id: "upload-url", method: "POST", path: "/api/admin/galleries/[id]/photos/upload-url", description: "Генерація Presigned URL для прямого завантаження в S3 (для великих файлів)", auth: "Session Cookie", req: `{
  "filename": "IMG_001.jpg",
  "contentType": "image/jpeg",
  "size": 5242880
}`, res: `{
  "uploadUrl": "https://s3...",
  "photoId": "uuid"
}` },
      { id: "delete", method: "DELETE", path: "/api/admin/galleries/[id]/photos/[photoId]", description: "Видалити одне фото", auth: "Session Cookie", res: `{ "success": true }` },
      { id: "batch-delete", method: "DELETE", path: "/api/admin/galleries/[id]/photos/batch", description: "Масове видалення фотографій", auth: "Session Cookie", req: `{
  "photoIds": ["uuid-1", "uuid-2"]
}`, res: `{ "success": true, "deletedCount": 2 }` },
      { id: "process", method: "POST", path: "/api/admin/galleries/[id]/photos/process", description: "Запуск фонової обробки (водяні знаки, ресайз)", auth: "Session Cookie", req: `{
  "photoIds": ["uuid-1", "uuid-2"]
}`, res: `{ "jobId": "job-uuid", "status": "processing" }` },
    ],
  },
  {
    id: "client-access",
    name: "Client Access & Selections",
    endpoints: [
      { id: "client-portfolio", method: "GET", path: "/api/client/portfolio/[handle]", description: "Публічна персональна сторінка-портфоліо фотографа (PRO / STUDIO)", auth: "Public", res: `{
  "photographer": {
    "name": "Іван Коваленко",
    "studioName": "Kovalenko Studio",
    "handle": "kovalenko",
    "avatarUrl": "https://pub-xxx.r2.dev/branding/avatar.webp",
    "subscriptionTier": "PRO"
  },
  "galleries": [
    {
      "id": "uuid",
      "title": "Summer Wedding",
      "slug": "summer-wedding",
      "photoCount": 120,
      "coverUrl": "https://..."
    }
  ],
  "totalGalleries": 1
}` },
      { id: "client-by-slug", method: "GET", path: "/api/client/galleries/by-slug", description: "Отримання клієнтської галереї за красивим персональним посиланням (?handle=xxx&slug=yyy)", auth: "Public", res: `{
  "gallery": {
    "id": "uuid",
    "title": "Summer Wedding",
    "clientName": "Anna & Michael",
    "photos": [...]
  }
}` },
      { id: "client-gallery", method: "GET", path: "/api/client/g/[accessToken]", description: "Публічні дані галереї за технічним хеш-токеном (для клієнтів)", auth: "Token", res: `{
  "id": "uuid",
  "title": "Весілля",
  "photographer": { "name": "Іван Коваленко" },
  "photos": [...]
}` },
      { id: "client-lock", method: "POST", path: "/api/client/g/[accessToken]/lock", description: "Блокування або розблокування доступу клієнтом (пін-код або пароль)", auth: "Token", req: `{
  "pin": "1234"
}` },
      { id: "client-photo-patch", method: "PATCH", path: "/api/client/g/[accessToken]/photos/[photoId]", description: "Лайк / зняття лайка на фото (додавання до обраного)", auth: "Token", req: `{
  "favorite": true
}` },
      { id: "client-gallery-id", method: "GET", path: "/api/client/galleries/[id]", description: "Доступ до публічних даних за ID галереї", auth: "Public", res: `{
  "title": "Весілля"
}` },
      { id: "client-selections", method: "POST", path: "/api/client/galleries/[id]/selections", description: "Відправка фінальної вибірки фото клієнтом фотографу", auth: "Token", req: `{
  "clientName": "Анна",
  "clientEmail": "anna@example.com",
  "photoIds": ["uuid-1", "uuid-2"],
  "comment": "Зробіть тепліші кольори"
}`, res: `{ "success": true, "selectionId": "uuid" }` },
      { id: "client-download", method: "GET", path: "/api/client/galleries/[id]/download", description: "Завантаження архіву клієнтом (враховує налаштування скачування)", auth: "Token", res: `{ "downloadUrl": "https://..." }` },
      { id: "client-download-token", method: "POST", path: "/api/client/galleries/[id]/download-token", description: "Генерація токена для безпечного скачування (Anti-hotlink)", auth: "Token", req: `{
  "email": "anna@example.com"
}`, res: `{ "token": "abc123xyz" }` },
      { id: "client-photo-dl", method: "GET", path: "/api/client/galleries/[id]/photos/[photoId]/download", description: "Завантаження окремого фото клієнтом", auth: "Token" },
      { id: "admin-selections", method: "GET", path: "/api/admin/galleries/[id]/selections", description: "Отримання списку клієнтських вибірок (панель адміністратора)", auth: "Session Cookie", res: `[
  {
    "clientName": "Анна",
    "photoCount": 42,
    "status": "PENDING"
  }
]` },
      { id: "admin-sel-del", method: "DELETE", path: "/api/admin/galleries/[id]/selections/[selectionId]", description: "Видалення клієнтської вибірки", auth: "Session Cookie", res: `{ "success": true }` },
      { id: "admin-sel-exp", method: "GET", path: "/api/admin/galleries/[id]/selections/[selectionId]/export", description: "Експорт відбору для Adobe Lightroom в 1 клік (?format=txt|csv|json, тариф PRO/STUDIO)", auth: "Session Cookie", res: `// format=txt: повертає список імен для пошуку в Lightroom
// format=json:
[
  { "id": "uuid", "originalName": "IMG_001.CR3", "fileSize": 25000000 }
]` },
    ],
  },
  {
    id: "billing",
    name: "Billing & Subscription Tiers",
    endpoints: [
      { id: "checkout", method: "POST", path: "/api/admin/billing/checkout", description: "Створити Stripe Checkout Session (Тарифи: PRO $19/mo, STUDIO $39/mo)", auth: "Session Cookie", req: `{
  "tier": "PRO",
  "interval": "month"
}`, res: `{
  "url": "https://checkout.stripe.com/..."
}` },
      { id: "portal", method: "POST", path: "/api/admin/billing/portal", description: "Генерація посилання на Stripe Portal для керування карткою та підпискою", auth: "Session Cookie", res: `{
  "url": "https://billing.stripe.com/..."
}` },
      { id: "status", method: "GET", path: "/api/admin/billing/status", description: "Поточний статус підписки, ліміт сховища (15 ГБ / 250 ГБ / 1 ТБ) та активні галереї", auth: "Session Cookie", res: `{
  "tier": "PRO",
  "active": true,
  "expiresAt": "2026-12-31T00:00:00Z",
  "usedBytes": 42949672960,
  "limitBytes": 268435456000,
  "activeGalleriesCount": 12
}` },
      { id: "sync-session", method: "POST", path: "/api/admin/billing/sync-session", description: "Синхронізація сесії після успішного повернення зі Stripe", auth: "Session Cookie", res: `{ "success": true }` },
      { id: "sync-storage", method: "POST", path: "/api/admin/billing/sync-storage", description: "Перерахунок та синхронізація використаного місця згідно тарифного ліміту", auth: "Session Cookie", res: `{
  "usedBytes": 42949672960,
  "limitBytes": 268435456000,
  "percentage": 16.0
}` },
      { id: "stripe-webhook", method: "POST", path: "/api/webhooks/stripe", description: "Обробник подій Stripe (checkout, invoice, customer.subscription.*)", auth: "Public" },
    ],
  }
];

const MethodBadge = ({ method }: { method: HttpMethod }) => {
  const colors = {
    GET: "text-sky-800 bg-sky-50 border-sky-200",
    POST: "text-emerald-800 bg-emerald-50 border-emerald-200",
    PATCH: "text-amber-800 bg-amber-50 border-amber-200",
    PUT: "text-amber-800 bg-amber-50 border-amber-200",
    DELETE: "text-rose-800 bg-rose-50 border-rose-200"
  };
  return (
    <span className={`px-2.5 py-1 text-xs font-bold rounded-lg border ${colors[method]}`}>
      {method}
    </span>
  );
};

export default function ApiDocsPage() {
  const [env, setEnv] = useState<"production" | "local">("production");
  const [search, setSearch] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const baseUrl = env === "production" ? "https://pixora-ashy-iota.vercel.app" : "http://localhost:3000";

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredData = apiData.map(cat => ({
    ...cat,
    endpoints: cat.endpoints.filter(ep => 
      ep.path.toLowerCase().includes(search.toLowerCase()) || 
      ep.description.toLowerCase().includes(search.toLowerCase())
    )
  })).filter(cat => cat.endpoints.length > 0);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1C1317] font-sans selection:bg-[#5C1D2E] selection:text-white">
      
      {/* Header */}
      <header className="h-16 border-b border-[#E8DCD5] flex items-center justify-between px-6 sticky top-0 bg-white/90 backdrop-blur-md z-50 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#5C1D2E] text-white flex items-center justify-center">
            <Terminal className="w-4 h-4" />
          </div>
          <h1 className="text-[#1C1317] font-semibold text-lg tracking-tight font-serif">Pixora API Reference</h1>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="flex items-center bg-[#F5EFEB] rounded-xl p-1 border border-[#E8DCD5]">
            <button 
              onClick={() => setEnv("production")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${env === "production" ? "bg-white text-[#1C1317] shadow-xs" : "text-[#5C4E55] hover:text-[#1C1317]"}`}
            >
              Production
            </button>
            <button 
              onClick={() => setEnv("local")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${env === "local" ? "bg-white text-[#1C1317] shadow-xs" : "text-[#5C4E55] hover:text-[#1C1317]"}`}
            >
              Localhost
            </button>
          </div>
        </div>
      </header>

      <div className="flex max-w-[1600px] mx-auto">
        {/* Sidebar */}
        <aside className="w-72 border-r border-[#E8DCD5] h-[calc(100vh-4rem)] sticky top-16 overflow-y-auto p-6 hidden lg:block bg-white/50 scrollbar-none">
          <div className="relative mb-6">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#7A6B72]" />
            <input 
              type="text" 
              placeholder="Пошук ендпоінтів..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white border border-[#E8DCD5] text-xs rounded-xl pl-9 pr-4 py-2.5 focus:outline-none focus:border-[#5C1D2E] focus:ring-1 focus:ring-[#5C1D2E]/20 transition-all text-[#1C1317] placeholder:text-[#A8989F] shadow-xs"
            />
          </div>

          <nav className="space-y-6">
            {filteredData.map(category => (
              <div key={category.id}>
                <h3 className="text-xs font-bold text-[#7A6B72] uppercase tracking-wider mb-2.5 pl-2">
                  {category.name}
                </h3>
                <ul className="space-y-1">
                  {category.endpoints.map(ep => (
                    <li key={ep.id}>
                      <a 
                        href={`#${ep.id}`}
                        className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#5C4E55] hover:text-[#1C1317] hover:bg-[#F5EFEB] transition-colors group"
                      >
                        <span className={`text-[10px] font-bold w-10 ${
                          ep.method === 'GET' ? 'text-sky-700' : 
                          ep.method === 'POST' ? 'text-emerald-700' : 
                          ep.method === 'DELETE' ? 'text-rose-700' : 'text-amber-700'
                        }`}>{ep.method}</span>
                        <span className="truncate">{ep.path.replace('/api', '')}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8 lg:p-12 overflow-y-auto">
          <div className="max-w-4xl mx-auto space-y-12 pb-20">
            
            {/* Quick Start Guide */}
            <div className="space-y-6">
              <h1 className="text-4xl font-bold text-[#1C1317] font-serif tracking-tight">API & Інтеграція</h1>
              <p className="text-[#5C4E55] leading-relaxed text-base">
                Повний довідник та документація для роботи з API платформою Pixora.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                {/* Environment Info */}
                <div className="bg-white border border-[#E8DCD5] rounded-2xl p-6 shadow-xs">
                  <h3 className="text-base font-semibold text-[#1C1317] mb-2 flex items-center gap-2">
                    <div className={`w-2.5 h-2.5 rounded-full ${env === 'production' ? 'bg-emerald-500' : 'bg-amber-500'} animate-pulse`} />
                    Поточне середовище
                  </h3>
                  <p className="text-xs text-[#5C4E55] mb-4">
                    Усі приклади запитів нижче автоматично використовують цей базовий URL.
                  </p>
                  <code className="block bg-[#FAF8F5] border border-[#E8DCD5] p-3 rounded-xl text-[#5C1D2E] text-xs font-mono font-bold break-all">
                    {baseUrl}
                  </code>
                </div>

                {/* Postman Guide */}
                <div className="bg-white border border-[#E8DCD5] rounded-2xl p-6 shadow-xs">
                  <h3 className="text-base font-semibold text-[#1C1317] mb-2">Тестування у Postman</h3>
                  <p className="text-xs text-[#5C4E55] mb-4">
                    Завантажте готову колекцію зі всіма налаштованими маршрутами платформи.
                  </p>
                  <a 
                    href="/pixora-api-collection.json" 
                    download
                    className="inline-flex items-center gap-2 bg-[#5C1D2E] hover:bg-[#4A1725] text-white px-5 py-2.5 rounded-xl text-xs font-semibold transition-colors shadow-xs"
                  >
                    <Download className="w-4 h-4" />
                    Завантажити JSON Колекцію
                  </a>
                </div>
              </div>

              {/* Nuances & Details */}
              <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-6">
                <h4 className="text-amber-900 font-bold text-sm mb-3">🛠 Пам&apos;ятка для інтеграції:</h4>
                <ul className="list-disc list-inside space-y-2 text-xs text-amber-900/90 leading-relaxed font-medium">
                  <li><strong>Єдиний API URL:</strong> Усі запити мають направлятись на <code>https://pixora-ashy-iota.vercel.app</code> або ваш локальний порт.</li>
                  <li><strong>CORS політика:</strong> Браузер вимагає коректних origin заголовків. Для локальної розробки порт повинен бути дозволений у whitelist бекенду.</li>
                  <li><strong>Авторизаційні Cookies (credentials):</strong> Для всіх захищених <code>/api/admin/*</code> роутів у клієнтському <code>fetch</code> обов&apos;язково вказуйте <code>credentials: &apos;include&apos;</code>.</li>
                  <li><strong>Postman:</strong> Перед імпортом колекції вкажіть змінну середовища <code>{`{{baseUrl}}`}</code>.</li>
                </ul>
              </div>
            </div>

            {/* Endpoints Listing */}
            {filteredData.map(category => (
              <section key={category.id} className="space-y-6">
                <div className="border-b border-[#E8DCD5] pb-3">
                  <h2 className="text-xl font-bold font-serif text-[#1C1317]">{category.name}</h2>
                </div>

                <div className="space-y-6">
                  {category.endpoints.map(ep => (
                    <div 
                      key={ep.id} 
                      id={ep.id}
                      className="bg-white border border-[#E8DCD5] rounded-2xl overflow-hidden scroll-mt-24 transition-all hover:border-[#5C1D2E]/40 hover:shadow-md shadow-xs"
                    >
                      {/* Endpoint Header */}
                      <div className="p-4 sm:p-5 border-b border-[#E8DCD5] flex flex-wrap gap-4 items-center justify-between bg-[#FCFAF8]">
                        <div className="flex items-center gap-3">
                          <MethodBadge method={ep.method} />
                          <code className="font-mono text-xs sm:text-sm font-semibold text-[#1C1317]">
                            {ep.path}
                          </code>
                        </div>
                        <div className="flex items-center gap-2 sm:gap-3">
                          <span className={`text-xs px-2.5 py-1 rounded-full font-medium border ${
                            ep.auth === 'Public' ? 'bg-[#F5EFEB] border-[#E8DCD5] text-[#5C4E55]' : 
                            ep.auth === 'Token' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' :
                            'bg-[#5C1D2E]/5 border-[#5C1D2E]/20 text-[#5C1D2E]'
                          }`}>
                            {ep.auth}
                          </span>
                          <button 
                            onClick={() => handleCopy(`${baseUrl}${ep.path}`, `${ep.id}-url`)}
                            className="p-1.5 text-[#7A6B72] hover:text-[#1C1317] hover:bg-[#F5EFEB] rounded-lg transition-colors cursor-pointer"
                            title="Скопіювати повний URL"
                          >
                            {copiedId === `${ep.id}-url` ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      {/* Endpoint Body */}
                      <div className="p-5 space-y-5">
                        <p className="text-xs sm:text-sm text-[#5C4E55] leading-relaxed font-medium">{ep.description}</p>
                        
                        {(ep.req || ep.res) && (
                          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                            {ep.req && (
                              <div className="space-y-1.5">
                                <div className="flex items-center justify-between text-xs text-[#7A6B72] font-semibold px-1">
                                  <span>Request Body (JSON)</span>
                                  <button 
                                    onClick={() => handleCopy(ep.req!, `${ep.id}-req`)}
                                    className="flex items-center gap-1 hover:text-[#1C1317] transition-colors cursor-pointer"
                                  >
                                    {copiedId === `${ep.id}-req` ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                                    <span>{copiedId === `${ep.id}-req` ? 'Скопійовано' : 'Копіювати'}</span>
                                  </button>
                                </div>
                                <div className="bg-[#1C1317] rounded-xl p-4 overflow-x-auto border border-[#2D141C] shadow-xs">
                                  <pre className="text-xs font-mono leading-relaxed text-[#FAF8F5]">
                                    <code>{ep.req}</code>
                                  </pre>
                                </div>
                              </div>
                            )}

                            {ep.res && (
                              <div className="space-y-1.5">
                                <div className="flex items-center justify-between text-xs text-[#7A6B72] font-semibold px-1">
                                  <span>Response (200 OK)</span>
                                  <button 
                                    onClick={() => handleCopy(ep.res!, `${ep.id}-res`)}
                                    className="flex items-center gap-1 hover:text-[#1C1317] transition-colors cursor-pointer"
                                  >
                                    {copiedId === `${ep.id}-res` ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                                    <span>{copiedId === `${ep.id}-res` ? 'Скопійовано' : 'Копіювати'}</span>
                                  </button>
                                </div>
                                <div className="bg-[#1C1317] rounded-xl p-4 overflow-x-auto border border-[#2D141C] shadow-xs">
                                  <pre className="text-xs font-mono leading-relaxed text-emerald-300">
                                    <code>{ep.res}</code>
                                  </pre>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
            
            {filteredData.length === 0 && (
              <div className="text-center py-20 text-[#7A6B72]">
                <Search className="w-10 h-10 mx-auto mb-4 opacity-30 text-[#5C1D2E]" />
                <p className="text-sm font-medium">Ендпоінти не знайдені</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
