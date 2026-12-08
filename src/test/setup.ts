import "@testing-library/jest-dom/vitest";
import { cleanup, configure } from "@testing-library/react";
import { afterAll, afterEach, beforeAll } from "vitest";
import { servidor } from "./servidor";

configure({ asyncUtilTimeout: 5000 });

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

Element.prototype.scrollIntoView ??= function rolarAteOElemento() {};

HTMLDialogElement.prototype.showModal ??= function abrirComoModal(this: HTMLDialogElement) {
  this.setAttribute("open", "");
};

HTMLDialogElement.prototype.close ??= function fechar(this: HTMLDialogElement) {
  if (!this.hasAttribute("open")) return;
  this.removeAttribute("open");
  this.dispatchEvent(new Event("close"));
};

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
