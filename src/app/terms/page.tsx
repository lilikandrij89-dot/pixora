import React from "react";
import LegalLayout from "@/components/legal/LegalLayout";
import Link from "next/link";
import { Shield, CheckCircle, AlertTriangle, Scale, Lock, RefreshCw } from "lucide-react";

export const metadata = {
  title: "Умови використання (Terms of Service) — Pixora",
  description: "Правила та юридичні умови використання онлайн-платформи для фотографів Pixora.",
};

export default function TermsPage() {
  return (
    <LegalLayout
      title="Умови використання (Terms of Service)"
      subtitle="Цей документ є юридично обов'язковою угодою між вами (Користувачем або Фотографом) та сервісом Pixora щодо використання цифрової веб-платформи."
      lastUpdated="19 жовтня 2026 року"
    >
      {/* Quick Summary Box */}
      <div className="p-6 rounded-2xl bg-[#FCFAF8] border border-[#E8DCD5] shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-[#5C1D2E] font-semibold text-sm">
          <Shield className="w-4 h-4" />
          <span>Ключові тези простою мовою:</span>
        </div>
        <ul className="text-xs sm:text-sm text-[#5C4E55] space-y-2 list-disc list-inside leading-relaxed font-medium">
          <li>Ви зберігаєте 100% авторських та майнових прав на всі завантажені фотографії.</li>
          <li>Pixora використовує ваші знімки виключно для генерації прев&apos;ю, водяних знаків та доставки вашим клієнтам.</li>
          <li>Платні тарифи (Pro та Studio) оплачуються за передплатою через міжнародний платіжний сервіс Stripe.</li>
          <li>Ви несете відповідальність за збереження конфіденційності пароля вашого облікового запису.</li>
        </ul>
      </div>

      {/* 1. Загальні положення */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1C1317] flex items-center gap-2.5 border-b border-[#E8DCD5] pb-2">
          <span className="text-[#5C1D2E] font-mono text-lg">1.</span> Загальні положення та опис сервісу
        </h2>
        <p className="text-[#5C4E55] leading-relaxed">
          Платформа <strong>Pixora</strong> (надалі — «Сервіс», «Ми» або «Платформа») надає програмне забезпечення за моделлю SaaS (Software-as-a-Service) для професійних фотографів, фотостудій та продакшн-команд.
        </p>
        <p className="text-[#5C4E55] leading-relaxed">
          Основний функціонал включає: створення персоналізованих клієнтських галерей, безпечне завантаження фотографій, автоматичну генерацію захищених прев&apos;ю, накладення водяних знаків, інструменти вибору улюблених кадрів клієнтами, експорт списків імен для Adobe Lightroom та завантаження фінальних архівів.
        </p>
        <p className="text-[#5C4E55] leading-relaxed">
          Створюючи обліковий запис, реєструючись або використовуючи будь-яку частину Сервісу, ви підтверджуєте, що прочитали, зрозуміли та беззастережно погоджуєтеся з цими Умовами використання та нашою{" "}
          <Link href="/privacy" className="text-[#5C1D2E] underline hover:text-[#1C1317] font-semibold">
            Політикою конфіденційності
          </Link>.
        </p>
      </section>

      {/* 2. Обліковий запис та безпека */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1C1317] flex items-center gap-2.5 border-b border-[#E8DCD5] pb-2">
          <span className="text-[#5C1D2E] font-mono text-lg">2.</span> Реєстрація та безпека облікового запису
        </h2>
        <ul className="space-y-2.5 list-disc list-inside text-sm text-[#5C4E55] leading-relaxed font-medium">
          <li>
            Для використання Сервісу ви повинні досягти 18 років або віку повноліття у вашій юрисдикції.
          </li>
          <li>
            Ви зобов&apos;язані надавати достовірну інформацію під час реєстрації (ім&apos;я, актуальний email, назву студії).
          </li>
          <li>
            Пароль до облікового запису повинен містити не менше 8 символів. Ми використовуємо надійне криптографічне хешування паролів за стандартом <code>bcrypt</code> (12 раундів).
          </li>
          <li>
            Ви несете одноосібну відповідальність за безпеку своїх облікових даних і за будь-які дії, здійснені під вашим обліковим записом. У разі виявлення несанкціонованого доступу негайно зв&apos;яжіться з нашою підтримкою.
          </li>
        </ul>
      </section>

      {/* 3. Авторські права та контент */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1C1317] flex items-center gap-2.5 border-b border-[#E8DCD5] pb-2">
          <span className="text-[#5C1D2E] font-mono text-lg">3.</span> Авторські права та право власності на контент
        </h2>
        <p className="text-[#5C4E55] leading-relaxed">
          <strong>Повний захист авторів:</strong> Pixora <em>жодним чином не претендує</em> на авторські, майнові чи немайнові права на фотографії, графіку або відео, які ви завантажуєте в систему. Ви залишаєтеся єдиним власником усього вашого матеріалу.
        </p>
        <p className="text-[#5C4E55] leading-relaxed">
          Завантажуючи контент на Сервіс, ви надаєте Pixora обмежену, невиключну, технічну ліцензію, необхідну виключно для забезпечення роботи платформи: створення веб-прев&apos;ю, накладення водяних знаків за вашим шаблоном, зберігання в хмарному сховищі S3 та передачі зашифрованого трафіку вашим клієнтам через CDN.
        </p>
        <div className="p-5 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-amber-900 text-xs sm:text-sm space-y-2 shadow-2xs">
          <div className="flex items-center gap-2 font-bold text-amber-950">
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-700" />
            <span>Заборонений контент:</span>
          </div>
          <p className="leading-relaxed font-medium">
            Категорично заборонено завантажувати матеріали, які пропагують насильство, дитячу експлуатацію, розпалювання ворожнечі, шкідливе програмне забезпечення або контент, на який у вас немає відповідних прав чи дозволів (релізів моделей). У разі виявлення таких порушень обліковий запис блокується без права на повернення коштів.
          </p>
        </div>
      </section>

      {/* 4. Тарифні плани та оплата */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1C1317] flex items-center gap-2.5 border-b border-[#E8DCD5] pb-2">
          <span className="text-[#5C1D2E] font-mono text-lg">4.</span> Тарифні плани, ліміти сховища та платежі
        </h2>
        <div className="space-y-3">
          <p className="text-[#5C4E55] leading-relaxed">
            Сервіс надається на умовах передплати:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="p-4 rounded-2xl bg-[#FCFAF8] border border-[#E8DCD5] shadow-2xs">
              <div className="text-xs text-[#7A6B72] font-semibold">Тариф Старт</div>
              <div className="font-bold text-[#1C1317] text-base mt-0.5">Безкоштовно</div>
              <div className="text-xs text-[#5C1D2E] font-medium mt-1">До 5 ГБ сховища, 3 галереї</div>
            </div>
            <div className="p-4 rounded-2xl bg-[#FCFAF8] border-2 border-[#5C1D2E] shadow-xs">
              <div className="text-xs text-[#5C1D2E] font-bold">Тариф Профі</div>
              <div className="font-bold text-[#1C1317] text-base mt-0.5">$19 / місяць</div>
              <div className="text-xs text-[#5C4E55] font-medium mt-1">100 ГБ сховища, водяні знаки</div>
            </div>
            <div className="p-4 rounded-2xl bg-[#FCFAF8] border border-[#E8DCD5] shadow-2xs">
              <div className="text-xs text-[#7A6B72] font-semibold">Тариф Студія</div>
              <div className="font-bold text-[#1C1317] text-base mt-0.5">$39 / місяць</div>
              <div className="text-xs text-[#5C1D2E] font-medium mt-1">1 ТБ сховища, білий лейбл</div>
            </div>
          </div>
        </div>
        <ul className="space-y-2 list-disc list-inside text-sm text-[#5C4E55] leading-relaxed">
          <li>
            <strong>Обробка платежів:</strong> Усі транзакції обробляються нашим платіжним партнером <strong>Stripe Inc.</strong> Ми не зберігаємо повні реквізити ваших банківських карток.
          </li>
          <li>
            <strong>Автоматичне подовження:</strong> Підписка оновлюється автоматично щомісяця у ту саму дату доти, доки ви її не скасуєте.
          </li>
          <li>
            <strong>Скасування:</strong> Ви можете скасувати автоподовження в будь-який час у розділі «Тарифи та сховище» особистого кабінету через Stripe Customer Portal. Після скасування доступ зберігається до кінця сплаченого періоду.
          </li>
          <li>
            <strong>Квоти сховища:</strong> У разі досягнення ліміту дискового простору завантаження нових фото блокується до очищення старих файлів або апгрейду тарифу.
          </li>
        </ul>
      </section>

      {/* 5. Доступ клієнтів до галерей */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1C1317] flex items-center gap-2.5 border-b border-[#E8DCD5] pb-2">
          <span className="text-[#5C1D2E] font-mono text-lg">5.</span> Клієнтські галереї та конфіденційність перегляду
        </h2>
        <p className="text-[#5C4E55] leading-relaxed">
          Кожна галерея захищена унікальним випадковим токеном доступу (`/g/[token]`). Фотограф має можливість додатково встановити пароль або PIN-код на галерею, заборонити завантаження оригіналів до фінального узгодження та налаштувати захисний водяний знак.
        </p>
        <p className="text-[#5C4E55] leading-relaxed">
          Коли кінцевий клієнт затверджує відбір фотографій, список фіксується у системі для запобігання подальшим конфліктам щодо обсягу ретуші.
        </p>
      </section>

      {/* 6. Обмеження відповідальності */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1C1317] flex items-center gap-2.5 border-b border-[#E8DCD5] pb-2">
          <span className="text-[#5C1D2E] font-mono text-lg">6.</span> Доступність сервісу та обмеження відповідальності
        </h2>
        <p className="text-[#5C4E55] leading-relaxed">
          Ми прагнемо забезпечити безперебійну доступність Сервісу 99.9% часу (за винятком планового технічного обслуговування). Проте Pixora надається за принципом <em>«як є» (AS IS)</em> та <em>«як доступно» (AS AVAILABLE)</em>.
        </p>
        <p className="text-[#5C4E55] leading-relaxed">
          <strong>Рекомендація щодо резервного копіювання:</strong> Pixora є інструментом демонстрації, відбору та передачі фотографій клієнтам, а не єдиним архівним сховищем. Ми наполегливо рекомендуємо всім фотографам зберігати вихідні копії RAW-файлів на локальних фізичних дисках або спеціалізованих бекап-серверах.
        </p>
      </section>

      {/* 7. Зміни до умов та контакти */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1C1317] flex items-center gap-2.5 border-b border-[#E8DCD5] pb-2">
          <span className="text-[#5C1D2E] font-mono text-lg">7.</span> Зміни до умов та контакти
        </h2>
        <p className="text-[#5C4E55] leading-relaxed">
          Ми залишаємо за собою право періодично оновлювати ці Умови. У разі суттєвих змін ми сповістимо вас через електронну пошту або повідомлення в панелі керування.
        </p>
        <p className="text-[#5C4E55] leading-relaxed">
          З усіх юридичних питань звертайтеся за адресою:{" "}
          <a href="mailto:support@pixora.app" className="text-[#5C1D2E] underline font-semibold">
            support@pixora.app
          </a>
        </p>
      </section>
    </LegalLayout>
  );
}
