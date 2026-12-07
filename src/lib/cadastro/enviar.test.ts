import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { servidor } from "@/test/servidor";
import type { DadosDoCadastro } from "./dados";
import { DADOS_INICIAIS } from "./estado";
import { enviarCadastro } from "./enviar";

const dados: DadosDoCadastro = { ...DADOS_INICIAIS, usuario: "rui", nomeDaIes: "IES Nova" };

describe("enviarCadastro", () => {
  it("estudante não recebe chave", async () => {
    servidor.use(
      http.post("/api-seed/auth/cadastro/estudante", () =>
        HttpResponse.json({ id: 1, email: "a@b.br", username: "ana", tipo: "ESTUDANTE" }),
      ),
    );
    expect(await enviarCadastro("estudante", dados)).toEqual({ usuario: "ana", chaveIes: null });
  });

  it("funcionário que criou a IES recebe a chave", async () => {
    servidor.use(
      http.post("/api-seed/auth/cadastro/funcionario", () =>
        HttpResponse.json({
          id: 2,
          email: "r@b.br",
          username: "rui",
          tipo: "FUNCIONARIO",
          chaveIes: "abc",
        }),
      ),
    );
    expect(await enviarCadastro("funcionario", dados)).toEqual({ usuario: "rui", chaveIes: "abc" });
  });
});
