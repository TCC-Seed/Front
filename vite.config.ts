import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";
import { criarProxyDaApi } from "./config/proxy-api.ts";

const proxy = criarProxyDaApi(process.env.SEED_API_URL);

export default defineConfig({
  plugins: [react(), tailwindcss()],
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
  },
});
