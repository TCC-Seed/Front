import { MutationObserver } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import { ErroApi, ErroDeRede } from "@/lib/api/erros";
import { CHAVE_ENTRAR, criarClienteDeConsultas, deveTentarDeNovo } from "./clienteDeConsultas";

describe("deveTentarDeNovo", () => {
  it.each([
    [0, new ErroDeRede(new TypeError("x")), true],
    [1, new ErroApi(503), true],
    [0, new ErroApi(500), true],
    [2, new ErroApi(503), false],
    [2, new ErroDeRede(new TypeError("x")), false],
    [0, new ErroApi(401), false],
    [0, new ErroApi(403), false],
    [0, new ErroApi(404), false],
    [0, new ErroApi(409), false],
    [0, new ErroApi(400), false],
    [0, new Error("outro"), false],
  ])("falhas %i, erro %o → %s", (falhas, erro, esperado) => {
    expect(deveTentarDeNovo(falhas, erro)).toBe(esperado);
  });
});

function montar() {
  const aoExpirarSessao = vi.fn<() => void>();
  const cliente = criarClienteDeConsultas({ aoExpirarSessao });
  return { aoExpirarSessao, cliente };
}

describe("sessão expirada no uso", () => {
  it("consulta com 401 avisa que a sessão expirou", async () => {
    const { aoExpirarSessao, cliente } = montar();
    await cliente
      .fetchQuery({ queryKey: ["eventos"], queryFn: () => Promise.reject(new ErroApi(401)) })
      .catch(() => undefined);
    expect(aoExpirarSessao).toHaveBeenCalledOnce();
  });

  it.each([403, 404, 409, 500])("consulta com %i não derruba a sessão", async (status) => {
    const { aoExpirarSessao, cliente } = montar();
    await cliente
      .fetchQuery({
        queryKey: ["eventos", status],
        queryFn: () => Promise.reject(new ErroApi(status)),
        retry: false,
      })
      .catch(() => undefined);
    expect(aoExpirarSessao).not.toHaveBeenCalled();
  });

  it("mutação com 401 avisa que a sessão expirou", async () => {
    const { aoExpirarSessao, cliente } = montar();
    const observador = new MutationObserver(cliente, {
      mutationFn: () => Promise.reject(new ErroApi(401)),
    });
    await observador.mutate().catch(() => undefined);
    expect(aoExpirarSessao).toHaveBeenCalledOnce();
  });

  it("401 do login não é sessão expirada: é senha errada", async () => {
    const { aoExpirarSessao, cliente } = montar();
    const observador = new MutationObserver(cliente, {
      mutationKey: CHAVE_ENTRAR,
      mutationFn: () => Promise.reject(new ErroApi(401)),
    });
    await observador.mutate().catch(() => undefined);
    expect(aoExpirarSessao).not.toHaveBeenCalled();
  });
});
