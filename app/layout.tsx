import type { Metadata, Viewport } from "next";
import "./globals.css";
import { TopBar } from "@/components/layout/TopBar";
import { BottomNav } from "@/components/layout/BottomNav";
import { AppInitProvider } from "@/components/AppInitProvider";
import { ServiceWorkerRegistration } from "@/components/ServiceWorkerRegistration";

export const metadata: Metadata = {
  title: "PyPro: Interview Ready",
  description: "Gamified Python learning and interview preparation for backend developers",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "PyPro",
  },
  openGraph: {
    title: "PyPro: Interview Ready",
    description: "Gamified Python interview prep for beginners",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#d0bcff",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        {/* Google Fonts — preconnect for faster loading */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />

        {/* Hanken Grotesk + Inter + JetBrains Mono */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;700;800&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap"
        />

        {/* Material Symbols Outlined — icon font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
        />

        {/* PWA apple touch icon */}
        <link rel="apple-touch-icon" sizes="192x192" href="/icons/icon-192.png" />
      </head>
      <body className="bg-background text-on-background antialiased">
        <AppInitProvider>
          <ServiceWorkerRegistration />
          <TopBar />
          <main className="max-w-5xl mx-auto px-5 md:px-10 pt-4 pb-28">
            {children}
          </main>
          <BottomNav />
        </AppInitProvider>
      </body>
    </html>
  );
}
