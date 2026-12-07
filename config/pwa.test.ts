import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { inflateSync } from "node:zlib";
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

const PASTA_PUBLICA = path.join(import.meta.dirname, "..", "public");

function lerPng(src: string) {
  const bytes = readFileSync(path.join(PASTA_PUBLICA, src));
  const largura = bytes.readUInt32BE(16);
  const altura = bytes.readUInt32BE(20);
  const partes: Buffer[] = [];
  for (let posicao = 8; posicao < bytes.length;) {
    const tamanho = bytes.readUInt32BE(posicao);
    const tipo = bytes.toString("ascii", posicao + 4, posicao + 8);
    if (tipo === "IDAT") partes.push(bytes.subarray(posicao + 8, posicao + 8 + tamanho));
    posicao += 12 + tamanho;
  }
  return { largura, altura, valoresDistintos: new Set(inflateSync(Buffer.concat(partes))).size };
}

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

  it("tem ícones de 192 e 512 px e um recortável para o Android, que existem na pasta pública", () => {
    const icones = manifesto.icons ?? [];
    expect(icones.map(({ sizes, purpose }) => `${sizes} ${purpose}`).toSorted()).toEqual([
      "192x192 any",
      "512x512 any",
      "512x512 maskable",
    ]);
    for (const { src } of icones) {
      expect(existsSync(path.join(PASTA_PUBLICA, src))).toBe(true);
    }
  });

  it("cada ícone tem o tamanho que declara e o desenho da planta, não um quadrado liso", () => {
    for (const { src, sizes } of manifesto.icons ?? []) {
      const { largura, altura, valoresDistintos } = lerPng(src);
      expect(`${largura}x${altura}`).toBe(sizes);
      expect(valoresDistintos).toBeGreaterThan(50);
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

  it("no iPhone, o ícone da tela de início é o de 180 px com a planta", () => {
    expect(html).toContain('<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />');
    const { largura, altura, valoresDistintos } = lerPng("/icons/apple-touch-icon.png");
    expect([largura, altura]).toEqual([180, 180]);
    expect(valoresDistintos).toBeGreaterThan(50);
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
