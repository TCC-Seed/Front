import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import FadeIn from "./FadeIn";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("animação FadeIn", () => {
  it("começa oculta, revela ao entrar na tela e desconecta o observador ao desmontar", () => {
    let observar: IntersectionObserverCallback | undefined;
    const disconnect = vi.fn();
    const observer = vi.fn(function (this: object, callback: IntersectionObserverCallback) {
      observar = callback;
      return { observe: vi.fn(), disconnect, unobserve: vi.fn(), takeRecords: vi.fn() };
    });
    vi.stubGlobal("IntersectionObserver", observer);
    const { container, unmount } = render(<FadeIn>Conteúdo</FadeIn>);
    const elemento = container.firstElementChild;

    expect(elemento).toHaveStyle({ opacity: "0", transform: "translateY(28px)" });
    expect(observer).toHaveBeenCalledOnce();
    act(() =>
      observar?.(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      ),
    );
    expect(elemento).toHaveStyle({ opacity: "1", transform: "translateY(0)" });
    unmount();
    expect(disconnect).toHaveBeenCalledOnce();
  });

  it("mantém invisível quando o cruzamento não está visível e aplica propriedades fornecidas", () => {
    let observar: IntersectionObserverCallback | undefined;
    vi.stubGlobal(
      "IntersectionObserver",
      vi.fn(function (this: object, callback: IntersectionObserverCallback) {
        observar = callback;
        return { observe: vi.fn(), disconnect: vi.fn(), unobserve: vi.fn(), takeRecords: vi.fn() };
      }),
    );
    render(
      <FadeIn className="bloco" delay={125} style={{ opacity: 0.4 }}>
        <span>Conteúdo</span>
      </FadeIn>,
    );
    observar?.(
      [{ isIntersecting: false } as IntersectionObserverEntry],
      {} as IntersectionObserver,
    );

    expect(screen.getByText("Conteúdo").parentElement).toHaveClass("bloco");
    expect(screen.getByText("Conteúdo").parentElement).toHaveStyle({
      opacity: "0.4",
      transform: "translateY(28px)",
    });
  });
});
