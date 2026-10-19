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
import LandingPricing from "@/components/landing/LandingPricing";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function LandingPage() {
  const user = await getServerUser();

  return (
    <div className="min-h-screen bg-[#FAF8F5] font-sans text-[#1C1317] selection:bg-[#5C1D2E]/15 selection:text-[#5C1D2E] overflow-x-hidden">
      {/* Sticky Glassmorphic Header */}
      <LandingHeader user={user} />

      {/* ─────────────────────────────────────────────────────────────
          HERO SECTION WITH BRIGHT LUMINOUS PHOTOGRAPHY BACKGROUND
      ───────────────────────────────────────────────────────────── */}
      <section id="hero" className="relative pt-32 sm:pt-40 pb-20 md:pb-28 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Full-bleed Real Photography Background with Warm Light Vignette */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <img
            src="https://images.unsplash.com/photo-1519741497674-611481863552?w=1920&q=80"
            alt="Pixora Photography Background"
            className="w-full h-full object-cover object-center opacity-20 transform scale-105 filter brightness-105 contrast-95"
          />
          {/* Multi-layered Soft Light Vignette Gradient */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#FAF8F5]/40 via-[#FAF8F5]/80 to-[#FAF8F5]" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#FAF8F5]/70 via-transparent to-[#FAF8F5]/70" />
        </div>

        {/* Soft Ambient Wine & Rose Light Glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[450px] bg-gradient-to-tr from-[#5C1D2E]/8 via-[#D48B80]/12 to-[#7A846A]/8 blur-[130px] rounded-full pointer-events-none" />

        <div className="relative z-10 max-w-5xl mx-auto text-center flex flex-col items-center">
          {/* Top Pill / Badge with Logo Accent */}
          <div className="inline-flex items-center gap-2.5 bg-white/95 border border-[#E8DCD5] shadow-xs px-4 py-2 rounded-full text-xs font-semibold text-[#2D141C] mb-8 backdrop-blur-md transition-transform hover:scale-[1.02]">
            <img src="/logo.png" alt="Pixora" className="w-4 h-4 rounded-full object-cover" />
            <span>Преміальні клієнтські галереї для комерційних фотографів</span>
          </div>

          {/* Main Title */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-[#1C1317] leading-[1.12] mb-6 max-w-4xl font-serif">
            Більше, ніж файлообмінник.{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#5C1D2E] via-[#8C2B45] to-[#B84E5F]">
              Преміальний сервіс
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-xl text-[#5C4E55] mb-10 max-w-2xl leading-relaxed font-normal">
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
                className="shadow-md shadow-[#5C1D2E]/25 text-base"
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
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-8 pt-8 border-t border-[#E8DCD5] max-w-3xl w-full text-center">
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#1C1317] font-mono">0 с</div>
              <div className="text-xs text-[#6B5B63] mt-1">Хаосу в месенджерах</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#5C1D2E] font-mono">1 клік</div>
              <div className="text-xs text-[#6B5B63] mt-1">Зручний відбір клієнтом</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#1C1317] font-mono">100%</div>
              <div className="text-xs text-[#6B5B63] mt-1">Захист водяним знаком</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#5C1D2E] font-mono">Lightroom</div>
              <div className="text-xs text-[#6B5B63] mt-1">Миттєвий експорт списку</div>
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
      <section id="comparison" className="py-24 bg-[#F5EFEB] border-y border-[#E8DCD5] px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <Badge variant="wine" size="md" className="mb-3">Порівняння підходів</Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1C1317] tracking-tight mb-4 font-serif">
              Від технічного хаосу — до захоплення клієнта
            </h2>
            <p className="text-base sm:text-lg text-[#5C4E55] max-w-2xl mx-auto">
              Як змінюється досвід клієнта та ваш робочий процес при переході на професійну платформу доставки зйомок.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* The Old Way */}
            <div className="p-8 rounded-3xl bg-white border border-rose-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-semibold mb-6 border border-rose-200">
                  <span>Старий спосіб (Drive / Месенджери)</span>
                </div>
                <h3 className="text-xl font-bold text-[#2D141C] mb-4 font-serif">Незручно, хаотично та повільно</h3>
                <ul className="space-y-4 text-sm text-[#5C4E55]">
                  <li className="flex items-start gap-3">
                    <span className="text-rose-500 font-bold shrink-0">✕</span>
                    <span>Клієнт пише номери файлів вручну у месенджері або скидає скриншоти екрана.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-rose-500 font-bold shrink-0">✕</span>
                    <span>Фотограф вручну шукає кожен кадр у каталозі серед сотень знімків.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-rose-500 font-bold shrink-0">✕</span>
                    <span>Немає захисту від неоплаченого використання та публікації вихідників без ретуші.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-rose-500 font-bold shrink-0">✕</span>
                    <span>Google Drive часто блокує ліміти на завантаження, а месенджери стискають якість.</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* The Pixora Way */}
            <div className="p-8 rounded-3xl bg-white border-2 border-[#5C1D2E]/30 shadow-lg shadow-[#5C1D2E]/5 flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-[#5C1D2E]/5 rounded-full blur-3xl pointer-events-none" />
              <div className="relative z-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#5C1D2E]/10 text-[#5C1D2E] text-xs font-semibold mb-6 border border-[#5C1D2E]/20">
                  <Sparkles className="w-3.5 h-3.5 text-[#5C1D2E]" />
                  <span>Преміальний стандарт Pixora</span>
                </div>
                <h3 className="text-xl font-bold text-[#1C1317] mb-4 font-serif">Естетика, швидкість та репутація</h3>
                <ul className="space-y-4 text-sm text-[#2D141C]">
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#5C1D2E] shrink-0 mt-0.5" />
                    <span>Стильна адаптивна галерея з іменами клієнтів і логотипом вашої студії.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#5C1D2E] shrink-0 mt-0.5" />
                    <span>Клієнт ставить сердечка у 1 дотик зі смартфона і коментує побажання до ретуші.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#5C1D2E] shrink-0 mt-0.5" />
                    <span>Автоматичний експорт відібраних імен у текстовий фільтр Adobe Lightroom за 2 секунди.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#5C1D2E] shrink-0 mt-0.5" />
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
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1C1317] tracking-tight mb-4 font-serif">
            Усе необхідне для впевненої комерційної роботи
          </h2>
          <p className="text-base sm:text-lg text-[#5C4E55] max-w-2xl mx-auto">
            Інструменти, спроєктовані разом із весільними, сімейними та репортажними фотографами.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Lightroom */}
          <div className="md:col-span-2 p-8 rounded-3xl bg-white border border-[#E8DCD5] shadow-xs hover:shadow-md flex flex-col justify-between relative overflow-hidden group hover:border-[#5C1D2E]/30 transition-all">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#5C1D2E]/10 border border-[#5C1D2E]/20 flex items-center justify-center text-[#5C1D2E] mb-6">
                <Copy className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-[#1C1317] mb-2 font-serif">Миттєвий експорт вибірки в Lightroom</h3>
              <p className="text-[#5C4E55] text-sm leading-relaxed max-w-md">
                Більше жодного перегляду блокнотів чи повідомлень. Коли клієнт затверджує відбір, ви натискаєте одну кнопку й отримуєте рядок для фільтра Adobe Lightroom (`Library Filter → Text → Filename → Contains`).
              </p>
            </div>
            <div className="mt-8 p-4 rounded-xl bg-[#FAF8F5] border border-[#E8DCD5] font-mono text-xs text-[#5C1D2E] flex items-center justify-between">
              <span className="truncate">PIX_0142.JPG, PIX_0284.JPG, PIX_0391.JPG, PIX_0512.JPG</span>
              <span className="text-[#6B5B63] text-[11px] shrink-0 ml-4 font-sans font-semibold">1 клік</span>
            </div>
          </div>

          {/* Card 2: Mobile Proofing */}
          <div className="p-8 rounded-3xl bg-white border border-[#E8DCD5] shadow-xs hover:shadow-md flex flex-col justify-between group hover:border-[#5C1D2E]/30 transition-all">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#D48B80]/15 border border-[#D48B80]/30 flex items-center justify-center text-[#5C1D2E] mb-6">
                <Smartphone className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#1C1317] mb-2 font-serif">Зручний мобільний відбір</h3>
              <p className="text-[#5C4E55] text-sm leading-relaxed">
                90% клієнтів дивляться зйомку з телефону. Наш інтерфейс оптимізовано під сенсорні екрани: швидкі свайпи, повноекранний перегляд та лічильник обраних.
              </p>
            </div>
            <div className="mt-8 flex items-center gap-2 text-[#5C1D2E] text-xs font-semibold">
              <Heart className="w-4 h-4 fill-[#5C1D2E]" />
              <span>Збереження у реальному часі</span>
            </div>
          </div>

          {/* Card 3: Watermark Protection */}
          <div className="p-8 rounded-3xl bg-white border border-[#E8DCD5] shadow-xs hover:shadow-md flex flex-col justify-between group hover:border-amber-500/40 transition-all">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600 mb-6">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#1C1317] mb-2 font-serif">Захист водяним знаком</h3>
              <p className="text-[#5C4E55] text-sm leading-relaxed">
                Налаштовуйте текст, прозорість та положення водяного знака. Клієнти зможуть оцінити знімки для відбору, але не зможуть опублікувати неоплачений матеріал.
              </p>
            </div>
            <div className="mt-8 text-xs text-[#6B5B63] font-mono">
              Opacity: 35% • Position: Center
            </div>
          </div>

          {/* Card 4: Chapters & Sections */}
          <div className="md:col-span-2 p-8 rounded-3xl bg-white border border-[#E8DCD5] shadow-xs hover:shadow-md flex flex-col justify-between group hover:border-[#7A846A]/40 transition-all">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#7A846A]/15 border border-[#7A846A]/30 flex items-center justify-center text-[#7A846A] mb-6">
                <Layers className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-[#1C1317] mb-2 font-serif">Розподіл великих зйомок на глави</h3>
              <p className="text-[#5C4E55] text-sm leading-relaxed max-w-md">
                Створюйте логічні блоки для весіль або репортажів: «Ранок нареченої», «Вінчання», «Прогулянка», «Вечірка». Клієнту легко орієнтуватися навіть серед 1000+ знімків.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-2">
              {["Ранок нареченої", "Церемонія", "Прогулянка", "Банкет"].map((s, i) => (
                <span key={i} className="px-3 py-1.5 rounded-lg bg-[#FAF8F5] border border-[#E8DCD5] text-xs font-semibold text-[#1C1317]">
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          PRICING PLANS (REACTIVE & AUTH-AWARE)
      ───────────────────────────────────────────────────────────── */}
      <LandingPricing initialUser={user} />

      {/* ─────────────────────────────────────────────────────────────
          FOOTER WITH LEGAL LINKS & NAVIGATION
      ───────────────────────────────────────────────────────────── */}
      <footer className="border-t border-[#E8DCD5] bg-[#F5EFEB] text-xs text-[#5C4E55] pt-16 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-[#E8DCD5]">
            {/* Col 1: Brand & Bio */}
            <div className="space-y-4 md:col-span-1">
              <div className="flex items-center gap-2.5">
                <Image src="/logo.png" alt="Pixora" width={28} height={28} className="rounded-lg object-contain" />
                <span className="font-serif font-bold text-[#1C1317] tracking-widest text-base">PIXORA</span>
              </div>
              <p className="text-[#5C4E55] text-xs leading-relaxed font-medium">
                Преміальна цифрова веб-платформа для професійних фотографів. Естетичні клієнтські галереї, захист водяними знаками, швидкий відбір та інтеграція з Adobe Lightroom.
              </p>
              <div className="text-[11px] text-[#7A6B72] font-medium">
                Підтримка: <a href="mailto:support@pixora.app" className="text-[#5C1D2E] font-semibold hover:underline">support@pixora.app</a>
              </div>
            </div>

            {/* Col 2: Навігація */}
            <div className="space-y-3">
              <div className="text-[#1C1317] font-semibold text-xs uppercase tracking-wider font-mono">Платформа</div>
              <ul className="space-y-2">
                <li><a href="#features" className="hover:text-[#5C1D2E] transition font-medium">Можливості</a></li>
                <li><a href="#demo" className="hover:text-[#5C1D2E] transition font-medium">Демо-галерея</a></li>
                <li><a href="#comparison" className="hover:text-[#5C1D2E] transition font-medium">Порівняння</a></li>
                <li><a href="#pricing" className="hover:text-[#5C1D2E] transition font-medium">Тарифні плани</a></li>
              </ul>
            </div>

            {/* Col 3: Юридична інформація */}
            <div className="space-y-3">
              <div className="text-[#1C1317] font-semibold text-xs uppercase tracking-wider font-mono">Юридичні документи</div>
              <ul className="space-y-2">
                <li><Link href="/terms" className="hover:text-[#5C1D2E] transition font-medium">Умови використання</Link></li>
                <li><Link href="/privacy" className="hover:text-[#5C1D2E] transition font-medium">Політика конфіденційності</Link></li>
                <li><Link href="/cookies" className="hover:text-[#5C1D2E] transition font-medium">Політика файлів Cookie</Link></li>
                <li><Link href="/refund" className="hover:text-[#5C1D2E] transition font-medium">Політика повернення коштів</Link></li>
              </ul>
            </div>

            {/* Col 4: Акаунт & Безпека */}
            <div className="space-y-3">
              <div className="text-[#1C1317] font-semibold text-xs uppercase tracking-wider font-mono">Кабінет та безпека</div>
              <ul className="space-y-2">
                <li><Link href="/login" className="hover:text-[#5C1D2E] transition font-medium">Вхід у кабінет</Link></li>
                <li><Link href="/register" className="hover:text-[#5C1D2E] transition font-medium">Створити акаунт</Link></li>
                <li><Link href="/admin/billing" className="hover:text-[#5C1D2E] transition font-medium">Керування підпискою</Link></li>
              </ul>
              <div className="pt-2 text-[11px] text-[#5C4E55] flex items-center gap-1.5 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-600 inline-block"></span>
                <span>Безпечні платежі через Stripe</span>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#7A6B72] font-medium">
            <p>© {new Date().getFullYear()} Pixora SaaS. Всі права захищено.</p>
            <div className="flex items-center gap-6">
              <Link href="/terms" className="hover:text-[#5C1D2E] transition">Умови</Link>
              <Link href="/privacy" className="hover:text-[#5C1D2E] transition">Конфіденційність</Link>
              <Link href="/refund" className="hover:text-[#5C1D2E] transition">Повернення</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
