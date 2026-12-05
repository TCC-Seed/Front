import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { abasDoPapel } from "@/lib/navegacao/telas";
import { opcoesDoPwa } from "./pwa";

const manifesto = opcoesDoPwa.manifest || {};
const workbox = opcoesDoPwa.workbox ?? {};

const enderecosDoApp = new Set([
  ...abasDoPapel("ESTUDANTE").map((aba) => aba.endereco),
  ...abasDoPapel("FUNCIONARIO").map((aba) => aba.endereco),
  "/app/conta",
]);

function casa(padrao: unknown, caminho: string) {
  const url = new URL(caminho, "https://www.seeds.software");
  if (padrao instanceof RegExp) return padrao.test(url.pathname) || padrao.test(url.href);
  if (typeof padrao === "string")
    return url.href.includes(padrao) || url.pathname.startsWith(padrao);
  if (typeof padrao === "function") {
    return Boolean(
      padrao({ url, request: new Request(url), sameOrigin: true, event: new Event("fetch") }),
    );
  }
  return false;
}

describe("manifest do app instalável (RF-27)", () => {
  it("tem o nome, a cor e a abertura do Seed", () => {
    expect(manifesto).toMatchObject({
      name: "Seed — Saúde Universitária",
      short_name: "Seed",
      lang: "pt-BR",
      start_url: "/app",
      scope: "/",
      display: "standalone",
      theme_color: "#75caa8",
      background_color: "#ffffff",
    });
  });

  it("tem ícones de 192 e 512 px que existem na pasta pública", () => {
    const icones = manifesto.icons ?? [];
    expect(icones.map((icone) => icone.sizes).toSorted()).toEqual(["192x192", "512x512"]);
    for (const { src } of icones) {
      expect(existsSync(path.join(import.meta.dirname, "..", "public", src))).toBe(true);
    }
  });
});

describe("atalhos do app instalado (RF-29)", () => {
  it("levam só a telas que existem", () => {
    const atalhos = manifesto.shortcuts ?? [];
    expect(atalhos.length).toBeGreaterThan(0);
    for (const { url } of atalhos) {
      expect(enderecosDoApp).toContain(url);
    }
  });

  it("o atalho do registro diário substitui o antigo /app/mood", () => {
    const atalhos = manifesto.shortcuts ?? [];
    expect(atalhos.map(({ name, url }) => [name, url])).toEqual([
      ["Registro diário", "/app/estudante/registro"],
    ]);
  });
});

describe("index.html", () => {
  const html = readFileSync(path.join(import.meta.dirname, "..", "index.html"), "utf8");

  it("não aponta mais para o manifest feito à mão: o plugin injeta o gerado", () => {
    expect(html).not.toContain("/manifest.json");
  });

  it("não pede fontes ao Google nas telas do app", () => {
    expect(html).not.toContain("fonts.googleapis.com");
  });

  it("no iPhone, a barra de status não fica por cima do app", () => {
    expect(html).toContain('name="apple-mobile-web-app-status-bar-style" content="default"');
    expect(html).toContain('rel="apple-touch-icon"');
  });

  it("não sobra arquivo do service worker antigo na pasta pública", () => {
    for (const arquivo of ["sw.js", "manifest.json"]) {
      expect(existsSync(path.join(import.meta.dirname, "..", "public", arquivo))).toBe(false);
    }
  });
});

describe("service worker (RF-28, RF-30, CONF02)", () => {
  it("avisa da nova versão em vez de trocar sozinho", () => {
    expect(opcoesDoPwa.registerType).toBe("prompt");
  });

  it("guarda a casca do app, com as fontes, e limpa caches antigos", () => {
    expect(workbox.globPatterns).toEqual(["**/*.{js,css,html,svg,png,woff2}"]);
    expect(workbox.cleanupOutdatedCaches).toBe(true);
  });

  it("abre qualquer tela do app sem rede pela página principal", () => {
    expect(workbox.navigateFallback).toBe("/index.html");
  });

  it.each(["/api-seed/estudante", "/api-seed/auth/login", "/api-seed/IES"])(
    "nunca responde %s com a página do app",
    (caminho) => {
      expect((workbox.navigateFallbackDenylist ?? []).some((padrao) => padrao.test(caminho))).toBe(
        true,
      );
    },
  );

  it.each(["/api-seed/estudante", "/api-seed/formularios/1"])(
    "nenhuma resposta de %s vai para o cache",
    (caminho) => {
      const regras = workbox.runtimeCaching ?? [];
      expect(regras.filter((regra) => casa(regra.urlPattern, caminho))).toEqual([]);
    },
  );
});
