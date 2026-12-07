import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SECOES } from "./secoes";
import type { NotasCompletas } from "./tipos";
import { chaveDosPendentes, gravarPendente } from "./pendentes";
import { usePendentes } from "./usePendentes";

const notas = Object.fromEntries(SECOES.map(({ campo }) => [campo, 3])) as NotasCompletas;

describe("usePendentes", () => {
  it("atualiza quando um pendente é gravado", () => {
    const { result } = renderHook(() => usePendentes("ana"));
    expect(result.current).toEqual([]);

    act(() => {
      gravarPendente("ana", { data: "2026-12-07", notas, anotacao: "" });
    });

    expect(result.current.map(({ data }) => data)).toEqual(["2026-12-07"]);
  });

  it("devolve a mesma lista enquanto nada muda", () => {
    gravarPendente("ana", { data: "2026-12-07", notas, anotacao: "" });
    const { result, rerender } = renderHook(() => usePendentes("ana"));
    const primeira = result.current;
    rerender();
    expect(result.current).toBe(primeira);
  });

  it("reflete a mudança feita em outra aba", () => {
    const { result } = renderHook(() => usePendentes("ana"));

    act(() => {
      localStorage.setItem(
        chaveDosPendentes("ana"),
        JSON.stringify({ "2026-12-06": { notas, anotacao: "" } }),
      );
      window.dispatchEvent(new StorageEvent("storage", { key: chaveDosPendentes("ana") }));
    });

    expect(result.current.map(({ data }) => data)).toEqual(["2026-12-06"]);
  });

  it("não mostra os pendentes de outra conta", () => {
    gravarPendente("bia", { data: "2026-12-07", notas, anotacao: "" });
    const { result } = renderHook(() => usePendentes("ana"));
    expect(result.current).toEqual([]);
  });
});
