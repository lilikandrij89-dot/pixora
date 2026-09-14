"use client";

import React, { useState } from "react";
import { Heart, Download, Maximize2, UploadCloud, Copy, LayoutDashboard, Image as ImageIcon, Users, FileImage } from "lucide-react";

const PHOTOS = [
  { id: 1, url: "https://images.unsplash.com/photo-1519741497674-611481863552?w=800&q=80", cat: "Ранок нареченої" },
  { id: 2, url: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800&q=80", cat: "Церемонія" },
  { id: 3, url: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=800&q=80", cat: "Прогулянка" },
  { id: 4, url: "https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=800&q=80", cat: "Вечірка" },
  { id: 5, url: "https://images.unsplash.com/photo-1606800052052-a08af7148866?w=800&q=80", cat: "Церемонія" },
  { id: 6, url: "https://images.unsplash.com/photo-1520854221256-17451cc331bf?w=800&q=80", cat: "Прогулянка" },
];

const TABS = ["Всі фото", "Ранок нареченої", "Церемонія", "Прогулянка", "Вечірка"];

export default function GalleryShowcase() {
  const [view, setView] = useState<"CLIENT" | "ADMIN">("CLIENT");
  const [activeTab, setActiveTab] = useState("Всі фото");
  const [favorites, setFavorites] = useState<number[]>([]);

  const toggleFavorite = (id: number) => {
    setFavorites(prev => prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]);
  };

  const filteredPhotos = activeTab === "Всі фото" ? PHOTOS : PHOTOS.filter(p => p.cat === activeTab);

  return (
    <div className="w-full max-w-5xl mx-auto mt-16 animate-in fade-in zoom-in duration-700 delay-200">
      
      {/* Toggle View */}
      <div className="flex justify-center mb-6 relative z-10">
        <div className="bg-stone-200/80 backdrop-blur-sm p-1.5 rounded-full flex gap-2 shadow-lg border border-stone-300">
          <button 
            onClick={() => setView("CLIENT")}
            className={`px-5 py-2 rounded-full font-bold text-sm transition-all flex items-center gap-2 ${view === "CLIENT" ? "bg-white text-stone-900 shadow" : "text-stone-500 hover:text-stone-700"}`}
          >
            <ImageIcon className="w-4 h-4" />
            Клієнтський вигляд
          </button>
          <button 
            onClick={() => setView("ADMIN")}
            className={`px-5 py-2 rounded-full font-bold text-sm transition-all flex items-center gap-2 ${view === "ADMIN" ? "bg-stone-900 text-white shadow" : "text-stone-500 hover:text-stone-700"}`}
          >
            <LayoutDashboard className="w-4 h-4" />
            Адмін-панель
          </button>
        </div>
      </div>

      {/* Browser Window Mockup */}
      <div className="bg-white rounded-t-2xl md:rounded-t-3xl shadow-2xl overflow-hidden border border-stone-200">
        {/* Browser Topbar */}
        <div className="bg-stone-100 px-4 py-3 flex items-center gap-2 border-b border-stone-200">
          <div className="w-3 h-3 rounded-full bg-red-400"></div>
          <div className="w-3 h-3 rounded-full bg-amber-400"></div>
          <div className="w-3 h-3 rounded-full bg-green-400"></div>
          <div className="mx-auto bg-white px-4 py-1.5 rounded-md text-xs text-stone-500 shadow-sm flex items-center gap-2 font-mono">
            pixora.app/g/love-story-karpaty
          </div>
        </div>

        {/* Content Area */}
        <div className="bg-stone-50 min-h-[600px] relative">
          
          {view === "CLIENT" && (
            <div className="p-4 sm:p-8 animate-in fade-in">
              {/* Client Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                <div>
                  <h2 className="text-2xl font-black text-stone-900 mb-1">Олександр & Вікторія — Love Story у Карпатах</h2>
                  <p className="text-stone-500 text-sm font-medium">Чернівці • 120 фотографій</p>
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <button className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-stone-100 hover:bg-stone-200 text-stone-800 px-4 py-2.5 rounded-xl font-bold transition-colors">
                    <Download className="w-4 h-4" />
                    <span className="hidden sm:inline">Завантажити все</span> (ZIP)
                  </button>
                  <div className="flex items-center justify-center gap-2 bg-red-50 text-red-600 px-4 py-2.5 rounded-xl font-bold border border-red-100">
                    <Heart className="w-4 h-4 fill-red-500 text-red-500" />
                    <span>Обрані ({favorites.length})</span>
                  </div>
                </div>
              </div>

              {/* Category Tabs */}
              <div className="flex overflow-x-auto gap-2 pb-4 mb-4 scrollbar-hide">
                {TABS.map(tab => (
                  <button 
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-bold transition-colors ${activeTab === tab ? "bg-[#4A1525] text-white" : "bg-white text-stone-600 border border-stone-200 hover:bg-stone-100"}`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Photo Grid */}
              <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
                {filteredPhotos.map((photo) => (
                  <div key={photo.id} className="relative group overflow-hidden rounded-xl bg-stone-200 aspect-[3/4] break-inside-avoid shadow-sm hover:shadow-md transition-shadow">
                    <img src={photo.url} alt="Photo" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
                    
                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-900/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-4">
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={(e) => { e.stopPropagation(); toggleFavorite(photo.id); }}
                          className={`p-2.5 rounded-full backdrop-blur-md transition-all transform hover:scale-110 ${favorites.includes(photo.id) ? "bg-red-500 text-white shadow-lg shadow-red-500/30" : "bg-white/20 hover:bg-white/40 text-white"}`}
                        >
                          <Heart className={`w-5 h-5 ${favorites.includes(photo.id) ? "fill-white" : ""}`} />
                        </button>
                        <button className="p-2.5 rounded-full backdrop-blur-md bg-white/20 hover:bg-white/40 text-white transition-all transform hover:scale-110">
                          <Maximize2 className="w-5 h-5" />
                        </button>
                      </div>
                      
                      {/* Fake Watermark Demo */}
                      <div className="text-white/30 font-bold tracking-widest text-lg rotate-[-15deg] select-none pointer-events-none self-center absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                        @pixora_demo
                      </div>
                      
                      <div className="text-white/80 text-xs font-mono">
                        IMG_{8400 + photo.id}.JPG
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {view === "ADMIN" && (
            <div className="flex flex-col md:flex-row h-full min-h-[600px] animate-in fade-in">
              {/* Sidebar Dashboard */}
              <div className="w-full md:w-64 bg-stone-100 border-r border-stone-200 p-6 flex flex-col gap-6">
                <div>
                  <h3 className="text-sm font-bold text-stone-500 uppercase tracking-wider mb-3">Статистика</h3>
                  <div className="space-y-3">
                    <div className="bg-white p-3 rounded-lg border border-stone-200 flex items-center justify-between shadow-sm">
                      <div className="flex items-center gap-2 text-stone-600"><Users className="w-4 h-4"/> Перегляди</div>
                      <span className="font-bold text-stone-900">342</span>
                    </div>
                    <div className="bg-white p-3 rounded-lg border border-stone-200 flex items-center justify-between shadow-sm">
                      <div className="flex items-center gap-2 text-stone-600"><Heart className="w-4 h-4 text-red-400"/> Відібрано</div>
                      <span className="font-bold text-stone-900">{favorites.length} / 120</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-stone-500 uppercase tracking-wider mb-3">Експорт відбору</h3>
                  <button className="w-full bg-[#4A1525] hover:bg-[#380F1B] text-white py-2.5 rounded-lg font-bold flex items-center justify-center gap-2 transition-colors shadow-sm">
                    <Copy className="w-4 h-4" /> Копіювати для Lr
                  </button>
                </div>
              </div>

              {/* Main Admin Area */}
              <div className="flex-1 p-6 md:p-8 bg-white">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-stone-900">Завантаження фотографій</h2>
                  <div className="text-sm text-stone-500 font-medium">120 завантажено</div>
                </div>

                <div className="border-2 border-dashed border-stone-300 rounded-2xl p-12 flex flex-col items-center justify-center text-center bg-stone-50 hover:bg-stone-100 transition-colors cursor-pointer mb-8">
                  <UploadCloud className="w-12 h-12 text-stone-400 mb-4" />
                  <h3 className="text-lg font-bold text-stone-800 mb-1">Перетягніть файли сюди</h3>
                  <p className="text-stone-500 text-sm">або клікніть для вибору (JPEG, PNG, WebP)</p>
                </div>

                <div className="space-y-3">
                  {[1,2,3].map((i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-stone-50 rounded-lg border border-stone-200">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-stone-200 rounded object-cover flex items-center justify-center text-stone-400"><FileImage className="w-5 h-5"/></div>
                        <div>
                          <div className="text-sm font-bold text-stone-800">IMG_840{i}.JPG</div>
                          <div className="text-xs text-stone-500">4.2 MB</div>
                        </div>
                      </div>
                      <div className="text-xs font-bold text-green-600 bg-green-100 px-2 py-1 rounded">Завантажено</div>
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
