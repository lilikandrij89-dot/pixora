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
      { id: "register", method: "POST", path: "/api/auth/register", description: "Регистрация нового фотографа", auth: "Public", req: `{
  "email": "user@example.com",
  "password": "securepassword",
  "name": "Иван Иванов"
}`, res: `{
  "id": "uuid",
  "email": "user@example.com",
  "name": "Иван Иванов"
}` },
      { id: "login", method: "POST", path: "/api/auth/login", description: "Вход и установка сессионной куки", auth: "Public", req: `{
  "email": "user@example.com",
  "password": "securepassword"
}`, res: `{
  "id": "uuid",
  "email": "user@example.com"
}` },
      { id: "logout", method: "POST", path: "/api/auth/logout", description: "Удаление сессионной куки", auth: "Session Cookie", res: `{ "success": true }` },
      { id: "me", method: "GET", path: "/api/auth/me", description: "Получение данных текущего пользователя", auth: "Session Cookie", res: `{
  "id": "uuid",
  "email": "user@example.com",
  "tier": "PRO"
}` },
      { id: "profile-get", method: "GET", path: "/api/admin/profile", description: "Получить профиль фотографа (настройки, контакты, соцсети)", auth: "Session Cookie", res: `{
  "name": "Иван Иванов",
  "bio": "Свадебный фотограф",
  "instagram": "@ivan_photo",
  "watermarkEnabled": true
}` },
      { id: "profile-patch", method: "PATCH", path: "/api/admin/profile", description: "Обновление профиля фотографа", auth: "Session Cookie", req: `{
  "name": "Иван Иванов",
  "bio": "Свадебный фотограф",
  "instagram": "@ivan_photo",
  "watermarkEnabled": true
}`, res: `{ "success": true }` },
      { id: "upload-brand", method: "POST", path: "/api/admin/upload-brand-asset", description: "Загрузка ассетов бренда (аватар, лого, вотермарк)", auth: "Session Cookie", req: `// Формат: multipart/form-data
// Поле "type": "avatar" | "logo" | "watermark"
// Поле "file": <Файл изображения (JPEG, PNG, WEBP)>

const formData = new FormData();
formData.append("type", "avatar");
formData.append("file", fileInput.files[0]);`, res: `{
  "url": "https://s3.amazonaws.com/.../avatar.jpg"
}` },
    ],
  },
  {
    id: "admin-galleries",
    name: "Admin Galleries",
    endpoints: [
      { id: "get-galleries", method: "GET", path: "/api/admin/galleries", description: "Список всех галерей фотографа", auth: "Session Cookie", res: `[
  {
    "id": "uuid",
    "title": "Свадьба Анны",
    "status": "DRAFT",
    "coverUrl": "..."
  }
]` },
      { id: "create-gallery", method: "POST", path: "/api/admin/galleries", description: "Создание нового альбома/галереи", auth: "Session Cookie", req: `{
  "title": "Свадьба Анны и Джона",
  "clientName": "Anna & John",
  "date": "2024-08-15",
  "location": "Париж",
  "status": "DRAFT"
}`, res: `{
  "id": "new-uuid",
  "title": "Свадьба Анны и Джона",
  "status": "DRAFT"
}` },
      { id: "get-gallery", method: "GET", path: "/api/admin/galleries/[id]", description: "Получить все детали галереи (вкл. фото и настройки)", auth: "Session Cookie", res: `{
  "id": "uuid",
  "title": "Свадьба",
  "photos": [...],
  "settings": { "downloadEnabled": true }
}` },
      { id: "update-gallery", method: "PATCH", path: "/api/admin/galleries/[id]", description: "Обновить настройки галереи (публикация, смена обложки)", auth: "Session Cookie", req: `{
  "status": "PUBLISHED",
  "coverUrl": "https://...",
  "settings": { "downloadEnabled": false }
}`, res: `{ "success": true }` },
      { id: "delete-gallery", method: "DELETE", path: "/api/admin/galleries/[id]", description: "Удалить галерею и все её фотографии", auth: "Session Cookie", res: `{ "success": true }` },
      { id: "analytics", method: "GET", path: "/api/admin/galleries/[id]/analytics", description: "Статистика просмотров и скачиваний", auth: "Session Cookie", res: `{
  "views": 142,
  "downloads": 5,
  "favorites": 12
}` },
      { id: "download", method: "GET", path: "/api/admin/galleries/[id]/download", description: "Скачать полный архив всех фото (генерация ZIP)", auth: "Session Cookie", res: `{
  "downloadUrl": "https://s3.amazonaws.com/temp-zip-url.zip"
}` },
      { id: "sections", method: "POST", path: "/api/admin/galleries/[id]/sections", description: "Управление разделами (например: \"Утро невесты\", \"Банкет\")", auth: "Session Cookie", req: `{
  "name": "Утро невесты"
}`, res: `{
  "id": "section-uuid",
  "name": "Утро невесты"
}` },
    ],
  },
  {
    id: "photos",
    name: "Photos Management",
    endpoints: [
      { id: "upload", method: "POST", path: "/api/admin/galleries/[id]/photos", description: "Прямая загрузка фотографий в галерею", auth: "Session Cookie", req: `// Формат: multipart/form-data
// Поле "file": <Файл изображения (JPEG, PNG)>
// Поле "sectionId" (опционально): <ID раздела>

const formData = new FormData();
formData.append("file", fileInput.files[0]);
formData.append("sectionId", "uuid");`, res: `{
  "id": "photo-uuid",
  "url": "https://...",
  "filename": "IMG_001.jpg"
}` },
      { id: "upload-url", method: "POST", path: "/api/admin/galleries/[id]/photos/upload-url", description: "Генерация Presigned URL для прямой загрузки в S3 (для больших файлов)", auth: "Session Cookie", req: `{
  "filename": "IMG_001.jpg",
  "contentType": "image/jpeg",
  "size": 5242880
}`, res: `{
  "uploadUrl": "https://s3...",
  "photoId": "uuid"
}` },
      { id: "delete", method: "DELETE", path: "/api/admin/galleries/[id]/photos/[photoId]", description: "Удалить одно фото", auth: "Session Cookie", res: `{ "success": true }` },
      { id: "batch-delete", method: "DELETE", path: "/api/admin/galleries/[id]/photos/batch", description: "Массовое удаление фотографий", auth: "Session Cookie", req: `{
  "photoIds": ["uuid-1", "uuid-2"]
}`, res: `{ "success": true, "deletedCount": 2 }` },
      { id: "process", method: "POST", path: "/api/admin/galleries/[id]/photos/process", description: "Запуск фоновой обработки (наложение водяных знаков, ресайз)", auth: "Session Cookie", req: `{
  "photoIds": ["uuid-1", "uuid-2"]
}`, res: `{ "jobId": "job-uuid", "status": "processing" }` },
    ],
  },
  {
    id: "client-access",
    name: "Client Access & Selections",
    endpoints: [
      { id: "client-gallery", method: "GET", path: "/api/client/g/[accessToken]", description: "Публичные данные галереи по токену (для клиентов)", auth: "Token", res: `{
  "id": "uuid",
  "title": "Свадьба",
  "photographer": { "name": "Иван Иванов" },
  "photos": [...]
}` },
      { id: "client-lock", method: "POST", path: "/api/client/g/[accessToken]/lock", description: "Блокировка доступа клиентом (пин-код или пароль)", auth: "Token", req: `{
  "pin": "1234"
}` },
      { id: "client-photo-patch", method: "PATCH", path: "/api/client/g/[accessToken]/photos/[photoId]", description: "Лайк/Снятие лайка на фото (Добавление в избранное)", auth: "Token", req: `{
  "favorite": true
}`, res: `{ "success": true }` },
      { id: "client-gallery-id", method: "GET", path: "/api/client/galleries/[id]", description: "Доступ к публичным данным по ID галереи", auth: "Public", res: `{
  "title": "Свадьба"
}` },
      { id: "client-selections", method: "POST", path: "/api/client/galleries/[id]/selections", description: "Отправка финального отбора фото клиентом фотографу", auth: "Token", req: `{
  "clientName": "Anna",
  "clientEmail": "anna@example.com",
  "photoIds": ["uuid-1", "uuid-2"],
  "comment": "Сделайте теплее"
}`, res: `{ "success": true, "selectionId": "uuid" }` },
      { id: "client-download", method: "GET", path: "/api/client/galleries/[id]/download", description: "Скачивание архива клиентом (учитывает настройки скачивания)", auth: "Token", res: `{ "downloadUrl": "https://..." }` },
      { id: "client-download-token", method: "POST", path: "/api/client/galleries/[id]/download-token", description: "Генерация токена для безопасного скачивания (Anti-hotlink)", auth: "Token", req: `{
  "email": "anna@example.com"
}`, res: `{ "token": "abc123xyz" }` },
      { id: "client-photo-dl", method: "GET", path: "/api/client/galleries/[id]/photos/[photoId]/download", description: "Скачивание отдельного фото клиентом", auth: "Token" },
      { id: "admin-selections", method: "GET", path: "/api/admin/galleries/[id]/selections", description: "Получение списка клиентских выборок (панель админа)", auth: "Session Cookie", res: `[
  {
    "clientName": "Anna",
    "photoCount": 42,
    "status": "PENDING"
  }
]` },
      { id: "admin-sel-del", method: "DELETE", path: "/api/admin/galleries/[id]/selections/[selectionId]", description: "Удаление клиентской выборки", auth: "Session Cookie", res: `{ "success": true }` },
      { id: "admin-sel-exp", method: "GET", path: "/api/admin/galleries/[id]/selections/[selectionId]/export", description: "Экспорт имен файлов для Lightroom (Копирование списка)", auth: "Session Cookie", res: `{
  "filenames": ["IMG_001.jpg", "IMG_002.jpg"]
}` },
    ],
  },
  {
    id: "billing",
    name: "Billing & Webhooks",
    endpoints: [
      { id: "checkout", method: "POST", path: "/api/admin/billing/checkout", description: "Создать Stripe Checkout Session для оплаты", auth: "Session Cookie", req: `{
  "tier": "PRO",
  "interval": "month"
}`, res: `{
  "url": "https://checkout.stripe.com/..."
}` },
      { id: "portal", method: "POST", path: "/api/admin/billing/portal", description: "Генерация ссылки на Stripe Portal для управления картой", auth: "Session Cookie", res: `{
  "url": "https://billing.stripe.com/..."
}` },
      { id: "status", method: "GET", path: "/api/admin/billing/status", description: "Текущий статус подписки фотографа", auth: "Session Cookie", res: `{
  "tier": "PRO",
  "active": true,
  "expiresAt": "2024-12-31T00:00:00Z"
}` },
      { id: "sync-session", method: "POST", path: "/api/admin/billing/sync-session", description: "Синхронизация сессии после успешного возврата из Stripe", auth: "Session Cookie", res: `{ "success": true }` },
      { id: "sync-storage", method: "POST", path: "/api/admin/billing/sync-storage", description: "Перерасчет и синхронизация использованного места (Storage)", auth: "Session Cookie", res: `{
  "usedBytes": 10485760,
  "limitBytes": 107374182400
}` },
      { id: "stripe-webhook", method: "POST", path: "/api/webhooks/stripe", description: "Обработчик событий от Stripe (invoice.paid, etc)", auth: "Public" },
    ],
  }
];

