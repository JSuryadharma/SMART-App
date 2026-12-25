import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SMART",
    short_name: "SMART",
    description: "Service Ministry Assignment & Responsibility Tracker",
    start_url: "/",
    display: "standalone",
    background_color: "#f4f5f7",
    theme_color: "#ffffff",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
