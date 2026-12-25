import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Our Little Blog",
    short_name: "Our Blog",
    description: "A cozy corner for our days together.",
    start_url: "/",
    display: "standalone",
    background_color: "#fffefe",
    theme_color: "#fffefe",
    icons: [
      { src: "/app-icon/192", sizes: "192x192", type: "image/png" },
      { src: "/app-icon/512", sizes: "512x512", type: "image/png" },
      { src: "/app-icon/512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}