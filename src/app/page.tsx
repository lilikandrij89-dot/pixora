import Link from "next/link";
import Image from "next/image";
import { getServerUser } from "@/lib/auth";
import {
  Check,
  Star,
  Heart,
  Download,
  ShieldCheck,
  Lock,
  Palette,
  ArrowRight,
  Sparkles,
  Layers,
  Copy,
  Zap,
  CheckCircle2,
  Clock,
  Eye,
  Camera,
  Smartphone,
  SlidersHorizontal,
} from "lucide-react";
import GalleryShowcase from "@/components/landing/GalleryShowcase";
import LandingHeader from "@/components/landing/LandingHeader";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

export default async function LandingPage() {
  const user = await getServerUser();

  return (
    <div className="min-h-screen bg-slate-950 font-sans text-slate-100 selection:bg-blue-600/30 selection:text-blue-300 overflow-x-hidden">
      {/* Sticky Glassmorphic Header */}
      <LandingHeader user={user} />

      {/* ─────────────────────────────────────────────────────────────
          HERO SECTION
      ───────────────────────────────────────────────────────────── */}
      <section id="hero" className="relative pt-32 sm:pt-40 pb-20 md:pb-28 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Soft Ambient Light Glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[450px] bg-gradient-to-tr from-blue-600/15 via-[#4A1525]/20 to-purple-600/10 blur-[140px] rounded-full pointer-events-none" />

        <div className="relative z-10 max-w-5xl mx-auto text-center flex flex-col items-center">
          {/* Top Pill / Badge */}
          <div className="inline-flex items-center gap-2 bg-slate-900/90 border border-white/10 shadow-lg px-4 py-1.5 rounded-full text-xs font-semibold text-slate-300 mb-8 backdrop-blur-md transition-transform hover:scale-[1.02]">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <span>Преміальні клієнтські галереї для комерційних фотографів</span>
          </div>

          {/* Main Title */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.1] mb-6 max-w-4xl">
            Більше, ніж файлообмінник.{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-rose-300 to-[#E5C3BE]">
              Преміальний сервіс
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-xl text-slate-400 mb-10 max-w-2xl leading-relaxed font-normal">
            Перетворіть кожну фотосесію на захопливу цифрову веб-галерею. Захист водяними знаками, легкий відбір у 1 клік зі смартфона та експорт назв прямо в Lightroom.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center gap-3.5 w-full sm:w-auto mb-16">
            <Link href={user ? "/admin/galleries" : "/register"} className="w-full sm:w-auto">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                rightIcon={<ArrowRight className="w-4 h-4" />}
                className="shadow-xl shadow-blue-600/25 text-base"
              >
                {user ? "Перейти в кабінет" : "Створити першу галерею"}
              </Button>
            </Link>

            <Link href="#demo" className="w-full sm:w-auto">
              <Button
                variant="secondary"
                size="lg"
                fullWidth
                className="text-base"
              >
                Спробувати live-демо
              </Button>
            </Link>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-8 pt-8 border-t border-slate-800/80 max-w-3xl w-full text-center">
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono">0 с</div>
              <div className="text-xs text-slate-400 mt-1">Хаосу в месенджерах</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono">1 клік</div>
              <div className="text-xs text-slate-400 mt-1">Зручний відбір клієнтом</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono">100%</div>
              <div className="text-xs text-slate-400 mt-1">Захист водяним знаком</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-blue-400 font-mono">Lightroom</div>
              <div className="text-xs text-slate-400 mt-1">Миттєвий експорт списку</div>
            </div>
          </div>
        </div>

        {/* INTERACTIVE DEMO SHOWCASE */}
        <div id="demo" className="relative z-10 pt-16">
          <GalleryShowcase />
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          BEFORE / AFTER COMPARISON
      ───────────────────────────────────────────────────────────── */}
      <section id="comparison" className="py-24 bg-slate-900/50 border-y border-slate-800/80 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <Badge variant="wine" size="md" className="mb-3">Порівняння підходів</Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-4">
              Від технічного хаосу — до захоплення клієнта
            </h2>
            <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto">
              Як змінюється досвід клієнта та ваш робочий процес при переході на професійну платформу доставки зйомок.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* The Old Way */}
            <div className="p-8 rounded-3xl bg-slate-900/40 border border-red-500/20 shadow-xl flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 text-red-400 text-xs font-semibold mb-6 border border-red-500/20">
                  <span>Старий спосіб (Drive / Месенджери)</span>
                </div>
                <h3 className="text-xl font-bold text-slate-200 mb-4">Незручно, хаотично та повільно</h3>
                <ul className="space-y-4 text-sm text-slate-400">
                  <li className="flex items-start gap-3">
                    <span className="text-red-400 font-bold shrink-0">✕</span>
                    <span>Клієнт пише номери файлів вручну у месенджері або скидає скриншоти екрана.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-red-400 font-bold shrink-0">✕</span>
                    <span>Фотограф вручну шукає кожен кадр у каталозі серед сотень знімків.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-red-400 font-bold shrink-0">✕</span>
                    <span>Немає захисту від неоплаченого використання та публікації вихідників без ретуші.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-red-400 font-bold shrink-0">✕</span>
                    <span>Google Drive часто блокує ліміти на завантаження, а месенджери стискають якість.</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* The Pixora Way */}
            <div className="p-8 rounded-3xl bg-slate-900 border border-blue-500/30 shadow-2xl shadow-blue-600/10 flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
              <div className="relative z-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-semibold mb-6 border border-blue-500/20">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Преміальний стандарт Pixora</span>
                </div>
                <h3 className="text-xl font-bold text-white mb-4">Естетика, швидкість та репутація</h3>
                <ul className="space-y-4 text-sm text-slate-300">
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                    <span>Стильна адаптивна галерея з іменами клієнтів і логотипом вашої студії.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                    <span>Клієнт ставить сердечка у 1 дотик зі смартфона і коментує побажання до ретуші.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                    <span>Автоматичний експорт відібраних імен у текстовий фільтр Adobe Lightroom за 2 секунди.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                    <span>Надійний водяний знак і контроль завантаження оригіналів до фінальної оплати.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          BENTO GRID FEATURES
      ───────────────────────────────────────────────────────────── */}
      <section id="features" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <Badge variant="wine" size="md" className="mb-3">Можливості платформи</Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-4">
            Усе необхідне для впевненої комерційної роботи
          </h2>
          <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto">
            Інструменти, спроєктовані разом із весільними, сімейними та репортажними фотографами.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Lightroom */}
          <div className="md:col-span-2 p-8 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl flex flex-col justify-between relative overflow-hidden group hover:border-blue-500/40 transition-colors">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-6">
                <Copy className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Миттєвий експорт вибірки в Lightroom</h3>
              <p className="text-slate-400 text-sm leading-relaxed max-w-md">
                Більше жодного перегляду блокнотів чи повідомлень. Коли клієнт затверджує відбір, ви натискаєте одну кнопку й отримуєте рядок для фільтра Adobe Lightroom (`Library Filter → Text → Filename → Contains`).
              </p>
            </div>
            <div className="mt-8 p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-blue-300 flex items-center justify-between">
              <span className="truncate">PIX_0142.JPG, PIX_0284.JPG, PIX_0391.JPG, PIX_0512.JPG</span>
              <span className="text-slate-500 text-[11px] shrink-0 ml-4 font-sans font-semibold">1 клік</span>
            </div>
          </div>

          {/* Card 2: Mobile Proofing */}
          <div className="p-8 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl flex flex-col justify-between group hover:border-rose-500/40 transition-colors">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 mb-6">
                <Smartphone className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Зручний мобільний відбір</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                90% клієнтів дивляться зйомку з телефону. Наш інтерфейс оптимізовано під сенсорні екрани: швидкі свайпи, повноекранний перегляд та лічильник обраних.
              </p>
            </div>
            <div className="mt-8 flex items-center gap-2 text-rose-400 text-xs font-semibold">
              <Heart className="w-4 h-4 fill-rose-500" />
              <span>Збереження у реальному часі</span>
            </div>
          </div>

          {/* Card 3: Watermark Protection */}
          <div className="p-8 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl flex flex-col justify-between group hover:border-amber-500/40 transition-colors">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mb-6">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Захист водяним знаком</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Налаштовуйте текст, прозорість та положення водяного знака. Клієнти зможуть оцінити знімки для відбору, але не зможуть опублікувати неоплачений матеріал.
              </p>
            </div>
            <div className="mt-8 text-xs text-slate-500 font-mono">
              Opacity: 35% • Position: Center
            </div>
          </div>

          {/* Card 4: Chapters & Sections */}
          <div className="md:col-span-2 p-8 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl flex flex-col justify-between group hover:border-purple-500/40 transition-colors">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-6">
                <Layers className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Розподіл великих зйомок на глави</h3>
              <p className="text-slate-400 text-sm leading-relaxed max-w-md">
                Створюйте логічні блоки для весіль або репортажів: «Ранок нареченої», «Вінчання», «Прогулянка», «Вечірка». Клієнту легко орієнтуватися навіть серед 1000+ знімків.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-2">
              {["Ранок нареченої", "Церемонія", "Прогулянка", "Банкет"].map((s, i) => (
                <span key={i} className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs font-semibold text-slate-300">
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          PRICING PLANS
      ───────────────────────────────────────────────────────────── */}
      <section id="pricing" className="py-24 bg-slate-900/50 border-t border-slate-800/80 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <Badge variant="wine" size="md" className="mb-3">Прозорі тарифи</Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-4">
              Обирайте рівень для вашого темпу роботи
            </h2>
            <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto">
              Почніть безкоштовно та оновлюйтеся, коли зростає кількість клієнтів і обсяг фотографій.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Free Tier */}
            <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Стартовий</h3>
                <p className="text-slate-400 text-xs mb-6">Для тестів та перших зйомок</p>
                <div className="flex items-baseline gap-1 mb-8">
                  <span className="text-4xl font-extrabold text-white font-mono">$0</span>
                  <span className="text-slate-400 text-xs">/ назавжди</span>
                </div>
                <ul className="space-y-3.5 text-xs text-slate-300">
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-blue-400" />
                    <span>5 ГБ надійного сховища</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-blue-400" />
                    <span>До 3 активних клієнтських галерей</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-blue-400" />
                    <span>Відбір знімків клієнтом</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-blue-400" />
                    <span>Базовий водяний знак</span>
                  </li>
                </ul>
              </div>
              <div className="pt-8 mt-8 border-t border-slate-800">
                <Link href="/register" className="w-full block">
                  <Button variant="secondary" fullWidth size="md">
                    Почати безкоштовно
                  </Button>
                </Link>
              </div>
            </div>

            {/* PRO Tier */}
            <div className="p-8 rounded-3xl bg-slate-900 border-2 border-blue-500 shadow-2xl shadow-blue-600/20 flex flex-col justify-between relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-blue-600 text-white text-[11px] font-bold tracking-wide uppercase">
                Найпопулярніший
              </div>
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Професіонал</h3>
                <p className="text-slate-400 text-xs mb-6">Для регулярних комерційних зйомок</p>
                <div className="flex items-baseline gap-1 mb-8">
                  <span className="text-4xl font-extrabold text-white font-mono">$19</span>
                  <span className="text-slate-400 text-xs">/ місяць</span>
                </div>
                <ul className="space-y-3.5 text-xs text-slate-200">
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-blue-400" />
                    <span className="font-semibold">50 ГБ хмарного сховища</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-blue-400" />
                    <span>Необмежена кількість галерей</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-blue-400" />
                    <span>Повний експорт списку в Lightroom</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-blue-400" />
                    <span>Власний логотип та контакти студії</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-blue-400" />
                    <span>Аналітика переглядів та завантажень</span>
                  </li>
                </ul>
              </div>
              <div className="pt-8 mt-8 border-t border-slate-800">
                <Link href="/register" className="w-full block">
                  <Button variant="primary" fullWidth size="md">
                    Оформити підписку
                  </Button>
                </Link>
              </div>
            </div>

            {/* Studio Tier */}
            <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Студія</h3>
                <p className="text-slate-400 text-xs mb-6">Для фотопродакшенів та команд</p>
                <div className="flex items-baseline gap-1 mb-8">
                  <span className="text-4xl font-extrabold text-white font-mono">$39</span>
                  <span className="text-slate-400 text-xs">/ місяць</span>
                </div>
                <ul className="space-y-3.5 text-xs text-slate-300">
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-blue-400" />
                    <span className="font-semibold">250 ГБ швидкого сховища S3</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-blue-400" />
                    <span>Необмежено клієнтів та галерей</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-blue-400" />
                    <span>Пріоритетна конвертація прев&apos;ю</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-blue-400" />
                    <span>Пряма підтримка 24/7</span>
                  </li>
                </ul>
              </div>
              <div className="pt-8 mt-8 border-t border-slate-800">
                <Link href="/register" className="w-full block">
                  <Button variant="secondary" fullWidth size="md">
                    Обрати Студію
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          FOOTER
      ───────────────────────────────────────────────────────────── */}
      <footer className="border-t border-slate-900 py-12 px-4 sm:px-6 lg:px-8 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center p-1">
              <Image src="/logo.png" alt="Pixora" width={20} height={20} className="object-contain" />
            </div>
            <span className="font-bold text-sm text-slate-300">Pixora</span>
          </div>
          <p>© {new Date().getFullYear()} Pixora. Преміальні галереї для фотографів. Усі права захищено.</p>
          <div className="flex gap-4">
            <Link href="/login" className="hover:text-slate-300 transition-colors">Вхід</Link>
            <Link href="/register" className="hover:text-slate-300 transition-colors">Реєстрація</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
