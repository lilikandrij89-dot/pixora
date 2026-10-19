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
        <div className="bg-[#141014]/90 backdrop-blur-xl p-1.5 rounded-full flex gap-1.5 shadow-2xl border border-[#EEDCD5]/20">
          <button 
            type="button"
            onClick={() => setView("CLIENT")}
            className={`px-5 py-2.5 rounded-full font-semibold text-xs sm:text-sm transition-all duration-300 flex items-center gap-2 cursor-pointer ${
              view === "CLIENT" 
                ? "bg-gradient-to-r from-[#5C1D2E] to-[#7A273D] text-white shadow-lg shadow-[#5C1D2E]/40 border border-[#EEDCD5]/20" 
                : "text-[#B8A8AF] hover:text-white hover:bg-white/[0.04]"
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
                ? "bg-gradient-to-r from-[#5C1D2E] to-[#7A273D] text-white shadow-lg shadow-[#5C1D2E]/40 border border-[#EEDCD5]/20" 
                : "text-[#B8A8AF] hover:text-white hover:bg-white/[0.04]"
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            Кабінет фотографа
          </button>
        </div>
      </div>

      {/* Browser Window Mockup */}
      <div className="bg-[#120F12] rounded-2xl md:rounded-3xl shadow-2xl shadow-black/80 overflow-hidden border border-[#EEDCD5]/15">
        {/* Browser Topbar */}
        <div className="bg-[#181318] px-4 py-3 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-rose-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-amber-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-emerald-500/80"></div>
          </div>
          <div className="bg-[#0D0B0E] px-4 py-1.5 rounded-lg text-xs text-[#B8A8AF] shadow-inner flex items-center gap-2 font-mono border border-white/5">
            <Lock className="w-3 h-3 text-[#D48B80]" />
            pixora.app/g/love-story-karpaty
          </div>
          <div className="w-12 text-right">
            <span className="text-[10px] uppercase font-mono tracking-widest text-[#D48B80]">Live Demo</span>
          </div>
        </div>

        {/* Content Area */}
        <div className="bg-[#0D0B0E] min-h-[580px] relative">
          {view === "CLIENT" ? (
            <div className="p-4 sm:p-8">
              {/* Client Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4 border-b border-white/10 pb-6">
                <div>
                  <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#5C1D2E]/25 text-[#D48B80] text-xs font-semibold mb-2 border border-[#5C1D2E]/40">
                    <Sparkles className="w-3 h-3" />
                    <span>Клієнтський відбір увімкнено</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-serif">
                    Олександр & Вікторія — Love Story
                  </h2>
                  <p className="text-[#B8A8AF] text-xs sm:text-sm mt-1">
                    Студія «Ars Magna» • 120 фотографій • Ліміт відбору: 25 кадрів
                  </p>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <button 
                    type="button"
                    onClick={handleCopyLightroom}
                    className="flex items-center justify-center gap-2 bg-[#181318] hover:bg-[#221B22] text-[#FAF7F2] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border border-white/10 transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-400" />
                        <span className="text-emerald-300 font-bold">Скопійовано!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 text-[#D48B80]" />
                        <span>Експорт для Lightroom</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center justify-center gap-2 bg-[#5C1D2E]/40 text-[#FAF7F2] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border border-[#5C1D2E]/60 shadow-md">
                    <Heart className="w-4 h-4 fill-[#D48B80] text-[#D48B80]" />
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
                        ? "bg-[#5C1D2E] text-white shadow-lg shadow-[#5C1D2E]/40 border border-[#EEDCD5]/20" 
                        : "bg-[#181318] text-[#B8A8AF] border border-white/10 hover:text-white hover:border-white/20"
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
                      className="group relative overflow-hidden rounded-2xl bg-[#141014] aspect-[3/4] border border-white/10 shadow-lg cursor-pointer"
                    >
                      <img 
                        src={photo.url} 
                        alt="Photo" 
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105" 
                        loading="lazy" 
                      />
                      
                      {/* Gradient Vignette & Watermark */}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0D0B0E]/80 via-transparent to-[#0D0B0E]/40 opacity-40 group-hover:opacity-80 transition-opacity" />

                      {/* Watermark simulation */}
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
                        <span className="text-white/25 font-bold tracking-[0.25em] text-sm uppercase -rotate-12 border border-white/15 px-4 py-2 rounded-lg backdrop-blur-[1px]">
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
                              ? "bg-[#5C1D2E] text-white shadow-lg shadow-[#5C1D2E]/50 border border-[#D48B80]/40" 
                              : "bg-[#0D0B0E]/60 hover:bg-[#0D0B0E]/90 text-white border border-white/20"
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${isFav ? "fill-[#D48B80] text-[#D48B80]" : ""}`} />
                        </motion.button>
                      </div>

                      {/* Bottom Photo Info */}
                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white/90 text-xs font-mono">
                        <span className="bg-[#0D0B0E]/80 backdrop-blur-md px-2.5 py-1 rounded-md border border-white/10">
                          {photo.name}
                        </span>
                        <span className="text-[11px] text-[#B8A8AF] font-sans">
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
              <div className="w-full md:w-72 bg-[#141014] border-r border-white/10 p-6 flex flex-col gap-6">
                <div>
                  <h3 className="text-xs font-bold text-[#B8A8AF] uppercase tracking-wider mb-3">Статистика галереї</h3>
                  <div className="space-y-3">
                    <div className="bg-[#0D0B0E] p-3.5 rounded-xl border border-white/10 flex items-center justify-between shadow-sm">
                      <div className="flex items-center gap-2.5 text-slate-300 text-sm">
                        <Users className="w-4 h-4 text-[#D48B80]"/> Перегляди
                      </div>
                      <span className="font-bold text-white font-mono">342</span>
                    </div>
                    <div className="bg-[#0D0B0E] p-3.5 rounded-xl border border-white/10 flex items-center justify-between shadow-sm">
                      <div className="flex items-center gap-2.5 text-slate-300 text-sm">
                        <Heart className="w-4 h-4 text-[#D48B80]"/> Відібрано
                      </div>
                      <span className="font-bold text-white font-mono">{favorites.length} / 25</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-bold text-[#B8A8AF] uppercase tracking-wider mb-3">Експорт імен для Lightroom</h3>
                  <button 
                    type="button"
                    onClick={handleCopyLightroom}
                    className="w-full bg-[#5C1D2E] hover:bg-[#6B1D35] text-white py-3 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 transition-all shadow-lg border border-[#EEDCD5]/20 cursor-pointer"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    <span>{copied ? "Скопійовано для фільтра!" : "Копіювати імена файлів"}</span>
                  </button>
                  <p className="text-[11px] text-[#B8A8AF] mt-2 leading-relaxed">
                    Вставте скопійований рядок у Lightroom: Library → Filter by Text → Filename → Contains.
                  </p>
                </div>
              </div>

              {/* Main Admin Area */}
              <div className="flex-1 p-6 md:p-8 bg-[#0D0B0E]">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h2 className="text-xl font-serif font-bold text-white">Керування зйомкою</h2>
                    <p className="text-xs text-[#B8A8AF] mt-0.5">120 файлів • Водяний знак: Увімкнено (Центр, 35%)</p>
                  </div>
                  <div className="text-xs font-semibold px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    Активна галерея
                  </div>
                </div>

                <div className="border-2 border-dashed border-white/10 rounded-2xl p-10 flex flex-col items-center justify-center text-center bg-[#141014]/60 hover:bg-[#141014] transition-all cursor-pointer mb-6 group">
                  <UploadCloud className="w-10 h-10 text-slate-500 group-hover:text-[#D48B80] transition-colors mb-3" />
                  <h3 className="text-base font-serif font-bold text-white mb-1">Швидке завантаження зйомок</h3>
                  <p className="text-[#B8A8AF] text-xs">Перетягніть оригінали сюди (JPEG, WebP). Прев&apos;ю та водяні знаки згенеруються автоматично.</p>
                </div>

                <div className="space-y-2.5">
                  {[
                    { name: "PIX_0142.JPG", size: "8.4 MB", status: "Готово", section: "Ранок нареченої" },
                    { name: "PIX_0284.JPG", size: "11.2 MB", status: "Готово", section: "Церемонія" },
                    { name: "PIX_0391.JPG", size: "9.7 MB", status: "Готово", section: "Прогулянка" },
                  ].map((f, i) => (
                    <div key={i} className="flex items-center justify-between p-3.5 bg-[#141014] rounded-xl border border-white/10 text-xs">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-[#1E181D] rounded-lg flex items-center justify-center text-[#D48B80]">
                          <FileImage className="w-4 h-4"/>
                        </div>
                        <div>
                          <div className="font-semibold text-white font-mono">{f.name}</div>
                          <div className="text-[#B8A8AF] text-[11px]">{f.size} • Секція: {f.section}</div>
                        </div>
                      </div>
                      <div className="text-emerald-400 font-semibold bg-emerald-500/10 px-2.5 py-1 rounded-md border border-emerald-500/20">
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
