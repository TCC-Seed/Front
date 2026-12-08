import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { servidor } from "@/test/servidor";
import { ErroApi } from "./erros";
import { pedirLinkDeRecuperacao, redefinirSenha } from "./senha";

function gravarCorpo(caminho: string, resposta: () => Response) {
  const corpos: unknown[] = [];
  servidor.use(
    http.post(`/api-seed${caminho}`, async ({ request }) => {
      corpos.push(await request.json());
      return resposta();
    }),
  );
  return corpos;
}

describe("pedirLinkDeRecuperacao", () => {
  it("manda o e-mail aparado", async () => {
    const corpos = gravarCorpo("/auth/forgot-password", () => HttpResponse.json({ message: "ok" }));
    await pedirLinkDeRecuperacao("  ana@ies.br ");
    expect(corpos).toEqual([{ email: "ana@ies.br" }]);
  });

  it("o 503 chega como ErroApi", async () => {
    gravarCorpo("/auth/forgot-password", () =>
      HttpResponse.json(
        { status: 503, error: "Recuperação de senha indisponível." },
        { status: 503 },
      ),
    );
    await expect(pedirLinkDeRecuperacao("ana@ies.br")).rejects.toMatchObject({ status: 503 });
  });
});

describe("redefinirSenha", () => {
  it("manda o token e a senha nova, sem aparar a senha", async () => {
    const corpos = gravarCorpo("/auth/reset-password", () =>
      HttpResponse.json({ message: "Senha redefinida com sucesso." }),
    );
    await redefinirSenha("abc-_1", " segredo12 ");
    expect(corpos).toEqual([{ token: "abc-_1", newPassword: " segredo12 " }]);
  });

  it("o 400 do link inválido chega sem campos", async () => {
    gravarCorpo("/auth/reset-password", () =>
      HttpResponse.json({ status: 400, error: "Link inválido ou expirado." }, { status: 400 }),
    );
    const erro = await redefinirSenha("x", "segredo12").catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(ErroApi);
    expect(erro).toMatchObject({ status: 400, campos: {} });
  });
});
