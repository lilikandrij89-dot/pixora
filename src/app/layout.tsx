import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Pixora",
    template: "%s | Pixora",
  },
  description: "Клиентские галереи для фотографов",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body
        style={{
          margin: 0,
          padding: 0,
          background: "#0a0a0a",
          color: "#fff",
        }}
      >
        {children}
      </body>
    </html>
  );
}
