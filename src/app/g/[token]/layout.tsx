import { Metadata, ResolvingMetadata } from "next";
import { prisma } from "@/lib/prisma";
import { getPublicUrl, getPresignedViewUrl } from "@/lib/s3";

type Props = {
  params: Promise<{ token: string }>;
};

export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata
): Promise<Metadata> {
  try {
    const { token } = await params;

    const isUuid = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(token);
    
    // Шукаємо галерею за ID або accessToken
    const gallery = await prisma.gallery.findFirst({
      where: isUuid ? { id: token } : { accessToken: token },
      select: {
        title: true,
        photos: {
          take: 1,
          orderBy: { sortOrder: "asc" },
          select: { previewKey: true },
        },
        _count: {
          select: { photos: true },
        },
      },
    });

    if (!gallery) {
      return {
        title: "Фотогалерея | Не знайдено",
        description: "Альбом не знайдено або доступ закрито",
      };
    }

    const photosCount = gallery._count.photos;
    const pageTitle = `${gallery.title} — Персональна фотогалерея`;
    const pageDescription = `Переглядайте та завантажуйте ${photosCount} фотографій у повній якості.`;

    // Обираємо обкладинку з першого фото
    let ogImage: string | null = null;
    if (gallery.photos.length > 0) {
      const previewKey = gallery.photos[0].previewKey;
      ogImage = getPublicUrl(previewKey) ?? (await getPresignedViewUrl(previewKey).catch(() => null));
    }

    const images = ogImage ? [
      {
        url: ogImage,
        width: 1200,
        height: 630,
        alt: gallery.title,
      },
    ] : [];

    return {
      title: pageTitle,
      description: pageDescription,
      openGraph: {
        title: pageTitle,
        description: pageDescription,
        type: "website",
        images,
      },
      twitter: {
        card: "summary_large_image",
        title: pageTitle,
        description: pageDescription,
        images: ogImage ? [ogImage] : [],
      },
    };
  } catch (error) {
    console.error("Помилка генерації метаданих:", error);
    return {
      title: "Фотогалерея",
      description: "Персональна фотогалерея",
    };
  }
}

export default function GalleryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
