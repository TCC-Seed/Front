import { afterEach, describe, expect, it, vi } from "vitest";
import { limparCacheAntigo } from "./limparCacheAntigo";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("cache do service worker antigo", () => {
  it("apaga o seed-v1 deixado pelo sw.js feito à mão", async () => {
    const apagar = vi.fn<(nome: string) => Promise<boolean>>().mockResolvedValue(true);
    vi.stubGlobal("caches", { delete: apagar });
    await limparCacheAntigo();
    expect(apagar).toHaveBeenCalledExactlyOnceWith("seed-v1");
  });

  it("sem a Cache API no navegador, não faz nada e não quebra", async () => {
    vi.stubGlobal("caches", undefined);
    await expect(limparCacheAntigo()).resolves.toBeUndefined();
  });

  it("uma falha ao apagar não impede o app de abrir", async () => {
    const apagar = vi
      .fn<(nome: string) => Promise<boolean>>()
      .mockRejectedValue(new Error("bloqueado"));
    vi.stubGlobal("caches", { delete: apagar });
    await expect(limparCacheAntigo()).resolves.toBeUndefined();
  });
});
