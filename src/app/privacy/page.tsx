import React from "react";
import LegalLayout from "@/components/legal/LegalLayout";
import Link from "next/link";
import { ShieldCheck, Lock, Eye, Database, Server, UserCheck } from "lucide-react";

export const metadata = {
  title: "Політика конфіденційності (Privacy Policy) — Pixora",
  description: "Як онлайн-сервіс Pixora збирає, обробляє та захищає персональні дані фотографів та їхніх клієнтів.",
};

export default function PrivacyPage() {
  return (
    <LegalLayout
      title="Політика конфіденційності (Privacy Policy)"
      subtitle="Ми з повагою ставимося до вашої приватності та конфіденційності ваших клієнтів. У цьому документі описано, які дані ми збираємо, навіщо і як гарантуємо їхній захист."
      lastUpdated="19 жовтня 2026 року"
    >
      {/* Privacy Pledge Card */}
      <div className="p-6 rounded-2xl bg-[#FCFAF8] border border-[#E8DCD5] shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-[#5C1D2E] font-semibold text-sm">
          <ShieldCheck className="w-4 h-4" />
          <span>Наші непохитні принципи приватності:</span>
        </div>
        <ul className="text-xs sm:text-sm text-[#5C4E55] space-y-2 list-disc list-inside leading-relaxed font-medium">
          <li>Ми <strong>ніколи не продаємо</strong> ваші персональні дані або фотографії рекламним агентствам чи третім сторонам.</li>
          <li>Ми не маємо доступу до ваших банківських карток — усі транзакції здійснюються через захищений шлюз Stripe.</li>
          <li>Усі паролі зашифровані безповоротно за допомогою криптографічного алгоритму bcrypt (12 раундів).</li>
          <li>Ви маєте повне право експортувати свої дані або видалити свій обліковий запис у будь-який момент.</li>
        </ul>
      </div>

      {/* 1. Які дані ми збираємо */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1C1317] flex items-center gap-2.5 border-b border-[#E8DCD5] pb-2">
          <span className="text-[#5C1D2E] font-mono text-lg">1.</span> Які дані ми збираємо
        </h2>
        <div className="space-y-3">
          <p className="text-[#5C4E55] leading-relaxed">
            Для надання послуг ми збираємо такі категорії даних:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div className="p-5 rounded-2xl bg-[#FCFAF8] border border-[#E8DCD5] space-y-2 shadow-2xs">
              <div className="flex items-center gap-2 text-[#1C1317] font-semibold text-sm">
                <UserCheck className="w-4 h-4 text-[#5C1D2E]" />
                <span>Дані облікового запису фотографа</span>
              </div>
              <p className="text-xs text-[#5C4E55] leading-relaxed">
                Ім&apos;я, адреса електронної пошти, хеш пароля, назва фотостудії, логотип, аватар профілю та обраний тарифний план.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#FCFAF8] border border-[#E8DCD5] space-y-2 shadow-2xs">
              <div className="flex items-center gap-2 text-[#1C1317] font-semibold text-sm">
                <Database className="w-4 h-4 text-[#5C1D2E]" />
                <span>Завантажений контент</span>
              </div>
              <p className="text-xs text-[#5C4E55] leading-relaxed">
                Оригінали та оптимізовані веб-версії фотографій, назви файлів, структура розділів галерей, налаштування водяних знаків.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#FCFAF8] border border-[#E8DCD5] space-y-2 shadow-2xs">
              <div className="flex items-center gap-2 text-[#1C1317] font-semibold text-sm">
                <Eye className="w-4 h-4 text-[#5C1D2E]" />
                <span>Дані вибору клієнтів (Proofing)</span>
              </div>
              <p className="text-xs text-[#5C4E55] leading-relaxed">
                Списки відібраних фотографій (улюблені кадри), залишені клієнтами коментарі до ретуші та дата підтвердження відбору.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#FCFAF8] border border-[#E8DCD5] space-y-2 shadow-2xs">
              <div className="flex items-center gap-2 text-[#1C1317] font-semibold text-sm">
                <Server className="w-4 h-4 text-[#5C1D2E]" />
                <span>Технічні та захисні логи</span>
              </div>
              <p className="text-xs text-[#5C4E55] leading-relaxed">
                IP-адреса, тип браузера (User-Agent), часові мітки запитів для роботи системи захисту від ботів, rate-limiting та аналітики помилок.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Фінансові та платіжні дані */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1C1317] flex items-center gap-2.5 border-b border-[#E8DCD5] pb-2">
          <span className="text-[#5C1D2E] font-mono text-lg">2.</span> Фінансові та платіжні дані
        </h2>
        <p className="text-[#5C4E55] leading-relaxed">
          Обробка платежів за платні підписки (тарифи Pro та Studio) здійснюється глобальним сертифікованим платіжним провайдером <strong>Stripe Inc.</strong> (сертифікація PCI DSS Level 1).
        </p>
        <p className="text-[#5C4E55] leading-relaxed">
          Сервери Pixora <strong>ніколи не отримують і не зберігають</strong> повні номери ваших банківських карток, терміни їхньої дії або CVV/CVC-коди. Усі платіжні форми відкриваються у захищеному середовищі Stripe. Ми отримуємо від Stripe лише:
        </p>
        <ul className="space-y-1.5 list-disc list-inside text-sm text-[#5C4E55] font-medium">
          <li>Ідентифікатор клієнта (Stripe Customer ID);</li>
          <li>Ідентифікатор активної підписки (Subscription ID);</li>
          <li>Останні 4 цифри банківської картки та бренд (Visa, MasterCard) для зручності відображення в особистому кабінеті;</li>
          <li>Поточний статус платежу (активний, минув термін дії тощо).</li>
        </ul>
      </section>

      {/* 3. Мета та правові підстави обробки */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1C1317] flex items-center gap-2.5 border-b border-[#E8DCD5] pb-2">
          <span className="text-[#5C1D2E] font-mono text-lg">3.</span> Мета та правові підстави обробки (GDPR)
        </h2>
        <p className="text-[#5C4E55] leading-relaxed">
          Ми обробляємо дані на підставі:
        </p>
        <ul className="space-y-2 list-disc list-inside text-sm text-[#5C4E55]">
          <li>
            <strong>Виконання договору (Art. 6(1)(b) GDPR):</strong> створення галерей, надання сховища, обробка відбору клієнтами та надання доступу до панелі фотографа.
          </li>
          <li>
            <strong>Законні інтереси (Art. 6(1)(f) GDPR):</strong> запобігання кібератакам, виявлення шахрайських дій, оптимізація швидкості CDN та покращення функціоналу платформи.
          </li>
          <li>
            <strong>Юридичні зобов&apos;язання (Art. 6(1)(c) GDPR):</strong> бухгалтерський та податковий облік фінансових операцій відповідно до законодавства.
          </li>
        </ul>
      </section>

      {/* 4. Захист та безпека даних */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1C1317] flex items-center gap-2.5 border-b border-[#E8DCD5] pb-2">
          <span className="text-[#5C1D2E] font-mono text-lg">4.</span> Захист та безпека ваших даних
        </h2>
        <p className="text-[#5C4E55] leading-relaxed">
          Для захисту інформації в системі реалізовано багаторівневий комплекс кібербезпеки:
        </p>
        <ul className="space-y-2 list-disc list-inside text-sm text-[#5C4E55]">
          <li>
            <strong>Шифрування трафіку:</strong> Усі з&apos;єднання здійснюються виключно через протокол TLS 1.3 з перевіркою SSL-сертифікатів.
          </li>
          <li>
            <strong>Безпечна автентифікація:</strong> Сесії користувачів захищені підписаними JWT-токенами, що передаються в <code>HttpOnly</code>, <code>Secure</code> та <code>SameSite=Lax</code> cookies. Це робить їх повністю недоступними для атак типу XSS (міжсайтовий скриптинг).
          </li>
          <li>
            <strong>Захист сховища:</strong> Доступ до завантаження оригіналів фотографій контролюється тимчасовими підписаними URL-адресами із суворим обмеженням часу дії.
          </li>
          <li>
            <strong>Edge-фільтрація:</strong> Автоматичне відсікання шкідливих сканерів та захист від перевантаження (Rate Limiting) на рівні Middleware.
          </li>
        </ul>
      </section>

      {/* 5. Субпроцесори (Треті сторони) */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1C1317] flex items-center gap-2.5 border-b border-[#E8DCD5] pb-2">
          <span className="text-[#5C1D2E] font-mono text-lg">5.</span> Передача даних стороннім сервісам (Субпроцесори)
        </h2>
        <p className="text-[#5C4E55] leading-relaxed">
          Для бездоганної роботи платформи ми співпрацюємо з провідними світовими постачальниками інфраструктури:
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#E8DCD5] text-[#1C1317] font-semibold">
                <th className="py-2.5 pr-4">Провайдер</th>
                <th className="py-2.5 pr-4">Призначення</th>
                <th className="py-2.5">Рівень захисту</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8DCD5] text-[#5C4E55]">
              <tr>
                <td className="py-2.5 pr-4 font-semibold text-[#1C1317]">Stripe Inc. (США / ЄС)</td>
                <td className="py-2.5 pr-4">Платіжний процесинг та інвойсинг</td>
                <td className="py-2.5">PCI DSS Level 1, GDPR Compliant</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-semibold text-[#1C1317]">Neon PostgreSQL</td>
                <td className="py-2.5 pr-4">Надійна хмарна база даних</td>
                <td className="py-2.5">SOC2, шифрування дисків AES-256</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-semibold text-[#1C1317]">AWS / Cloudflare S3</td>
                <td className="py-2.5 pr-4">Хмарне зберігання фотографій та CDN</td>
                <td className="py-2.5">ISO 27001, підписані токени доступу</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-semibold text-[#1C1317]">Vercel Inc.</td>
                <td className="py-2.5 pr-4">Хостинг веб-додатку та Edge Middleware</td>
                <td className="py-2.5">SOC2 Type II, ISO 27001</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 6. Ваші права */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1C1317] flex items-center gap-2.5 border-b border-[#E8DCD5] pb-2">
          <span className="text-[#5C1D2E] font-mono text-lg">6.</span> Ваші права щодо персональних даних
        </h2>
        <p className="text-[#5C4E55] leading-relaxed">
          Згідно із законодавством про захист персональних даних та GDPR, ви маєте право:
        </p>
        <ul className="space-y-2 list-disc list-inside text-sm text-[#5C4E55]">
          <li><strong>Отримувати доступ</strong> до копії всіх ваших персональних даних, що зберігаються у нас;</li>
          <li><strong>Вимагати виправлення</strong> неточної чи застарілої інформації в профілі;</li>
          <li><strong>Вимагати повного видалення</strong> облікового запису та всіх пов&apos;язаних галерей і фотографій («Право на забуття»);</li>
          <li><strong>Відкликати згоду</strong> на обробку персональних даних у будь-який час.</li>
        </ul>
      </section>

      {/* 7. Контакти офіцера захисту даних */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1C1317] flex items-center gap-2.5 border-b border-[#E8DCD5] pb-2">
          <span className="text-[#5C1D2E] font-mono text-lg">7.</span> Контакти щодо питань конфіденційності
        </h2>
        <p className="text-[#5C4E55] leading-relaxed">
          Якщо у вас виникли запитання, пропозиції або ви бажаєте надіслати запит на видалення чи експорт своїх даних, будь ласка, напишіть на електронну адресу:{" "}
          <a href="mailto:support@pixora.app" className="text-[#5C1D2E] underline font-semibold">
            support@pixora.app
          </a>
        </p>
      </section>
    </LegalLayout>
  );
}
