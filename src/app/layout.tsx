import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter/wght.css";
import "./globals.css";
import { ServiceWorker } from "@/components/service-worker";
import { StoreProvider } from "@/components/store-provider";

export const metadata: Metadata = {
  title: "SMART",
  description: "Service Ministry Assignment & Responsibility Tracker",
  appleWebApp: { capable: true, title: "SMART" },
  icons: { icon: "/icon-192.png", apple: "/apple-touch-icon.png" },
  robots: { index: false },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <StoreProvider>{children}</StoreProvider>
        <ServiceWorker />
      </body>
    </html>
  );
}
