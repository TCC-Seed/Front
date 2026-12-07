import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { servidor } from "@/test/servidor";
import { cadastrarEstudante, cadastrarFuncionario, listarTodasAsIes } from "./cadastro";
import { ErroApi } from "./erros";
import type { EstudanteCadastroRequest, FuncionarioCadastroRequest, Ies } from "./tipos";

function ies(id: number, nome: string): Ies {
  return { id, nome, regiaoAdministrativa: null };
}

const estudante: EstudanteCadastroRequest = {
  nome: "Ana",
  email: "ana@ies.br",
  username: "ana",
  senha: "12345678",
  matricula: "1",
  nascimento: "2000-01-01",
  paisOrigem: "Brasil",
  iesId: 1,
  versaoAvisoPrivacidade: "2026-12-05",
};

const funcionario: FuncionarioCadastroRequest = {
  nome: "Rui",
  email: "rui@ies.br",
  username: "rui",
  senha: "12345678",
  formacao: "Psicologia",
  novaIes: { nome: "UnB" },
  versaoAvisoPrivacidade: "2026-12-05",
};

describe("listarTodasAsIes", () => {
  it("junta as páginas e ordena por nome", async () => {
    const primeira = Array.from({ length: 100 }, (_, i) =>
      ies(i + 1, `IES ${String(i).padStart(3, "0")}`),
    );
    const segunda = [ies(101, "Universidade de Brasília"), ies(102, "Ábaco"), ies(103, "Centro")];
    const paginasPedidas: string[] = [];
    servidor.use(
      http.get("/api-seed/IES", ({ request }) => {
        const url = new URL(request.url);
        paginasPedidas.push(`${url.searchParams.get("pagina")}/${url.searchParams.get("tamanho")}`);
        return url.searchParams.get("pagina") === "0"
          ? HttpResponse.json({ content: primeira, last: false })
          : HttpResponse.json({ content: segunda, last: true });
      }),
    );

    const todas = await listarTodasAsIes();

    expect(paginasPedidas).toEqual(["0/100", "1/100"]);
    expect(todas).toHaveLength(103);
    expect(todas.slice(0, 2).map((item) => item.nome)).toEqual(["Ábaco", "Centro"]);
    expect(todas.at(-1)?.nome).toBe("Universidade de Brasília");
  });

  it("para quando a página vem vazia, mesmo sem last", async () => {
    servidor.use(http.get("/api-seed/IES", () => HttpResponse.json({ content: [] })));
    await expect(listarTodasAsIes()).resolves.toEqual([]);
  });
});

describe("cadastrarEstudante", () => {
  it("envia o pedido e devolve o usuário criado", async () => {
    let corpo: unknown;
    servidor.use(
      http.post("/api-seed/auth/cadastro/estudante", async ({ request }) => {
        corpo = await request.json();
        return HttpResponse.json(
          { id: 1, email: "ana@ies.br", username: "ana", tipo: "ESTUDANTE" },
          { status: 201 },
        );
      }),
    );
    await expect(cadastrarEstudante(estudante)).resolves.toMatchObject({ username: "ana" });
    expect(corpo).toEqual(estudante);
  });

  it("409 com o campo vira ErroApi com o campo", async () => {
    servidor.use(
      http.post("/api-seed/auth/cadastro/estudante", () =>
        HttpResponse.json(
          { status: 409, errors: { email: "Este e-mail já está cadastrado." } },
          { status: 409 },
        ),
      ),
    );
    const erro = await cadastrarEstudante(estudante).catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(ErroApi);
    expect(erro).toMatchObject({
      status: 409,
      campos: { email: "Este e-mail já está cadastrado." },
    });
  });
});

describe("cadastrarFuncionario", () => {
  it("devolve a chave quando criou a IES", async () => {
    servidor.use(
      http.post("/api-seed/auth/cadastro/funcionario", () =>
        HttpResponse.json(
          { id: 2, email: "rui@ies.br", username: "rui", tipo: "FUNCIONARIO", chaveIes: "abc" },
          { status: 201 },
        ),
      ),
    );
    await expect(cadastrarFuncionario(funcionario)).resolves.toMatchObject({ chaveIes: "abc" });
  });
});
