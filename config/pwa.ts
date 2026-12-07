import type { VitePWAOptions } from "vite-plugin-pwa";

export const opcoesDoPwa: Partial<VitePWAOptions> = {
  registerType: "prompt",
  injectRegister: false,
  includeAssets: ["icons/icon.svg", "icons/apple-touch-icon.png"],
  manifest: {
    id: "/app",
    name: "Seed — Saúde Universitária",
    short_name: "Seed",
    description: "Monitoramento de humor, hábitos e bem-estar para estudantes universitários.",
    lang: "pt-BR",
    start_url: "/app",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    theme_color: "#75caa8",
    background_color: "#ffffff",
    categories: ["health", "education", "lifestyle"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Registro diário",
        short_name: "Registro",
        description: "Registre como foi o seu dia",
        url: "/app/estudante/registro",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
    ],
  },
  workbox: {
    globPatterns: ["**/*.{js,css,html,svg,png,woff2}"],
    navigateFallback: "/index.html",
    navigateFallbackDenylist: [/^\/api-seed\//],
    cleanupOutdatedCaches: true,
  },
};
