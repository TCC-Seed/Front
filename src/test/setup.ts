import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeAll } from "vitest";
import { servidor } from "./servidor";

class ObservadorDeVisibilidadeDeTeste {
  readonly root = null;
  readonly rootMargin = "";
  readonly thresholds = [];
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}

globalThis.IntersectionObserver ??=
  ObservadorDeVisibilidadeDeTeste as unknown as typeof IntersectionObserver;

beforeAll(() => servidor.listen({ onUnhandledFrame: "error" }));

afterEach(() => {
  cleanup();
  servidor.resetHandlers();
  localStorage.clear();
  document.cookie.split(";").forEach((cookie) => {
    const nome = cookie.split("=")[0]?.trim();
    if (nome) document.cookie = `${nome}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
  });
});

afterAll(() => servidor.close());
