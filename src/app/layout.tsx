import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Plus_Jakarta_Sans, Playfair_Display } from "next/font/google";
import { ToastProvider } from "@/components/ui/Toast";

export const viewport: Viewport = {
  themeColor: "#4A1525",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://pixora.app"),
  title: {
    default: "Pixora — Преміальні клієнтські веб-галереї для фотографів",
    template: "%s | Pixora",
  },
  description:
    "Професійна хмарна SaaS-платформа для фотографів: презентація зйомок, автоматичний захист водяними знаками, швидкий відбір фотографій клієнтом у 1 клік зі смартфона та експорт списку в Lightroom.",
  keywords: [
    "галереї для фотографів",
    "клієнтські галереї",
    "відбір фотографій",
    "proofing фото",
    "захист фото водяним знаком",
    "експорт у lightroom",
    "хмарне сховище для фотографів",
    "pixora",
    "фотосесія презентація",
  ],
  authors: [{ name: "Pixora" }],
  creator: "Pixora",
  publisher: "Pixora",
  applicationName: "Pixora",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/icon.png", sizes: "64x64", type: "image/png" },
      { url: "/logo.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  manifest: "/site.webmanifest",
  openGraph: {
    type: "website",
    locale: "uk_UA",
    url: "https://pixora.app",
    siteName: "Pixora",
    title: "Pixora — Преміальні клієнтські веб-галереї для фотографів",
    description:
      "Перетворіть кожну зйомку на стильну клієнтську веб-галерею. Захист водяними знаками, відбір у 1 клік зі смартфона та миттєвий експорт у Lightroom.",
    images: [
      {
        url: "/logo.png",
        width: 1058,
        height: 1063,
        alt: "Pixora — Платформа для фотографів",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pixora — Преміальні клієнтські веб-галереї для фотографів",
    description:
      "Стильні галереї, зручний відбір знімків клієнтом та автоматичний експорт списку у Lightroom.",
    images: ["/logo.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "cyrillic-ext"],
  variable: "--font-sans",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin", "cyrillic"],
  variable: "--font-serif",
  display: "swap",
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Pixora",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    description:
      "Хмарна SaaS-платформа для комерційних та весільних фотографів для презентації, захисту та відбору знімків.",
  };

  return (
    <html lang="uk" className={`scroll-smooth ${jakarta.variable} ${playfair.variable}`} suppressHydrationWarning>
      <head>
        <link rel="icon" href="/icon.png" type="image/png" sizes="64x64" />
        <link rel="apple-touch-icon" href="/apple-icon.png" sizes="180x180" />
        <link rel="shortcut icon" href="/favicon.ico" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="font-sans antialiased selection:bg-[#4A1525]/15 selection:text-[#4A1525] min-h-screen text-foreground bg-background" suppressHydrationWarning>
        <ToastProvider>
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
