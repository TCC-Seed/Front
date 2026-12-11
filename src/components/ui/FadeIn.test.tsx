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
    const disconnect = vi.fn<() => void>();
    const observer = vi.fn<(...args: [IntersectionObserverCallback]) => IntersectionObserver>(
      function (callback) {
        observar = callback;
        return {
          root: null,
          rootMargin: "0px",
          thresholds: [],
          observe: vi.fn<(target: Element) => void>(),
          disconnect,
          unobserve: vi.fn<(target: Element) => void>(),
          takeRecords: vi.fn<() => IntersectionObserverEntry[]>(),
        };
      },
    );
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
      vi.fn<(...args: [IntersectionObserverCallback]) => IntersectionObserver>(function (callback) {
        observar = callback;
        return {
          root: null,
          rootMargin: "0px",
          thresholds: [],
          observe: vi.fn<(target: Element) => void>(),
          disconnect: vi.fn<() => void>(),
          unobserve: vi.fn<(target: Element) => void>(),
          takeRecords: vi.fn<() => IntersectionObserverEntry[]>(),
        };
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
