import React from "react";
import LegalLayout from "@/components/legal/LegalLayout";
import Link from "next/link";
import { RefreshCw, CheckCircle2, AlertCircle, Clock, CreditCard, Mail } from "lucide-react";

export const metadata = {
  title: "Політика повернення коштів (Refund Policy) — Pixora",
  description: "Умови повернення коштів та правила скасування передплати на платформі для фотографів Pixora.",
};

export default function RefundPage() {
  return (
    <LegalLayout
      title="Політика повернення коштів (Refund Policy)"
      subtitle="Прозорі правила повернення платежів, скасування щомісячних підписок та гарантія захисту клієнтів Pixora."
      lastUpdated="19 жовтня 2026 року"
    >
      {/* 14-Day Guarantee Card */}
      <div className="p-6 rounded-2xl bg-[#FCFAF8] border border-[#E8DCD5] shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-[#5C1D2E] font-semibold text-sm">
          <RefreshCw className="w-4 h-4" />
          <span>14-денна гарантія повернення коштів:</span>
        </div>
        <p className="text-xs sm:text-sm text-[#5C4E55] leading-relaxed font-medium">
          Ми впевнені у якості Pixora. Якщо ви вперше придбали підписку <strong>Pro ($19/міс)</strong> або <strong>Studio ($39/міс)</strong> і платформа з технічних причин не підійшла для вашого робочого процесу, ви маєте право на <strong>100% повернення сплаченої суми протягом 14 календарних днів</strong> з моменту здійснення першого платежу.
        </p>
      </div>

      {/* 1. Характер цифрових послуг */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1C1317] flex items-center gap-2.5 border-b border-[#E8DCD5] pb-2">
          <span className="text-[#5C1D2E] font-mono text-lg">1.</span> Характер цифрових послуг
        </h2>
        <p className="text-[#5C4E55] leading-relaxed">
          Pixora надає послуги за передплатною моделлю SaaS (програмне забезпечення як послуга). Одразу після підтвердження транзакції через шлюз Stripe вам миттєво виділяється виділений обсяг високошвидкісного хмарного сховища (100 ГБ або 1 ТБ), відкривається доступ до необмеженого створення галерей, накладення фірмових водяних знаків та експорту в Adobe Lightroom.
        </p>
        <p className="text-[#5C4E55] leading-relaxed">
          Оскільки надання цифрової послуги починається негайно в момент оплати, повернення коштів регулюється умовами цієї Політики та законодавством про електронну комерцію та захист прав споживачів.
        </p>
      </section>

      {/* 2. Умови надання повернення */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1C1317] flex items-center gap-2.5 border-b border-[#E8DCD5] pb-2">
          <span className="text-[#5C1D2E] font-mono text-lg">2.</span> Умови та критерії для оформлення повернення
        </h2>
        <div className="space-y-3">
          <p className="text-[#5C4E55] leading-relaxed">
            Ви маєте право на повне повернення коштів у таких випадках:
          </p>
          <ul className="space-y-2.5 list-disc list-inside text-sm text-[#5C4E55] font-medium leading-relaxed">
            <li>
              <strong>Перший платіж за підписку:</strong> Запит подано протягом <strong>14 календарних днів</strong> від моменту первинного оформлення підписки;
            </li>
            <li>
              <strong>Добросовісне використання:</strong> За цей час ви не використали понад 10% виділеного дискового простору (для запобігання зловживанням у вигляді одноразового масового завантаження та вивантаження комерційних проектів);
            </li>
            <li>
              <strong>Технічні несправності:</strong> Якщо в роботі платформи виникли критичні помилки, які наша служба технічної підтримки не змогла усунути протягом 48 годин після вашого звернення;
            </li>
            <li>
              <strong>Помилкові повторні списання:</strong> У разі випадкового подвійного списання через технічний збій платіжного шлюзу (зайва транзакція повертається в повному обсязі негайно).
            </li>
          </ul>
        </div>
      </section>

      {/* 3. Скасування підписки */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1C1317] flex items-center gap-2.5 border-b border-[#E8DCD5] pb-2">
          <span className="text-[#5C1D2E] font-mono text-lg">3.</span> Скасування щомісячної підписки
        </h2>
        <p className="text-[#5C4E55] leading-relaxed">
          Ви можете скасувати свою підписку в будь-який момент самостійно, без необхідності спілкування з оператором:
        </p>
        <div className="p-5 rounded-2xl bg-[#FCFAF8] border border-[#E8DCD5] space-y-2 text-xs sm:text-sm shadow-2xs">
          <div className="font-semibold text-[#1C1317] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#5C1D2E]" />
            <span>Як скасувати автоподовження:</span>
          </div>
          <p className="text-[#5C4E55] leading-relaxed">
            Перейдіть у кабінеті в розділ <Link href="/admin/billing" className="text-[#5C1D2E] underline font-semibold">«Тарифи та сховище»</Link> → натисніть кнопку «Керувати підпискою в Stripe» → оберіть «Скасувати план».
          </p>
        </div>
        <p className="text-sm text-[#5C4E55] leading-relaxed">
          <strong>Що відбувається після скасування:</strong> Подальші щомісячні списання припиняються назавжди. Ваш оплачений тариф залишається активним до кінця поточного розрахункового місяця. Після цього обліковий запис автоматично перейде на безкоштовний тариф «Старт» без видалення ваших створених галерей (якщо обсяг фото не перевищує ліміт безкоштовного сховища).
        </p>
      </section>

      {/* 4. Коли повернення не здійснюється */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1C1317] flex items-center gap-2.5 border-b border-[#E8DCD5] pb-2">
          <span className="text-[#5C1D2E] font-mono text-lg">4.</span> Випадки, коли кошти не повертаються
        </h2>
        <div className="p-5 rounded-2xl bg-amber-50/70 border border-amber-200/80 space-y-2 text-xs sm:text-sm text-amber-900 shadow-2xs">
          <div className="flex items-center gap-2 font-bold text-amber-950">
            <AlertCircle className="w-4 h-4 shrink-0 text-amber-700" />
            <span>Зверніть увагу:</span>
          </div>
          <ul className="space-y-1.5 list-disc list-inside leading-relaxed font-medium">
            <li>Запити на повернення, надіслані пізніше 14 календарних днів з моменту платежу;</li>
            <li>Регулярні щомісячні платежі за продовження підписки, якщо користувач завчасно не скасував підписку до початку нового періоду (проте якщо ви забули скасувати підписку і не користувалися сервісом, напишіть нам протягом 48 годин після списання — ми підемо вам назустріч);</li>
            <li>Акаунти, заблоковані за грубе порушення <Link href="/terms" className="text-amber-950 underline font-bold">Умов використання</Link> (порушення авторських прав, завантаження шкідливого чи забороненого контенту).</li>
          </ul>
        </div>
      </section>

      {/* 5. Процедура отримання повернення */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1C1317] flex items-center gap-2.5 border-b border-[#E8DCD5] pb-2">
          <span className="text-[#5C1D2E] font-mono text-lg">5.</span> Як подати запит на повернення коштів
        </h2>
        <div className="space-y-3 text-sm text-[#5C4E55]">
          <p className="leading-relaxed">
            Для швидкого оформлення повернення виконайте такі прості кроки:
          </p>
          <ol className="space-y-2 list-decimal list-inside text-[#5C4E55] font-medium leading-relaxed">
            <li>
              Надішліть лист на нашу офіційну пошту{" "}
              <a href="mailto:support@pixora.app" className="text-[#5C1D2E] underline font-semibold">
                support@pixora.app
              </a>{" "}
              з темою <strong>«Запит на повернення коштів»</strong>;
            </li>
            <li>Вкажіть адресу електронної пошти вашого зареєстрованого акаунту Pixora;</li>
            <li>Додайте номер інвойсу або квитанцію від Stripe (надійшла на ваш email під час оплати);</li>
            <li>Коротко опишіть причину, чому сервіс вам не підійшов (це допоможе нам стати кращими).</li>
          </ol>
        </div>

        <div className="p-5 rounded-2xl bg-[#FCFAF8] border border-[#E8DCD5] flex items-start gap-3 text-xs sm:text-sm text-[#5C4E55] shadow-2xs">
          <Clock className="w-5 h-5 shrink-0 text-[#5C1D2E] mt-0.5" />
          <p className="leading-relaxed">
            <strong>Терміни повернення:</strong> Ми розглядаємо звернення протягом <strong>1–3 робочих днів</strong>. Після затвердження повернення кошти надсилаються через платіжну систему Stripe на ту саму банківську картку, з якої здійснювалася оплата. Термін зарахування коштів банком зазвичай становить від 3 до 7 банківських днів залежно від правил вашого банку.
          </p>
        </div>
      </section>
    </LegalLayout>
  );
}
