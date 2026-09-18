import Link from "next/link";
import Image from "next/image";
import { getServerUser } from "@/lib/auth";
import { Check, Star, Zap, Heart, Download, ShieldCheck, Smartphone, Lock, Camera, Palette, User, UploadCloud, Link as LinkIcon, Image as ImageIcon, ArrowRight } from "lucide-react";
import GalleryShowcase from "@/components/landing/GalleryShowcase";
import LandingHeader from "@/components/landing/LandingHeader";
import { Caveat } from "next/font/google";

const caveat = Caveat({ subsets: ["cyrillic", "latin"], weight: ["700"] });

export default async function LandingPage() {
  const user = await getServerUser();

  return (
    <div className="min-h-screen bg-[#FAF7F2] font-sans selection:bg-[#4A1525] selection:text-white overflow-x-hidden">
      
      <LandingHeader user={user} />

      {/* HERO SECTION */}
      <section id="hero" className="relative pt-36 pb-32 px-4 sm:px-6 lg:px-8 scroll-mt-24 overflow-hidden bg-brand-primary">
        {/* Background Image & Overlay */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <Image 
            src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=2000&q=80" 
            alt="Hero background" 
            fill
            className="object-cover object-center mix-blend-overlay opacity-40"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#2B0C15]/90 to-transparent"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between">
          
          <div className="md:w-1/2 text-left pt-12 md:pt-24">
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-serif font-medium text-white leading-tight mb-6">
              Краще, ніж просто фотографії
            </h1>
            
            <p className="text-xl md:text-2xl text-brand-border/80 mb-10 leading-relaxed font-light">
              Стильні галереї, зручний відбір,
              <br />
              автоматичний експорт у Lightroom
            </p>
            
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <Link href={user ? "/admin/galleries" : "/register"} className="w-full sm:w-auto bg-brand-bg hover:bg-white text-brand-primary px-8 py-4 rounded-full font-bold text-base transition-colors shadow-lg flex items-center justify-center gap-2">
                Створити галерею <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="#demo" className="w-full sm:w-auto bg-transparent hover:bg-white/10 text-white border border-white/30 px-8 py-4 rounded-full font-medium text-base transition-colors text-center">
                Дізнатись більше
              </Link>
            </div>
          </div>

          {/* Decorative Circle from Screenshot 1 */}
          <div className="md:w-1/2 mt-16 md:mt-0 flex justify-center md:justify-end">
            <div className="relative w-72 h-72 md:w-96 md:h-96 rounded-full border border-white/20 p-2 flex items-center justify-center shadow-2xl overflow-hidden bg-[#2B0C15]/50 backdrop-blur-sm">
               <Image 
                src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80" 
                alt="Showcase" 
                fill
                className="object-cover rounded-full mix-blend-overlay opacity-60"
              />
              <div className="relative z-10 text-white text-center flex flex-col items-center">
                 <Camera className="w-16 h-16 mb-2 opacity-80" strokeWidth={1.5} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BEFORE / AFTER SECTION */}
      <section className="py-24 bg-[#FAF7F2] px-4 sm:px-6 lg:px-8 border-y border-stone-200">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-extrabold text-stone-900 mb-4">Від хаосу до естетики</h2>
            <p className="text-xl text-stone-600 max-w-2xl mx-auto">
              Покажіть своїм клієнтам професійний підхід з першої секунди.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
            {/* BEFORE */}
            <div className="bg-white rounded-3xl p-8 border border-red-100 shadow-sm relative">
              <div className="absolute top-0 right-8 -translate-y-1/2 bg-red-100 text-red-600 px-4 py-1 rounded-full text-sm font-bold shadow-sm">
                Як було раніше
              </div>
              <div className="bg-stone-100 rounded-xl p-4 mb-6 flex flex-col gap-3 font-mono text-xs text-stone-600">
                <div className="flex items-center gap-2"><div className="w-6 h-6 bg-blue-100 rounded flex items-center justify-center">📄</div> IMG_4829.JPG</div>
                <div className="flex items-center gap-2"><div className="w-6 h-6 bg-blue-100 rounded flex items-center justify-center">📄</div> IMG_4830.JPG</div>
                <div className="flex items-center gap-2"><div className="w-6 h-6 bg-blue-100 rounded flex items-center justify-center">📄</div> IMG_4831.JPG</div>
              </div>
              <div className="bg-green-50 text-stone-800 p-4 rounded-xl rounded-bl-sm mb-2 text-sm shadow-sm inline-block">
                Привіт! Відретушуй 12-ту фотку, де я боком, і ще IMG_4830, тільки не дуже світло.
              </div>
              <div className="mt-4 text-stone-500 font-medium">
                Хаос з назвами файлів, Google Drive, переплутані номери та незручний перегляд на телефоні.
              </div>
            </div>

            {/* AFTER */}
            <div className="bg-white rounded-3xl p-8 border border-[#4A1525]/20 shadow-xl relative transform md:-translate-y-4">
              <div className="absolute top-0 right-8 -translate-y-1/2 bg-[#4A1525] text-white px-4 py-1 rounded-full text-sm font-bold shadow-md">
                З Pixora
              </div>
              <div className="bg-stone-50 rounded-xl p-1 mb-6 flex flex-col gap-2">
                <div className="bg-white p-3 rounded-lg shadow-sm border border-stone-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-stone-200 rounded-md bg-[url('https://images.unsplash.com/photo-1519741497674-611481863552?w=100&q=80')] bg-cover"></div>
                    <div>
                      <div className="text-sm font-bold text-stone-800">Ранок нареченої</div>
                      <div className="text-xs text-stone-500">14 відібрано</div>
                    </div>
                  </div>
                  <Heart className="w-5 h-5 text-red-500 fill-red-500" />
                </div>
              </div>
              <div className="flex items-center gap-2 mt-6">
                <div className="w-8 h-8 rounded-full bg-[#4A1525] flex items-center justify-center flex-shrink-0">
                  <Check className="w-4 h-4 text-white" />
                </div>
                <div className="text-stone-700 font-medium leading-tight text-sm">
                  Естетична веб-галерея, клієнт обирає серцем зі смартфона, фотограф в 1 клік копіює список або ZIP.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="py-24 bg-white px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-extrabold text-stone-900 mb-4">Все, що потрібно професіоналу</h2>
            <p className="text-xl text-stone-600 max-w-2xl mx-auto">
              Інструменти, створені спеціально для фотографів, щоб економити час та підвищувати чек.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-[#FAF7F2] p-8 rounded-3xl border border-stone-100 hover:shadow-lg transition-shadow">
              <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-sm mb-6 text-[#4A1525]">
                <Palette className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-stone-900 mb-3">Персональний брендинг</h3>
              <p className="text-stone-600 leading-relaxed">Власний логотип, підпис студії, колірні акценти та відсутність сторонньої реклами у галереях клієнтів.</p>
            </div>
            <div className="bg-[#FAF7F2] p-8 rounded-3xl border border-stone-100 hover:shadow-lg transition-shadow">
              <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-sm mb-6 text-[#4A1525]">
                <Heart className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-stone-900 mb-3">Зручний відбір фото (Proofing)</h3>
              <p className="text-stone-600 leading-relaxed">Клієнти ставлять лайки та залишають коментарі до кадрів на ретуш прямо зі смартфона.</p>
            </div>
            <div className="bg-[#FAF7F2] p-8 rounded-3xl border border-stone-100 hover:shadow-lg transition-shadow">
              <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-sm mb-6 text-[#4A1525]">
                <Download className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-stone-900 mb-3">Оригінальна якість та миттєвий ZIP</h3>
              <p className="text-stone-600 leading-relaxed">Завантаження як легких веб-версій для соцмереж, так і важких оригіналів без жодної компресії.</p>
            </div>
            <div className="bg-[#FAF7F2] p-8 rounded-3xl border border-stone-100 hover:shadow-lg transition-shadow">
              <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-sm mb-6 text-[#4A1525]">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-stone-900 mb-3">Захист водяними знаками</h3>
              <p className="text-stone-600 leading-relaxed">Автоматичне накладання авторського знака на фотографії для безпечного перегляду та захисту прав.</p>
            </div>
            <div className="bg-[#FAF7F2] p-8 rounded-3xl border border-stone-100 hover:shadow-lg transition-shadow">
              <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-sm mb-6 text-[#4A1525]">
                <Smartphone className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-stone-900 mb-3">Мобільна оптимізація</h3>
              <p className="text-stone-600 leading-relaxed">Ідеальний адаптив під iPhone та Android. Можливість збереження альбому на екран смартфона як додаток.</p>
            </div>
            <div className="bg-[#FAF7F2] p-8 rounded-3xl border border-stone-100 hover:shadow-lg transition-shadow">
              <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-sm mb-6 text-[#4A1525]">
                <Lock className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-stone-900 mb-3">Контроль доступу</h3>
              <p className="text-stone-600 leading-relaxed">Вхід за захищеним токеном або PIN-кодом, щоб конфіденційні зйомки залишалися суворо приватними.</p>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-24 bg-stone-900 px-4 sm:px-6 lg:px-8 text-white relative overflow-hidden scroll-mt-24">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-[#4A1525]/20 blur-[120px] rounded-full mix-blend-screen transform translate-x-1/3 -translate-y-1/3 pointer-events-none"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-extrabold mb-4">Як це працює</h2>
            <p className="text-xl text-stone-400 max-w-2xl mx-auto">3 прості кроки від зйомки до задоволеного клієнта.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center relative">
            <div className="hidden md:block absolute top-12 left-1/6 right-1/6 h-0.5 bg-stone-800"></div>
            <div className="relative">
              <div className="w-24 h-24 mx-auto bg-[#4A1525] rounded-3xl flex items-center justify-center mb-8 shadow-xl transform rotate-3">
                <UploadCloud className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4">1. Завантажте зйомку</h3>
              <p className="text-stone-400 leading-relaxed">Перетягніть фотографії в адмінку Pixora. Платформа миттєво згенерує прев'ю та безпечно збереже оригінали у хмарі.</p>
            </div>
            <div className="relative">
              <div className="w-24 h-24 mx-auto bg-stone-800 rounded-3xl flex items-center justify-center mb-8 shadow-xl transform -rotate-3 border border-stone-700">
                <LinkIcon className="w-10 h-10 text-stone-300" />
              </div>
              <h3 className="text-2xl font-bold mb-4">2. Надішліть посилання</h3>
              <p className="text-stone-400 leading-relaxed">Один клік, і гарна посилання з прев'ю вже у клієнта в Telegram, Viber, WhatsApp чи Instagram.</p>
            </div>
            <div className="relative">
              <div className="w-24 h-24 mx-auto bg-stone-800 rounded-3xl flex items-center justify-center mb-8 shadow-xl transform rotate-3 border border-stone-700">
                <Heart className="w-10 h-10 text-stone-300" />
              </div>
              <h3 className="text-2xl font-bold mb-4">3. Отримайте відбір</h3>
              <p className="text-stone-400 leading-relaxed">Клієнт обирає фаворити без незручних номерів файлів і папок на диску. Ви бачите вибір у реальному часі.</p>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING SECTION */}
      <section id="pricing" className="py-24 bg-[#FAF7F2] px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-extrabold text-stone-900 mb-4">Тарифи без прихованих платежів</h2>
            <p className="text-xl text-stone-600 max-w-2xl mx-auto">
              Почніть безкоштовно та переходьте на розширені plans, коли ваш бізнес зростає.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* FREE PLAN */}
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-stone-200 flex flex-col relative transition-transform hover:-translate-y-1">
              <h3 className="text-xl font-bold text-stone-900 mb-2">Free / Старт</h3>
              <p className="text-stone-500 text-sm mb-6">Для тих, хто тільки починає</p>
              <div className="mb-6">
                <span className="text-5xl font-black text-stone-900">$0</span>
                <span className="text-stone-500 font-medium">/міс</span>
              </div>
              
              <ul className="space-y-4 mb-8 flex-1">
                <li className="flex items-start gap-3 text-stone-700">
                  <Check className="w-5 h-5 text-green-500 shrink-0" />
                  <span>5 GB сховища</span>
                </li>
                <li className="flex items-start gap-3 text-stone-700">
                  <Check className="w-5 h-5 text-green-500 shrink-0" />
                  <span>Максимум 3 галереї</span>
                </li>
                <li className="flex items-start gap-3 text-stone-700">
                  <Check className="w-5 h-5 text-green-500 shrink-0" />
                  <span>Стандартний брендинг</span>
                </li>
                <li className="flex items-start gap-3 text-stone-700">
                  <Check className="w-5 h-5 text-green-500 shrink-0" />
                  <span>Швидка генерація ZIP</span>
                </li>
              </ul>
              
              <Link href={user ? "/admin/billing" : "/register"} className="block w-full py-4 rounded-xl font-bold text-center bg-stone-100 text-stone-800 hover:bg-stone-200 transition-colors">
                Почати безкоштовно
              </Link>
            </div>

            {/* PRO PLAN */}
            <div className="bg-[#4A1525] rounded-3xl p-8 shadow-2xl border border-[#380F1B] flex flex-col relative transform md:-translate-y-4">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-amber-400 text-amber-950 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest flex items-center gap-1.5 shadow-md">
                <Star className="w-3.5 h-3.5" /> Рекомендований
              </div>
              
              <h3 className="text-xl font-bold text-white mb-2">Pro</h3>
              <p className="text-white/70 text-sm mb-6">Для активних фотографів</p>
              <div className="mb-6">
                <span className="text-5xl font-black text-white">$15</span>
                <span className="text-white/70 font-medium">/міс</span>
              </div>
              
              <ul className="space-y-4 mb-8 flex-1">
                <li className="flex items-start gap-3 text-white">
                  <Check className="w-5 h-5 text-green-400 shrink-0" />
                  <span>100 GB сховища</span>
                </li>
                <li className="flex items-start gap-3 text-white">
                  <Check className="w-5 h-5 text-green-400 shrink-0" />
                  <span>Необмежена кількість галерей</span>
                </li>
                <li className="flex items-start gap-3 text-white">
                  <Check className="w-5 h-5 text-green-400 shrink-0" />
                  <span>Власний водяний знак</span>
                </li>
                <li className="flex items-start gap-3 text-white">
                  <Check className="w-5 h-5 text-green-400 shrink-0" />
                  <span>Завантаження оригіналів</span>
                </li>
                <li className="flex items-start gap-3 text-white">
                  <Check className="w-5 h-5 text-green-400 shrink-0" />
                  <span>Швидка генерація ZIP</span>
                </li>
              </ul>

              <Link href={user ? "/admin/billing" : "/register?plan=pro"} className="block w-full py-4 rounded-xl font-bold text-center bg-white text-[#4A1525] hover:bg-stone-100 transition-colors shadow-lg">
                Обрати Pro
              </Link>
            </div>

            {/* STUDIO PLAN */}
            <div className="bg-stone-900 rounded-3xl p-8 shadow-sm border border-stone-800 flex flex-col relative transition-transform hover:-translate-y-1">
              <h3 className="text-xl font-bold text-white mb-2">Studio</h3>
              <p className="text-stone-400 text-sm mb-6">Для великих студій та команд</p>
              <div className="mb-6">
                <span className="text-5xl font-black text-white">$45</span>
                <span className="text-stone-400 font-medium">/міс</span>
              </div>
              
              <ul className="space-y-4 mb-8 flex-1">
                <li className="flex items-start gap-3 text-stone-200">
                  <Check className="w-5 h-5 text-green-500 shrink-0" />
                  <span>1 TB (1000 GB) сховища</span>
                </li>
                <li className="flex items-start gap-3 text-stone-200">
                  <Check className="w-5 h-5 text-green-500 shrink-0" />
                  <span>Всі переваги Pro</span>
                </li>
                <li className="flex items-start gap-3 text-stone-200">
                  <Check className="w-5 h-5 text-green-500 shrink-0" />
                  <span>Пріоритетна швидкість ZIP</span>
                </li>
                <li className="flex items-start gap-3 text-stone-200">
                  <Check className="w-5 h-5 text-green-500 shrink-0" />
                  <span>Кастомний домен (незабаром)</span>
                </li>
              </ul>

              <Link href={user ? "/admin/billing" : "/register?plan=studio"} className="block w-full py-4 rounded-xl font-bold text-center bg-stone-800 text-white hover:bg-stone-700 transition-colors">
                <span className="flex items-center justify-center gap-2"><Zap className="w-4 h-4" /> Обрати Studio</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto bg-[#4A1525] rounded-[3rem] p-10 md:p-20 text-center relative overflow-hidden shadow-2xl">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
          <div className="relative z-10">
            <h2 className="text-3xl md:text-5xl font-black text-white mb-8 leading-tight">
              Готові підняти сервіс для своїх клієнтів на новий рівень?
            </h2>
            <Link href={user ? "/admin/galleries" : "/register"} className="inline-block bg-white text-[#4A1525] px-10 py-5 rounded-full font-extrabold text-lg transition-transform hover:scale-105 shadow-xl">
              Почати користуватися безкоштовно
            </Link>
            <p className="text-white/70 mt-6 font-medium">Кредитна картка не потрібна. 5 GB назавжди безкоштовно.</p>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-stone-900 pt-16 pb-8 px-4 sm:px-6 lg:px-8 border-t border-stone-800">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <Link href="#hero" className="flex items-center gap-2 group">
            <Image 
              src="/logo.png" 
              alt="Pixora Logo" 
              width={32} 
              height={32} 
              className="h-9 w-auto object-contain brightness-0 invert opacity-90 transition-transform group-hover:scale-105"
            />
            <span className={`text-3xl ${caveat.className} font-normal text-white tracking-tight group-hover:text-stone-300 transition-colors mt-1`}>Pixora</span>
          </Link>
          
          <div className="flex flex-wrap justify-center gap-8">
            <Link href="#" className="text-stone-400 hover:text-white transition-colors text-sm font-medium">Умови використання</Link>
            <Link href="#" className="text-stone-400 hover:text-white transition-colors text-sm font-medium">Політика конфіденційності</Link>
            <Link href="#" className="text-stone-400 hover:text-white transition-colors text-sm font-medium">Підтримка</Link>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-stone-800 text-center text-stone-500 text-sm">
          &copy; {new Date().getFullYear()} Pixora. Усі права захищено. Створено з ❤️ для фотографів.
        </div>
      </footer>

    </div>
  );
}