const MethodBadge = ({ method }: { method: HttpMethod }) => {
  const colors = {
    GET: "text-sky-400 bg-sky-400/10 border-sky-400/20",
    POST: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
    PATCH: "text-amber-400 bg-amber-400/10 border-amber-400/20",
    PUT: "text-amber-400 bg-amber-400/10 border-amber-400/20",
    DELETE: "text-rose-400 bg-rose-400/10 border-rose-400/20"
  };
  return (
    <span className={`px-2.5 py-1 text-xs font-bold rounded border ${colors[method]}`}>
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
    <div className="min-h-screen bg-neutral-950 text-neutral-300 font-sans selection:bg-neutral-800 selection:text-white">
      
      {/* Header */}
      <header className="h-16 border-b border-neutral-900 flex items-center justify-between px-6 sticky top-0 bg-neutral-950/90 backdrop-blur-md z-50">
        <div className="flex items-center gap-3">
          <Terminal className="w-5 h-5 text-neutral-100" />
          <h1 className="text-neutral-100 font-semibold text-lg tracking-tight font-serif">Pixora API Reference</h1>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="flex items-center bg-neutral-900 rounded-lg p-1 border border-neutral-800">
            <button 
              onClick={() => setEnv("production")}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${env === "production" ? "bg-neutral-800 text-white shadow" : "text-neutral-400 hover:text-neutral-200"}`}
            >
              Production
            </button>
            <button 
              onClick={() => setEnv("local")}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${env === "local" ? "bg-neutral-800 text-white shadow" : "text-neutral-400 hover:text-neutral-200"}`}
            >
              Localhost
            </button>
          </div>
        </div>
      </header>

      <div className="flex max-w-[1600px] mx-auto">
        {/* Sidebar */}
        <aside className="w-72 border-r border-neutral-900 h-[calc(100vh-4rem)] sticky top-16 overflow-y-auto p-6 hidden lg:block scrollbar-hide">
          <div className="relative mb-8">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
            <input 
              type="text" 
              placeholder="Поиск эндпоинтов..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-neutral-900 border border-neutral-800 text-sm rounded-lg pl-9 pr-4 py-2.5 focus:outline-none focus:border-neutral-600 focus:ring-1 focus:ring-neutral-600 transition-all text-neutral-200 placeholder:text-neutral-500"
            />
          </div>

          <nav className="space-y-8">
            {filteredData.map(category => (
              <div key={category.id}>
                <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-3 pl-2">
                  {category.name}
                </h3>
                <ul className="space-y-1">
                  {category.endpoints.map(ep => (
                    <li key={ep.id}>
                      <a 
                        href={`#${ep.id}`}
                        className="flex items-center gap-2 px-2 py-1.5 rounded-md text-sm text-neutral-400 hover:text-neutral-100 hover:bg-neutral-900 transition-colors group"
                      >
                        <span className={`text-[10px] font-bold w-10 ${
                          ep.method === 'GET' ? 'text-sky-500' : 
                          ep.method === 'POST' ? 'text-emerald-500' : 
                          ep.method === 'DELETE' ? 'text-rose-500' : 'text-amber-500'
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
          <div className="max-w-4xl mx-auto space-y-16 pb-20">
            
            {/* Quick Start Guide */}
            <div className="space-y-6">
              <h1 className="text-4xl font-bold text-white font-serif tracking-tight">API & Интеграция</h1>
              <p className="text-neutral-400 leading-relaxed text-lg">
                Исчерпывающее руководство по интеграции с бекендом Pixora.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                {/* Environment Info */}
                <div className="bg-neutral-900/50 border border-neutral-800 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-2 flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${env === 'production' ? 'bg-emerald-500' : 'bg-amber-500'} animate-pulse`} />
                    Текущее окружение
                  </h3>
                  <p className="text-sm text-neutral-400 mb-4">
                    Все примеры ниже автоматически используют этот URL. Переключить можно в шапке сайта.
                  </p>
                  <code className="block bg-[#1e1e1e] border border-neutral-800 p-3 rounded-lg text-sky-400 text-sm font-mono break-all">
                    {baseUrl}
                  </code>
                </div>

                {/* Postman Guide */}
                <div className="bg-neutral-900/50 border border-neutral-800 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-2">Тестирование в Postman</h3>
                  <p className="text-sm text-neutral-400 mb-4">
                    Скачайте готовую коллекцию со всеми 37 маршрутами.
                  </p>
                  <a 
                    href="/pixora-api-collection.json" 
                    download
                    className="inline-flex items-center gap-2 bg-white hover:bg-neutral-200 text-neutral-950 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    Скачать JSON Коллекцию
                  </a>
                </div>
              </div>

              {/* Nuances & Details */}
              <div className="bg-amber-950/20 border border-amber-900/30 rounded-xl p-6 mt-6">
                <h4 className="text-amber-400 font-semibold mb-3">🛠 Памятка для Фронтенд-разработчика (ОБЯЗАТЕЛЬНО ПРОЧЕСТЬ):</h4>
                <ul className="list-disc list-inside space-y-2 text-sm text-amber-200/80">
                  <li><strong>Единый API URL:</strong> Вы не запускаете бекенд у себя. Настройте ваш <code>.env</code> так, чтобы все запросы шли на <code>https://pixora-ashy-iota.vercel.app</code>.</li>
                  <li><strong>Взаимодействие по CORS:</strong> Так как ваш локальный фронтенд стучится на боевой сервер Vercel, работает строгая политика безопасности. <strong>Сообщите владельцу проекта ваш локальный порт (например, <code>http://localhost:5173</code> или <code>3000</code>)</strong>, чтобы он добавил его в CORS-whitelist бекенда. Без этого браузер заблокирует авторизацию.</li>
                  <li><strong>Cookies (credentials):</strong> Для всех <code>/api/admin/*</code> роутов необходимо прикреплять сессионную куку. В <code>fetch</code> всегда указывайте <code>credentials: 'include'</code>.</li>
                  <li><strong>Postman:</strong> Перед импортом коллекции задайте глобальную переменную <code>{'{{baseUrl}}'}</code> = <code>https://pixora-ashy-iota.vercel.app</code>.</li>
                </ul>
              </div>
            </div>

            {/* Endpoints Listing */}
            {filteredData.map(category => (
              <section key={category.id} className="space-y-8">
                <div className="border-b border-neutral-900 pb-4">
                  <h2 className="text-2xl font-semibold text-neutral-100">{category.name}</h2>
                </div>

                <div className="space-y-8">
                  {category.endpoints.map(ep => (
                    <div 
                      key={ep.id} 
                      id={ep.id}
                      className="bg-neutral-900/40 border border-neutral-800/60 rounded-xl overflow-hidden scroll-mt-24 transition-all hover:border-neutral-700"
                    >
                      {/* Endpoint Header */}
                      <div className="p-5 border-b border-neutral-800/60 flex flex-wrap gap-4 items-center justify-between bg-neutral-900/20">
                        <div className="flex items-center gap-4">
                          <MethodBadge method={ep.method} />
                          <code className="font-mono text-sm text-neutral-300">
                            {ep.path}
                          </code>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`text-xs px-2.5 py-1 rounded-full border ${
                            ep.auth === 'Public' ? 'bg-neutral-800 border-neutral-700 text-neutral-400' : 
                            ep.auth === 'Token' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
                            'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'
                          }`}>
                            {ep.auth}
                          </span>
                          <button 
                            onClick={() => handleCopy(`${baseUrl}${ep.path}`, `${ep.id}-url`)}
                            className="p-1.5 text-neutral-500 hover:text-neutral-300 hover:bg-neutral-800 rounded transition-colors"
                            title="Скопировать полный URL"
                          >
                            {copiedId === `${ep.id}-url` ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      {/* Endpoint Body */}
                      <div className="p-5 space-y-6">
                        <p className="text-sm text-neutral-400">{ep.description}</p>
                        
                        {(ep.req || ep.res) && (
                          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                            {ep.req && (
                              <div className="space-y-2">
                                <div className="flex items-center justify-between text-xs text-neutral-500 font-medium px-1">
                                  <span>Request Body (JSON)</span>
                                  <button 
                                    onClick={() => handleCopy(ep.req!, `${ep.id}-req`)}
                                    className="flex items-center gap-1 hover:text-neutral-300 transition-colors"
                                  >
                                    {copiedId === `${ep.id}-req` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                    {copiedId === `${ep.id}-req` ? 'Скопировано' : 'Copy'}
                                  </button>
                                </div>
                                <div className="bg-[#1e1e1e] rounded-lg p-4 overflow-x-auto border border-neutral-800">
                                  <pre className="text-[13px] font-mono leading-relaxed text-neutral-300">
                                    <code>{ep.req}</code>
                                  </pre>
                                </div>
                              </div>
                            )}

                            {ep.res && (
                              <div className="space-y-2">
                                <div className="flex items-center justify-between text-xs text-neutral-500 font-medium px-1">
                                  <span>Response (200 OK)</span>
                                  <button 
                                    onClick={() => handleCopy(ep.res!, `${ep.id}-res`)}
                                    className="flex items-center gap-1 hover:text-neutral-300 transition-colors"
                                  >
                                    {copiedId === `${ep.id}-res` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                    {copiedId === `${ep.id}-res` ? 'Скопировано' : 'Copy'}
                                  </button>
                                </div>
                                <div className="bg-[#1e1e1e] rounded-lg p-4 overflow-x-auto border border-neutral-800">
                                  <pre className="text-[13px] font-mono leading-relaxed text-sky-200">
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
              <div className="text-center py-20 text-neutral-500">
                <Search className="w-10 h-10 mx-auto mb-4 opacity-20" />
                <p>Эндпоинты не найдены</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
