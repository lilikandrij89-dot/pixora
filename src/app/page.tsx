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
    <div className="min-h-screen bg-[#0D0B0E] font-sans text-slate-100 selection:bg-[#5C1D2E] selection:text-white overflow-x-hidden">
      {/* Sticky Glassmorphic Header */}
      <LandingHeader user={user} />

      {/* ─────────────────────────────────────────────────────────────
          HERO SECTION WITH CINEMATIC PHOTOGRAPHY BACKGROUND
      ───────────────────────────────────────────────────────────── */}
      <section id="hero" className="relative pt-32 sm:pt-40 pb-20 md:pb-28 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Full-bleed Real Photography Background with Warm Vignette */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <img
            src="https://images.unsplash.com/photo-1519741497674-611481863552?w=1920&q=80"
            alt="Pixora Photography Background"
            className="w-full h-full object-cover object-center opacity-35 transform scale-105 filter brightness-75 contrast-110"
          />
          {/* Multi-layered Warm Vignette Gradient aligned with logo colors */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#0D0B0E]/75 via-[#0D0B0E]/85 to-[#0D0B0E]" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0D0B0E] via-transparent to-[#0D0B0E] opacity-70" />
        </div>

        {/* Soft Ambient Wine & Rose Light Glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[450px] bg-gradient-to-tr from-[#5C1D2E]/30 via-[#D48B80]/15 to-[#3E121E]/30 blur-[140px] rounded-full pointer-events-none" />

        <div className="relative z-10 max-w-5xl mx-auto text-center flex flex-col items-center">
          {/* Top Pill / Badge with Logo Accent */}
          <div className="inline-flex items-center gap-2.5 bg-[#141014]/90 border border-[#EEDCD5]/20 shadow-xl px-4 py-2 rounded-full text-xs font-semibold text-[#FAF7F2] mb-8 backdrop-blur-md transition-transform hover:scale-[1.02]">
            <img src="/logo.png" alt="Pixora" className="w-4 h-4 rounded-full object-cover" />
            <span>Преміальні клієнтські галереї для комерційних фотографів</span>
          </div>

          {/* Main Title */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.1] mb-6 max-w-4xl font-serif">
            Більше, ніж файлообмінник.{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FAF7F2] via-[#D48B80] to-[#E8A598]">
              Преміальний сервіс
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-xl text-[#B8A8AF] mb-10 max-w-2xl leading-relaxed font-normal">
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
                className="shadow-xl shadow-[#5C1D2E]/40 text-base"
              >
                {user ? "Перейти в кабінет" : "Створити першу галерею"}
              </Button>
            </Link>

            <Link href="#demo" className="w-full sm:w-auto">
              <Button
                variant="secondary"
                size="lg"
                fullWidth
                className="text-base border-[#EEDCD5]/20 hover:border-[#EEDCD5]/40"
              >
                Спробувати live-демо
              </Button>
            </Link>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-8 pt-8 border-t border-white/10 max-w-3xl w-full text-center">
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono">0 с</div>
              <div className="text-xs text-[#B8A8AF] mt-1">Хаосу в месенджерах</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#D48B80] font-mono">1 клік</div>
              <div className="text-xs text-[#B8A8AF] mt-1">Зручний відбір клієнтом</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono">100%</div>
              <div className="text-xs text-[#B8A8AF] mt-1">Захист водяним знаком</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#D48B80] font-mono">Lightroom</div>
              <div className="text-xs text-[#B8A8AF] mt-1">Миттєвий експорт списку</div>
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
      <section id="comparison" className="py-24 bg-[#120F12] border-y border-white/10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <Badge variant="wine" size="md" className="mb-3">Порівняння підходів</Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-4 font-serif">
              Від технічного хаосу — до захоплення клієнта
            </h2>
            <p className="text-base sm:text-lg text-[#B8A8AF] max-w-2xl mx-auto">
              Як змінюється досвід клієнта та ваш робочий процес при переході на професійну платформу доставки зйомок.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* The Old Way */}
            <div className="p-8 rounded-3xl bg-[#161216] border border-red-500/20 shadow-xl flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 text-red-400 text-xs font-semibold mb-6 border border-red-500/20">
                  <span>Старий спосіб (Drive / Месенджери)</span>
                </div>
                <h3 className="text-xl font-bold text-slate-200 mb-4 font-serif">Незручно, хаотично та повільно</h3>
                <ul className="space-y-4 text-sm text-[#B8A8AF]">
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
            <div className="p-8 rounded-3xl bg-[#161216] border border-[#5C1D2E]/50 shadow-2xl shadow-[#5C1D2E]/20 flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-[#5C1D2E]/20 rounded-full blur-3xl pointer-events-none" />
              <div className="relative z-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#5C1D2E]/30 text-[#D48B80] text-xs font-semibold mb-6 border border-[#EEDCD5]/20">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Преміальний стандарт Pixora</span>
                </div>
                <h3 className="text-xl font-bold text-white mb-4 font-serif">Естетика, швидкість та репутація</h3>
                <ul className="space-y-4 text-sm text-[#FAF7F2]/90">
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#D48B80] shrink-0 mt-0.5" />
                    <span>Стильна адаптивна галерея з іменами клієнтів і логотипом вашої студії.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#D48B80] shrink-0 mt-0.5" />
                    <span>Клієнт ставить сердечка у 1 дотик зі смартфона і коментує побажання до ретуші.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#D48B80] shrink-0 mt-0.5" />
                    <span>Автоматичний експорт відібраних імен у текстовий фільтр Adobe Lightroom за 2 секунди.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#D48B80] shrink-0 mt-0.5" />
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
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-4 font-serif">
            Усе необхідне для впевненої комерційної роботи
          </h2>
          <p className="text-base sm:text-lg text-[#B8A8AF] max-w-2xl mx-auto">
            Інструменти, спроєктовані разом із весільними, сімейними та репортажними фотографами.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Lightroom */}
          <div className="md:col-span-2 p-8 rounded-3xl bg-[#141014] border border-white/10 shadow-xl flex flex-col justify-between relative overflow-hidden group hover:border-[#D48B80]/40 transition-colors">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#5C1D2E]/20 border border-[#5C1D2E]/40 flex items-center justify-center text-[#D48B80] mb-6">
                <Copy className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2 font-serif">Миттєвий експорт вибірки в Lightroom</h3>
              <p className="text-[#B8A8AF] text-sm leading-relaxed max-w-md">
                Більше жодного перегляду блокнотів чи повідомлень. Коли клієнт затверджує відбір, ви натискаєте одну кнопку й отримуєте рядок для фільтра Adobe Lightroom (`Library Filter → Text → Filename → Contains`).
              </p>
            </div>
            <div className="mt-8 p-4 rounded-xl bg-[#0D0B0E] border border-white/10 font-mono text-xs text-[#D48B80] flex items-center justify-between">
              <span className="truncate">PIX_0142.JPG, PIX_0284.JPG, PIX_0391.JPG, PIX_0512.JPG</span>
              <span className="text-[#B8A8AF] text-[11px] shrink-0 ml-4 font-sans font-semibold">1 клік</span>
            </div>
          </div>

          {/* Card 2: Mobile Proofing */}
          <div className="p-8 rounded-3xl bg-[#141014] border border-white/10 shadow-xl flex flex-col justify-between group hover:border-[#D48B80]/40 transition-colors">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#D48B80]/15 border border-[#D48B80]/30 flex items-center justify-center text-[#D48B80] mb-6">
                <Smartphone className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2 font-serif">Зручний мобільний відбір</h3>
              <p className="text-[#B8A8AF] text-sm leading-relaxed">
                90% клієнтів дивляться зйомку з телефону. Наш інтерфейс оптимізовано під сенсорні екрани: швидкі свайпи, повноекранний перегляд та лічильник обраних.
              </p>
            </div>
            <div className="mt-8 flex items-center gap-2 text-[#D48B80] text-xs font-semibold">
              <Heart className="w-4 h-4 fill-[#D48B80]" />
              <span>Збереження у реальному часі</span>
            </div>
          </div>

          {/* Card 3: Watermark Protection */}
          <div className="p-8 rounded-3xl bg-[#141014] border border-white/10 shadow-xl flex flex-col justify-between group hover:border-amber-500/40 transition-colors">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mb-6">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2 font-serif">Захист водяним знаком</h3>
              <p className="text-[#B8A8AF] text-sm leading-relaxed">
                Налаштовуйте текст, прозорість та положення водяного знака. Клієнти зможуть оцінити знімки для відбору, але не зможуть опублікувати неоплачений матеріал.
              </p>
            </div>
            <div className="mt-8 text-xs text-[#B8A8AF] font-mono">
              Opacity: 35% • Position: Center
            </div>
          </div>

          {/* Card 4: Chapters & Sections */}
          <div className="md:col-span-2 p-8 rounded-3xl bg-[#141014] border border-white/10 shadow-xl flex flex-col justify-between group hover:border-[#7A846A]/40 transition-colors">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#7A846A]/15 border border-[#7A846A]/30 flex items-center justify-center text-[#7A846A] mb-6">
                <Layers className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2 font-serif">Розподіл великих зйомок на глави</h3>
              <p className="text-[#B8A8AF] text-sm leading-relaxed max-w-md">
                Створюйте логічні блоки для весіль або репортажів: «Ранок нареченої», «Вінчання», «Прогулянка», «Вечірка». Клієнту легко орієнтуватися навіть серед 1000+ знімків.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-2">
              {["Ранок нареченої", "Церемонія", "Прогулянка", "Банкет"].map((s, i) => (
                <span key={i} className="px-3 py-1.5 rounded-lg bg-[#0D0B0E] border border-white/10 text-xs font-semibold text-[#FAF7F2]">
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
      <section id="pricing" className="py-24 bg-[#120F12] border-t border-white/10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <Badge variant="wine" size="md" className="mb-3">Прозорі тарифи</Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-4 font-serif">
              Обирайте рівень для вашого темпу роботи
            </h2>
            <p className="text-base sm:text-lg text-[#B8A8AF] max-w-2xl mx-auto">
              Почніть безкоштовно та оновлюйтеся, коли зростає кількість клієнтів і обсяг фотографій.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Free Tier */}
            <div className="p-8 rounded-3xl bg-[#161216] border border-white/10 flex flex-col justify-between">
              <div>
                <h3 className="text-xl font-serif font-bold text-white mb-2">Старт</h3>
                <p className="text-xs text-[#B8A8AF] mb-6">Для початківців та знайомства</p>
                <div className="mb-6">
                  <span className="text-4xl font-extrabold text-white font-mono">$0</span>
                  <span className="text-xs text-[#B8A8AF]"> / назавжди</span>
                </div>

                <ul className="space-y-3.5 text-xs text-[#FAF7F2]/90">
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-[#D48B80]" />
                    <span>5 ГБ надійного сховища</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-[#D48B80]" />
                    <span>До 3 активних галерей</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-[#D48B80]" />
                    <span>Відбір фото клієнтом</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-[#D48B80]" />
                    <span>Пряме завантаження ZIP</span>
                  </li>
                </ul>
              </div>

              <div className="mt-8 pt-6 border-t border-white/10">
                <Link href={user ? "/admin/galleries" : "/register"}>
                  <Button variant="outline" size="md" fullWidth>
                    {user ? "Перейти в кабінет" : "Спробувати безкоштовно"}
                  </Button>
                </Link>
              </div>
            </div>

            {/* Pro Tier */}
            <div className="p-8 rounded-3xl bg-[#181318] border border-[#5C1D2E] ring-2 ring-[#5C1D2E]/40 flex flex-col justify-between relative shadow-2xl shadow-[#5C1D2E]/20">
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                <span className="bg-gradient-to-r from-[#5C1D2E] to-[#8B2644] text-[#FAF7F2] text-[10px] uppercase font-bold tracking-widest px-3 py-1 rounded-full shadow-lg border border-[#EEDCD5]/20">
                  Найпопулярніший
                </span>
              </div>

              <div>
                <h3 className="text-xl font-serif font-bold text-white mb-2 flex items-center gap-2">
                  <span>Профі</span>
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                </h3>
                <p className="text-xs text-[#B8A8AF] mb-6">Для комерційних фотографів</p>
                <div className="mb-6">
                  <span className="text-4xl font-extrabold text-white font-mono">$19</span>
                  <span className="text-xs text-[#B8A8AF]"> / місяць</span>
                </div>

                <ul className="space-y-3.5 text-xs text-[#FAF7F2]/90">
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-[#D48B80]" />
                    <span className="font-semibold text-white">100 ГБ швидкого хмарного сховища</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-[#D48B80]" />
                    <span>Необмежена кількість галерей</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-[#D48B80]" />
                    <span>Експорт відбору для Lightroom в 1 клік</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-[#D48B80]" />
                    <span>Захист водяними знаками та паролями</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-[#D48B80]" />
                    <span>Власний логотип та контакти</span>
                  </li>
                </ul>
              </div>

              <div className="mt-8 pt-6 border-t border-white/10">
                <Link href={user ? "/admin/billing" : "/register"}>
                  <Button variant="primary" size="md" fullWidth>
                    {user ? "Керувати підпискою" : "Підключити Pro"}
                  </Button>
                </Link>
              </div>
            </div>

            {/* Studio Tier */}
            <div className="p-8 rounded-3xl bg-[#161216] border border-white/10 flex flex-col justify-between">
              <div>
                <h3 className="text-xl font-serif font-bold text-white mb-2 flex items-center gap-2">
                  <span>Студія</span>
                  <Zap className="w-4 h-4 text-[#D48B80]" />
                </h3>
                <p className="text-xs text-[#B8A8AF] mb-6">Для продакшн-команд та студій</p>
                <div className="mb-6">
                  <span className="text-4xl font-extrabold text-white font-mono">$39</span>
                  <span className="text-xs text-[#B8A8AF]"> / місяць</span>
                </div>

                <ul className="space-y-3.5 text-xs text-[#FAF7F2]/90">
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-[#D48B80]" />
                    <span className="font-semibold text-white">1 ТБ ультрашвидкого сховища</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-[#D48B80]" />
                    <span>Все, що є в тарифі Pro</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-[#D48B80]" />
                    <span>Повне видалення копірайту Pixora</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-[#D48B80]" />
                    <span>Пріоритетне завантаження через CDN</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-[#D48B80]" />
                    <span>Виділена підтримка 24/7</span>
                  </li>
                </ul>
              </div>

              <div className="mt-8 pt-6 border-t border-white/10">
                <Link href={user ? "/admin/billing" : "/register"}>
                  <Button variant="secondary" size="md" fullWidth>
                    {user ? "Керувати підпискою" : "Підключити Studio"}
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
      <footer className="py-12 border-t border-white/10 bg-[#090709] text-center text-xs text-[#B8A8AF]">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Image src="/logo.png" alt="Pixora" width={24} height={24} className="rounded-full object-cover" />
            <span className="font-serif font-bold text-white tracking-widest text-sm">PIXORA</span>
          </div>
          <p>© {new Date().getFullYear()} Pixora. Платформа для професійних фотографів. Всі права захищено.</p>
          <div className="flex items-center gap-6">
            <Link href="/login" className="hover:text-white transition">Вхід</Link>
            <Link href="/register" className="hover:text-white transition">Реєстрація</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
