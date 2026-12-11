import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";
import { VitePWA } from "vite-plugin-pwa";
import { criarProxyDaApi } from "./config/proxy-api.ts";
import { opcoesDoPwa } from "./config/pwa.ts";

const proxy = criarProxyDaApi(process.env.SEED_API_URL);

export default defineConfig({
  plugins: [react(), tailwindcss(), VitePWA(opcoesDoPwa)],
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "./src") },
  },
  server: {
    port: Number(process.env.PORT) || 5173,
    strictPort: true,
    allowedHosts: [".trycloudflare.com"],
    proxy,
  },
  preview: {
    port: 4173,
    allowedHosts: [".trycloudflare.com"],
    proxy,
  },
  test: {
    environment: "jsdom",
    environmentOptions: { jsdom: { url: "http://localhost:5173/" } },
    setupFiles: ["./src/test/setup.ts"],
    css: false,
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}", "config/**/*.{ts,tsx}"],
      exclude: ["**/*.test.{ts,tsx}", "**/*.d.ts", "src/main.tsx", "src/test/**"],
      reporter: ["text", "lcov", "json-summary"],
      thresholds: { lines: 80, branches: 80, functions: 80, statements: 80 },
    },
  },
});
