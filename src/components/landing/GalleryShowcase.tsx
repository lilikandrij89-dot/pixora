"use client";

import React, { useState } from "react";
import { 
  Heart, 
  Download, 
  Maximize2, 
  UploadCloud, 
  Copy, 
  Check, 
  LayoutDashboard, 
  Image as ImageIcon, 
  Users, 
  FileImage, 
  Sparkles,
  Lock,
  ArrowRight
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const PHOTOS = [
  { id: 1, url: "https://images.unsplash.com/photo-1519741497674-611481863552?w=800&q=80", cat: "Ранок нареченої", name: "PIX_0142.JPG" },
  { id: 2, url: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800&q=80", cat: "Церемонія", name: "PIX_0284.JPG" },
  { id: 3, url: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=800&q=80", cat: "Прогулянка", name: "PIX_0391.JPG" },
  { id: 4, url: "https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=800&q=80", cat: "Вечірка", name: "PIX_0512.JPG" },
  { id: 5, url: "https://images.unsplash.com/photo-1606800052052-a08af7148866?w=800&q=80", cat: "Церемонія", name: "PIX_0620.JPG" },
  { id: 6, url: "https://images.unsplash.com/photo-1520854221256-17451cc331bf?w=800&q=80", cat: "Прогулянка", name: "PIX_0788.JPG" },
];

const TABS = ["Всі кадри", "Ранок нареченої", "Церемонія", "Прогулянка", "Вечірка"];

export default function GalleryShowcase() {
  const [view, setView] = useState<"CLIENT" | "ADMIN">("CLIENT");
  const [activeTab, setActiveTab] = useState("Всі кадри");
  const [favorites, setFavorites] = useState<number[]>([1, 2, 4]);
  const [copied, setCopied] = useState(false);

  const toggleFavorite = (id: number) => {
    setFavorites(prev => prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]);
  };

  const handleCopyLightroom = () => {
    const selectedNames = PHOTOS.filter(p => favorites.includes(p.id)).map(p => p.name).join(", ");
    navigator.clipboard?.writeText(selectedNames || "PIX_0142.JPG, PIX_0284.JPG");
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const filteredPhotos = activeTab === "Всі кадри" ? PHOTOS : PHOTOS.filter(p => p.cat === activeTab);

  return (
    <div className="w-full max-w-5xl mx-auto mt-10">
      {/* Switch View Pills */}
      <div className="flex justify-center mb-6 relative z-10">
        <div className="bg-white/95 backdrop-blur-xl p-1.5 rounded-full flex gap-1.5 shadow-md border border-[#E8DCD5]">
          <button 
            type="button"
            onClick={() => setView("CLIENT")}
            className={`px-5 py-2.5 rounded-full font-semibold text-xs sm:text-sm transition-all duration-300 flex items-center gap-2 cursor-pointer ${
              view === "CLIENT" 
                ? "bg-[#5C1D2E] text-white shadow-md shadow-[#5C1D2E]/25 border border-[#5C1D2E]" 
                : "text-[#5C4E55] hover:text-[#1C1317] hover:bg-[#F5EFEB]"
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            Клієнтський вигляд
          </button>
          <button 
            type="button"
            onClick={() => setView("ADMIN")}
            className={`px-5 py-2.5 rounded-full font-semibold text-xs sm:text-sm transition-all duration-300 flex items-center gap-2 cursor-pointer ${
              view === "ADMIN" 
                ? "bg-[#5C1D2E] text-white shadow-md shadow-[#5C1D2E]/25 border border-[#5C1D2E]" 
                : "text-[#5C4E55] hover:text-[#1C1317] hover:bg-[#F5EFEB]"
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            Кабінет фотографа
          </button>
        </div>
      </div>

      {/* Browser Window Mockup */}
      <div className="bg-white rounded-2xl md:rounded-3xl shadow-xl shadow-[#5C1D2E]/8 overflow-hidden border border-[#E8DCD5]">
        {/* Browser Topbar */}
        <div className="bg-[#F8F4F0] px-4 py-3 flex items-center justify-between border-b border-[#E8DCD5]">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-rose-400"></div>
            <div className="w-3 h-3 rounded-full bg-amber-400"></div>
            <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
          </div>
          <div className="bg-white px-4 py-1.5 rounded-lg text-xs text-[#5C4E55] shadow-xs flex items-center gap-2 font-mono border border-[#E8DCD5]">
            <Lock className="w-3 h-3 text-[#5C1D2E]" />
            pixora.app/g/love-story-karpaty
          </div>
          <div className="w-12 text-right">
            <span className="text-[10px] uppercase font-mono tracking-widest text-[#5C1D2E] font-bold">Live Demo</span>
          </div>
        </div>

        {/* Content Area */}
        <div className="bg-[#FCFAF8] min-h-[580px] relative text-[#1C1317]">
          {view === "CLIENT" ? (
            <div className="p-4 sm:p-8">
              {/* Client Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4 border-b border-[#E8DCD5] pb-6">
                <div>
                  <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#5C1D2E]/10 text-[#5C1D2E] text-xs font-semibold mb-2 border border-[#5C1D2E]/20">
                    <Sparkles className="w-3 h-3 text-[#5C1D2E]" />
                    <span>Клієнтський відбір увімкнено</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1C1317] tracking-tight font-serif">
                    Олександр & Вікторія — Love Story
                  </h2>
                  <p className="text-[#5C4E55] text-xs sm:text-sm mt-1">
                    Студія «Ars Magna» • 120 фотографій • Ліміт відбору: 25 кадрів
                  </p>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <button 
                    type="button"
                    onClick={handleCopyLightroom}
                    className="flex items-center justify-center gap-2 bg-white hover:bg-[#F5EFEB] text-[#2D141C] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border border-[#E8DCD5] shadow-xs transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span className="text-emerald-700 font-bold">Скопійовано!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 text-[#5C1D2E]" />
                        <span>Експорт для Lightroom</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center justify-center gap-2 bg-[#5C1D2E] text-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold shadow-md shadow-[#5C1D2E]/20">
                    <Heart className="w-4 h-4 fill-white text-white" />
                    <span>Обрані ({favorites.length})</span>
                  </div>
                </div>
              </div>

              {/* Category Tabs */}
              <div className="flex overflow-x-auto gap-2 pb-4 mb-6 no-scrollbar">
                {TABS.map(tab => (
                  <button 
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`whitespace-nowrap px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
                      activeTab === tab 
                        ? "bg-[#5C1D2E] text-white shadow-sm border border-[#5C1D2E]" 
                        : "bg-white text-[#5C4E55] border border-[#E8DCD5] hover:text-[#1C1317] hover:border-[#D8C7C0]"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Photo Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredPhotos.map((photo) => {
                  const isFav = favorites.includes(photo.id);
                  return (
                    <div 
                      key={photo.id} 
                      className="group relative overflow-hidden rounded-2xl bg-white aspect-[3/4] border border-[#E8DCD5] shadow-xs cursor-pointer"
                    >
                      <img 
                        src={photo.url} 
                        alt="Photo" 
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105" 
                        loading="lazy" 
                      />
                      
                      {/* Gradient Vignette & Watermark */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 opacity-30 group-hover:opacity-70 transition-opacity" />

                      {/* Watermark simulation */}
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
                        <span className="text-white/60 font-bold tracking-[0.25em] text-sm uppercase -rotate-12 border border-white/30 px-4 py-2 rounded-lg backdrop-blur-[1px] shadow-sm">
                          © Ars Magna Studio
                        </span>
                      </div>

                      {/* Top Bar with Like Button */}
                      <div className="absolute top-3 right-3 z-10 flex gap-2">
                        <motion.button 
                          whileTap={{ scale: 0.85 }}
                          type="button"
                          onClick={(e) => { e.stopPropagation(); toggleFavorite(photo.id); }}
                          aria-label="В обране"
                          className={`min-h-[40px] min-w-[40px] w-10 h-10 rounded-full backdrop-blur-md flex items-center justify-center transition-all ${
                            isFav 
                              ? "bg-[#5C1D2E] text-white shadow-md shadow-[#5C1D2E]/40 border border-[#D48B80]/40" 
                              : "bg-white/80 hover:bg-white text-[#2D141C] border border-[#E8DCD5] shadow-xs"
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${isFav ? "fill-white text-white" : "text-[#5C4E55]"}`} />
                        </motion.button>
                      </div>

                      {/* Bottom Photo Info */}
                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs font-mono">
                        <span className="bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-md border border-white/20">
                          {photo.name}
                        </span>
                        <span className="text-[11px] text-white/90 font-sans font-semibold drop-shadow">
                          {photo.cat}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="flex flex-col md:flex-row h-full min-h-[580px]">
              {/* Sidebar Dashboard */}
              <div className="w-full md:w-72 bg-white border-r border-[#E8DCD5] p-6 flex flex-col gap-6">
                <div>
                  <h3 className="text-xs font-bold text-[#6B5B63] uppercase tracking-wider mb-3">Статистика галереї</h3>
                  <div className="space-y-3">
                    <div className="bg-[#FAF8F5] p-3.5 rounded-xl border border-[#E8DCD5] flex items-center justify-between shadow-xs">
                      <div className="flex items-center gap-2.5 text-[#5C4E55] text-sm">
                        <Users className="w-4 h-4 text-[#5C1D2E]"/> Перегляди
                      </div>
                      <span className="font-bold text-[#1C1317] font-mono">342</span>
                    </div>
                    <div className="bg-[#FAF8F5] p-3.5 rounded-xl border border-[#E8DCD5] flex items-center justify-between shadow-xs">
                      <div className="flex items-center gap-2.5 text-[#5C4E55] text-sm">
                        <Heart className="w-4 h-4 text-[#5C1D2E]"/> Відібрано
                      </div>
                      <span className="font-bold text-[#1C1317] font-mono">{favorites.length} / 25</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-bold text-[#6B5B63] uppercase tracking-wider mb-3">Експорт імен для Lightroom</h3>
                  <button 
                    type="button"
                    onClick={handleCopyLightroom}
                    className="w-full bg-[#5C1D2E] hover:bg-[#6B1D35] text-white py-3 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-[#5C1D2E]/20 border border-[#5C1D2E]/30 cursor-pointer"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                    <span>{copied ? "Скопійовано для фільтра!" : "Копіювати імена файлів"}</span>
                  </button>
                  <p className="text-[11px] text-[#6B5B63] mt-2 leading-relaxed">
                    Вставте скопійований рядок у Lightroom: Library → Filter by Text → Filename → Contains.
                  </p>
                </div>
              </div>

              {/* Main Admin Area */}
              <div className="flex-1 p-6 md:p-8 bg-[#FAF8F5]">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h2 className="text-xl font-serif font-bold text-[#1C1317]">Керування зйомкою</h2>
                    <p className="text-xs text-[#5C4E55] mt-0.5">120 файлів • Водяний знак: Увімкнено (Центр, 35%)</p>
                  </div>
                  <div className="text-xs font-semibold px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Активна галерея
                  </div>
                </div>

                <div className="border-2 border-dashed border-[#D8C7C0] rounded-2xl p-10 flex flex-col items-center justify-center text-center bg-white hover:bg-[#FDFBF9] transition-all cursor-pointer mb-6 group shadow-xs">
                  <UploadCloud className="w-10 h-10 text-[#5C4E55] group-hover:text-[#5C1D2E] transition-colors mb-3" />
                  <h3 className="text-base font-serif font-bold text-[#1C1317] mb-1">Швидке завантаження зйомок</h3>
                  <p className="text-[#5C4E55] text-xs">Перетягніть оригінали сюди (JPEG, WebP). Прев&apos;ю та водяні знаки згенеруються автоматично.</p>
                </div>

                <div className="space-y-2.5">
                  {[
                    { name: "PIX_0142.JPG", size: "8.4 MB", status: "Готово", section: "Ранок нареченої" },
                    { name: "PIX_0284.JPG", size: "11.2 MB", status: "Готово", section: "Церемонія" },
                    { name: "PIX_0391.JPG", size: "9.7 MB", status: "Готово", section: "Прогулянка" },
                  ].map((f, i) => (
                    <div key={i} className="flex items-center justify-between p-3.5 bg-white rounded-xl border border-[#E8DCD5] text-xs shadow-xs">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-[#F3EDE8] rounded-lg flex items-center justify-center text-[#5C1D2E]">
                          <FileImage className="w-4 h-4"/>
                        </div>
                        <div>
                          <div className="font-semibold text-[#1C1317] font-mono">{f.name}</div>
                          <div className="text-[#6B5B63] text-[11px]">{f.size} • Секція: {f.section}</div>
                        </div>
                      </div>
                      <div className="text-emerald-700 font-semibold bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                        {f.status}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
