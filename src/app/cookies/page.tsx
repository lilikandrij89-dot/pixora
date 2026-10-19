import React from "react";
import LegalLayout from "@/components/legal/LegalLayout";
import { Cookie, CheckCircle2, ShieldCheck, Settings, Info } from "lucide-react";

export const metadata = {
  title: "Політика використання файлів Cookie — Pixora",
  description: "Як веб-платформа Pixora використовує файли cookie для безпечної авторизації та коректної роботи сайту.",
};

export default function CookiesPage() {
  return (
    <LegalLayout
      title="Політика використання файлів Cookie"
      subtitle="Дізнайтеся, як і для чого сервіс Pixora використовує файли cookie та аналогічні технології веб-зберігання."
      lastUpdated="19 жовтня 2026 року"
    >
      {/* Cookie Statement Highlight */}
      <div className="p-6 rounded-2xl bg-[#161216] border border-[#5C1D2E]/40 shadow-xl space-y-3">
        <div className="flex items-center gap-2 text-[#D48B80] font-semibold text-sm">
          <Cookie className="w-4 h-4" />
          <span>Коротко про наш підхід до Cookie:</span>
        </div>
        <p className="text-xs sm:text-sm text-neutral-300">
          Ми використовуємо файли cookie <strong>виключно для технічного функціонування</strong> платформи: щоб ви могли безпечно входити в особистий кабінет, не вводили пароль на кожній сторінці, а ваші клієнти могли зручно переглядати галереї. Ми <strong>не розміщуємо шпигунських рекламних трекерів</strong> або маркетингових пікселів третіх сторін.
        </p>
      </div>

      {/* 1. Що таке файли Cookie */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-white flex items-center gap-2.5 border-b border-white/10 pb-2">
          <span className="text-[#D48B80] font-mono text-lg">1.</span> Що таке файли cookie
        </h2>
        <p>
          Файл cookie (кукі) — це невеликий текстовий фрагмент даних, який веб-сервер надсилає вашому браузеру під час перегляду сайту. Браузер зберігає його на вашому комп&apos;ютері або смартфоні та передає назад на сервер під час наступних запитів.
        </p>
        <p>
          Файли cookie дозволяють веб-сайту запам&apos;ятати вас, ваші налаштування та факт успішної авторизації, що робить взаємодію з сервісом швидкою та зручною.
        </p>
      </section>

      {/* 2. Категорії файлів cookie, які використовує Pixora */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-white flex items-center gap-2.5 border-b border-white/10 pb-2">
          <span className="text-[#D48B80] font-mono text-lg">2.</span> Категорії файлів cookie, які використовуються на сайті
        </h2>
        
        <div className="space-y-4">
          {/* Strictly Necessary */}
          <div className="p-5 rounded-2xl bg-[#141014] border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-white font-semibold">
                <CheckCircle2 className="w-4 h-4 text-[#D48B80]" />
                <span>А. Суворо необхідні технічні Cookie (Strictly Necessary)</span>
              </div>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#5C1D2E]/40 text-[#D48B80] font-mono font-semibold">
                Обов&apos;язкові
              </span>
            </div>
            <p className="text-xs sm:text-sm text-neutral-300">
              Ці файли життєво необхідні для автентифікації користувача та навігації захищеними розділами панелі керування фотографа. Без них вхід у кабінет неможливий.
            </p>
            <div className="overflow-x-auto pt-1">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-neutral-400">
                    <th className="py-2 pr-4">Назва cookie</th>
                    <th className="py-2 pr-4">Призначення</th>
                    <th className="py-2 pr-4">Термін зберігання</th>
                    <th className="py-2">Захист</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-neutral-300">
                  <tr>
                    <td className="py-2 pr-4 font-mono text-[#D48B80]">pixora_token</td>
                    <td className="py-2 pr-4">Зберігає криптографічний JWT-токен сесії для доступу в кабінет</td>
                    <td className="py-2 pr-4">7 днів (або до виходу)</td>
                    <td className="py-2 font-mono text-[11px] text-green-400">HttpOnly, Secure, SameSite=Lax</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Functional & Payment */}
          <div className="p-5 rounded-2xl bg-[#141014] border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-white font-semibold">
                <ShieldCheck className="w-4 h-4 text-[#D48B80]" />
                <span>Б. Платіжні та антифрод-cookie (Stripe)</span>
              </div>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/10 text-neutral-300 font-mono">
                Безпека платежів
              </span>
            </div>
            <p className="text-xs sm:text-sm text-neutral-300">
              Під час переходу до оформлення передплати наш платіжний партнер Stripe встановлює технічні файли cookie (наприклад, <code>__stripe_mid</code>, <code>__stripe_sid</code>) для виявлення та запобігання шахрайським діям із банківськими картками та забезпечення захищеного з&apos;єднання за стандартами банківської безпеки.
            </p>
          </div>

          {/* LocalStorage */}
          <div className="p-5 rounded-2xl bg-[#141014] border border-white/10 space-y-3">
            <div className="flex items-center gap-2 text-white font-semibold">
              <Settings className="w-4 h-4 text-[#D48B80]" />
              <span>В. Локальне сховище браузера (LocalStorage)</span>
            </div>
            <p className="text-xs sm:text-sm text-neutral-300">
              Окрім cookie, ми використовуємо локальне сховище вашого браузера для запам&apos;ятовування клієнтського відбору в режимі реального часу (сердечка на фотографіях), щоб клієнт випадково не втратив свій вибір при оновленні сторінки галереї зі смартфона.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Відсутність реклами */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-white flex items-center gap-2.5 border-b border-white/10 pb-2">
          <span className="text-[#D48B80] font-mono text-lg">3.</span> Жодних рекламних чи шпигунських трекерів
        </h2>
        <p>
          Ми поважаємо статус та професійну репутацію наших фотографів. Платформа Pixora:
        </p>
        <ul className="space-y-1.5 list-disc list-inside text-sm">
          <li><strong>НЕ розміщує сторонніх рекламних банерів</strong> або ретаргетингових пікселів у ваших клієнтських галереях;</li>
          <li><strong>НЕ відстежує активність ваших клієнтів</strong> на інших веб-ресурсах в інтернеті;</li>
          <li><strong>НЕ передає та не продає списки ваших клієнтів</strong> та їхні фотографії третім особам для маркетингових цілей.</li>
        </ul>
      </section>

      {/* 4. Як керувати файлами cookie */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-white flex items-center gap-2.5 border-b border-white/10 pb-2">
          <span className="text-[#D48B80] font-mono text-lg">4.</span> Як ви можете керувати та вимикати файли cookie
        </h2>
        <p>
          Більшість сучасних веб-браузерів дозволяють переглядати, блокувати або видаляти збережені файли cookie в розділі налаштувань безпеки:
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs text-center font-medium">
          <div className="p-3 rounded-xl bg-[#141014] border border-white/10">Google Chrome: Налаштування → Конфіденційність та безпека</div>
          <div className="p-3 rounded-xl bg-[#141014] border border-white/10">Apple Safari: Налаштування → Приватність → Файли cookie</div>
          <div className="p-3 rounded-xl bg-[#141014] border border-white/10">Mozilla Firefox: Налаштування → Приватність і безпека</div>
          <div className="p-3 rounded-xl bg-[#141014] border border-white/10">Microsoft Edge: Параметри → Файли cookie та дозволи сайтів</div>
        </div>
        <div className="p-4 rounded-xl bg-[#161216] border border-white/10 flex items-start gap-3 text-xs sm:text-sm text-neutral-400">
          <Info className="w-5 h-5 shrink-0 text-[#D48B80] mt-0.5" />
          <p>
            <strong>Зверніть увагу:</strong> Якщо ви повністю заблокуєте технічні файли cookie у своєму браузері, ви не зможете входити у свій кабінет Pixora, оскільки браузер не зможе зберігати зашифрований токен вашої активної сесії.
          </p>
        </div>
      </section>
    </LegalLayout>
  );
}
