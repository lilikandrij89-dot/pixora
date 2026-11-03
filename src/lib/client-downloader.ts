import { downloadZip } from "client-zip";

export interface DownloadItem {
  id?: string;
  name: string;
  url: string;
  size?: number;
}

/**
 * Завантажує файли безпосередньо з Cloudflare R2 у браузер користувача
 * та пакує в ZIP-архів на стороні клієнта.
 * Трафік і обчислення Vercel = 0 байт.
 */
export async function downloadZipInBrowser({
  items,
  zipFilename,
  onProgress,
}: {
  items: DownloadItem[];
  zipFilename: string;
  onProgress?: (current: number, total: number) => void;
}): Promise<void> {
  if (items.length === 0) return;

  // 1. Унікалізація імен файлів при збігу (наприклад, дублікати IMG_001.jpg)
  const usedNames = new Set<string>();
  const uniqueItems = items.map((item) => {
    let name = item.name || "photo.jpg";
    if (usedNames.has(name)) {
      const dotIdx = name.lastIndexOf(".");
      const base = dotIdx !== -1 ? name.slice(0, dotIdx) : name;
      const ext = dotIdx !== -1 ? name.slice(dotIdx) : "";
      let counter = 1;
      while (usedNames.has(`${base}-${counter}${ext}`)) {
        counter++;
      }
      name = `${base}-${counter}${ext}`;
    }
    usedNames.add(name);
    return { ...item, name };
  });

  const total = uniqueItems.length;
  let completed = 0;

  // 2. Асинхронний генератор для потокового завантаження:
  // Кожне фото скачується напряму з Cloudflare R2 і відразу пакується в ZIP.
  // Завдяки цьому в пам'яті браузера знаходиться тільки одне фото в кожен момент часу.
  async function* makeZipStream() {
    for (const item of uniqueItems) {
      const res = await fetch(item.url);
      if (!res.ok) {
        throw new Error(`Не вдалося завантажити ${item.name} (${res.status})`);
      }
      completed++;
      if (onProgress) onProgress(completed, total);
      yield { name: item.name, input: res };
    }
  }

  // 3. client-zip пакує потік безпосередньо в пам'яті браузера
  const zipResponse = downloadZip(makeZipStream());
  const blob = await zipResponse.blob();

  // 4. Ініціюємо скачування готового ZIP-файлу
  const blobUrl = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = blobUrl;
  a.download = zipFilename.endsWith(".zip") ? zipFilename : `${zipFilename}.zip`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);

  setTimeout(() => {
    URL.revokeObjectURL(blobUrl);
  }, 10000);
}
