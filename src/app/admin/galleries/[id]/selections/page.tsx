"use client";

import React, { useEffect, useState, use } from "react";
import { ArrowLeft, Copy, Download, MessageSquare, Image as ImageIcon, Loader2, Eye } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function SelectionsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ show: boolean; message: string }>({ show: false, message: "" });
  
  // Fullscreen view
  const [fullscreenPhoto, setFullscreenPhoto] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`/api/admin/galleries/${id}/selections`);
        if (res.ok) {
          setData(await res.json());
        } else {
          router.push(`/admin/galleries/${id}`);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, router]);

  const showToast = (message: string) => {
    setToast({ show: true, message });
    setTimeout(() => setToast({ show: false, message: "" }), 4000);
  };

  const handleCopyFilenames = (photos: any[]) => {
    const filenames = photos.map(p => p.originalName).join(", ");
    navigator.clipboard.writeText(filenames);
    showToast("Скопировано! Вставьте в текстовый фильтр Lightroom (Library Filter -> Text -> Filename -> Contains)");
  };

  const handleDownloadTxt = (photos: any[], clientName: string) => {
    const filenames = photos.map(p => p.originalName).join("\n");
    const blob = new Blob([filenames], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `selection_${clientName || "client"}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadCsv = (photos: any[], clientName: string, date: string) => {
    let csv = "Filename,ID,Selection Date\n";
    photos.forEach(p => {
      csv += `${p.originalName},${p.id},${date}\n`;
    });
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `selection_${clientName || "client"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center text-white/50">
        <Loader2 className="animate-spin mr-3" size={24} />
        Загрузка выборок...
      </div>
    );
  }

  if (!data || !data.selections) return null;

  const galleryTitle = data.galleryTitle || "Галерея";
  const selections = data.selections;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans p-6 md:p-10 pb-20">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-10">
          <Link href={`/admin/galleries/${id}`} className="inline-flex items-center text-sm text-white/50 hover:text-white transition-colors mb-6">
            <ArrowLeft size={16} className="mr-2" />
            Назад к галерее
          </Link>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold tracking-tight">{galleryTitle}</h1>
                <span className="bg-blue-600/20 text-blue-400 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
                  Выборка клиента
                </span>
              </div>
              <p className="text-white/50">
                Всего отборов: {selections.length}
              </p>
            </div>
          </div>
        </div>

        {selections.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center border border-white/10 rounded-2xl bg-white/5">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-6">
              <MessageSquare size={32} className="text-white/30" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Выборок пока нет</h2>
            <p className="text-white/50 max-w-sm">
              Клиент пока не отправил выборку. Как только отбор будет завершён, здесь появятся снимки и инструменты экспорта.
            </p>
          </div>
        ) : (
          <div className="space-y-12">
            {selections.map((selection: any, index: number) => {
              const dateStr = new Date(selection.createdAt).toLocaleDateString("ru-RU", {
                day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit"
              });
              const photos = selection.selectedPhotos || [];

              return (
                <div key={selection.id} className="bg-[#141414] border border-white/10 rounded-3xl overflow-hidden">
                  
                  {/* Selection Header */}
                  <div className="p-6 md:p-8 border-b border-white/10">
                    <div className="flex flex-col md:flex-row justify-between md:items-center gap-6 mb-6">
                      <div>
                        <h2 className="text-2xl font-semibold mb-1">
                          {selection.clientName} <span className="text-white/40 text-lg">({photos.length} фото)</span>
                        </h2>
                        <p className="text-white/50 text-sm">
                          {selection.clientEmail ? `${selection.clientEmail} • ` : ""}{dateStr}
                        </p>
                      </div>
                      
                      <div className="flex flex-wrap items-center gap-2">
                        <button onClick={() => handleDownloadTxt(photos, selection.clientName)} className="bg-white/10 hover:bg-white/20 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors flex items-center gap-2">
                          <Download size={16} /> Скачать .txt
                        </button>
                        <button onClick={() => handleDownloadCsv(photos, selection.clientName, dateStr)} className="bg-white/10 hover:bg-white/20 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors flex items-center gap-2">
                          <Download size={16} /> Скачать .csv
                        </button>
                      </div>
                    </div>

                    {selection.comment && (
                      <div className="bg-blue-900/20 border-l-4 border-blue-500 p-4 rounded-r-xl">
                        <p className="text-sm font-medium text-blue-400 mb-1">Комментарий клиента:</p>
                        <p className="text-white/90 italic">{selection.comment}</p>
                      </div>
                    )}

                    {/* Lightroom Export Block */}
                    <div className="mt-6 bg-black/50 border border-white/10 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-xs font-semibold text-white/50 uppercase tracking-wider">Строка для Lightroom (Library Filter)</p>
                        <button 
                          onClick={() => handleCopyFilenames(photos)}
                          className="text-blue-400 hover:text-blue-300 text-sm font-medium flex items-center gap-1.5 transition-colors"
                        >
                          <Copy size={14} /> Скопировать строку
                        </button>
                      </div>
                      <div className="bg-black border border-white/10 rounded-lg p-3 overflow-x-auto">
                        <code className="text-sm text-green-400 whitespace-nowrap">
                          {photos.map((p: any) => p.originalName).join(", ")}
                        </code>
                      </div>
                    </div>
                  </div>

                  {/* Photo Grid */}
                  <div className="p-6 md:p-8 bg-[#141414]">
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                      {photos.map((photo: any) => (
                        <div key={photo.id} className="group relative">
                          <div 
                            className="aspect-square bg-black rounded-xl overflow-hidden border border-white/10 cursor-pointer"
                            onClick={() => setFullscreenPhoto(photo.previewUrl || photo.thumbUrl)}
                          >
                            <img 
                              src={photo.thumbUrl || photo.previewUrl} 
                              alt={photo.originalName} 
                              className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500" 
                            />
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                              <Eye size={24} className="text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-md" />
                            </div>
                          </div>
                          <p className="text-xs text-center text-white/50 mt-2 truncate px-1" title={photo.originalName}>
                            {photo.originalName}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Fullscreen Photo Modal */}
      {fullscreenPhoto && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setFullscreenPhoto(null)}>
          <img src={fullscreenPhoto} alt="Fullscreen preview" className="max-w-full max-h-full object-contain" />
          <button className="absolute top-6 right-6 text-white/50 hover:text-white" onClick={() => setFullscreenPhoto(null)}>
            <ArrowLeft size={32} className="rotate-180" />
          </button>
        </div>
      )}

      {/* Toast */}
      <div className={`fixed bottom-6 right-6 z-50 bg-neutral-800 text-white px-4 py-3 rounded-xl shadow-2xl transition-all duration-300 transform max-w-sm border border-white/10 ${toast.show ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0 pointer-events-none"}`}>
        {toast.message}
      </div>
    </div>
  );
}
