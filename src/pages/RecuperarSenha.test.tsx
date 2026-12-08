import { act, configure, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { delay, http, HttpResponse, type HttpResponseResolver } from "msw";
import { createMemoryRouter } from "react-router";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import AppMontado, { criarApp } from "@/app/criarApp";
import { CHAVE_DA_PISTA, gravarPista } from "@/lib/sessao/pista";
import { CHAVE_DA_SESSAO } from "@/lib/sessao/useSessao";
import { servidor } from "@/test/servidor";

const MENSAGEM_NEUTRA = "Se este e-mail estiver cadastrado, enviaremos um link de recuperação.";
const LINK_INVALIDO = "Este link é inválido ou expirou.";
const TEMPO_DE_UMA_TELA = 15_000;
const ESPERA_PADRAO = 1000;
const ESPERA_SOB_CARGA = 5000;

beforeAll(() => configure({ asyncUtilTimeout: ESPERA_SOB_CARGA }));
afterAll(() => configure({ asyncUtilTimeout: ESPERA_PADRAO }));
const INDISPONIVEL = "A recuperação de senha está indisponível agora. Tente mais tarde.";

function semSessao() {
  servidor.use(
    http.get("/api-seed/estudante", () => new HttpResponse(null, { status: 401 })),
    http.get("/api-seed/funcionario", () => new HttpResponse(null, { status: 401 })),
  );
}

function responder(caminho: string, resolver: HttpResponseResolver) {
  const corpos: unknown[] = [];
  servidor.use(
    http.post(`/api-seed${caminho}`, async (informacoes) => {
      corpos.push(await informacoes.request.clone().json());
      return resolver(informacoes);
    }),
  );
  return corpos;
}

function abrir(endereco: string) {
  const app = criarApp({
    criarRoteador: (rotas) => createMemoryRouter(rotas, { initialEntries: [endereco] }),
    atrasoEntreTentativas: 0,
  });
  render(<AppMontado {...app} />);
  const local = () => app.roteador.state.location;
  return {
    ...app,
    endereco: () => local().pathname + local().search,
    usuario: userEvent.setup({ delay: null }),
  };
}

function emailDeTamanho(tamanho: number) {
  const dominio = "@ies.br";
  return "a".repeat(tamanho - dominio.length) + dominio;
}

describe("Esqueci a senha (RF-1 a RF-5)", { timeout: TEMPO_DE_UMA_TELA }, () => {
  it("o login tem o link que abre a tela (RF-1)", async () => {
    semSessao();
    const app = abrir("/entrar");
    await app.usuario.click(await screen.findByRole("link", { name: "Esqueci a senha" }));
    expect(app.endereco()).toBe("/esqueci-a-senha");
    expect(await screen.findByRole("heading", { name: "Esqueci a senha" })).toBeInTheDocument();
  });

  it.each(["", "ana", "ana@x"])(
    "e-mail inválido (%j) não envia e marca o campo (RF-2)",
    async (email) => {
      semSessao();
      const corpos = responder("/auth/forgot-password", () => HttpResponse.json({}));
      const app = abrir("/esqueci-a-senha");
      const campo = await screen.findByLabelText("E-mail");
      if (email) await app.usuario.type(campo, email);
      await app.usuario.click(screen.getByRole("button", { name: "Enviar link" }));
      expect(screen.getByText("Informe um e-mail válido.")).toBeInTheDocument();
      expect(campo).toHaveFocus();
      expect(corpos).toEqual([]);
    },
  );

  it("255 caracteres não envia; 254 envia (RF-2)", async () => {
    semSessao();
    const corpos = responder("/auth/forgot-password", () =>
      HttpResponse.json({ message: MENSAGEM_NEUTRA }),
    );
    const app = abrir("/esqueci-a-senha");
    const campo = await screen.findByLabelText("E-mail");
    expect(campo).toHaveAttribute("maxLength", "254");
    await app.usuario.click(campo);
    await app.usuario.paste(emailDeTamanho(254));
    await app.usuario.click(screen.getByRole("button", { name: "Enviar link" }));
    expect(await screen.findByText(MENSAGEM_NEUTRA)).toBeInTheDocument();
    expect(corpos).toEqual([{ email: emailDeTamanho(254) }]);
  });

  it("enviado: a mensagem é neutra, com o spam, os 30 minutos e a volta ao login (RF-3)", async () => {
    semSessao();
    const corpos = responder("/auth/forgot-password", () =>
      HttpResponse.json({ message: "qualquer coisa" }),
    );
    const app = abrir("/esqueci-a-senha");
    await app.usuario.type(await screen.findByLabelText("E-mail"), "  ana@ies.br ");
    await app.usuario.click(screen.getByRole("button", { name: "Enviar link" }));

    expect(await screen.findByText(MENSAGEM_NEUTRA)).toBeInTheDocument();
    expect(screen.getByText(/spam/)).toHaveTextContent("30 minutos");
    expect(screen.queryByLabelText("E-mail")).not.toBeInTheDocument();
    expect(corpos).toEqual([{ email: "ana@ies.br" }]);
    await app.usuario.click(screen.getByRole("link", { name: "Voltar para entrar" }));
    expect(app.endereco()).toBe("/entrar");
  });

  it("enquanto envia, o botão espera e não envia de novo (RF-4)", async () => {
    semSessao();
    let liberar: (() => void) | undefined;
    const corpos = responder("/auth/forgot-password", async () => {
      await new Promise<void>((resolver) => {
        liberar = resolver;
      });
      return HttpResponse.json({});
    });
    const app = abrir("/esqueci-a-senha");
    await app.usuario.type(await screen.findByLabelText("E-mail"), "ana@ies.br");
    await app.usuario.click(screen.getByRole("button", { name: "Enviar link" }));
    const botao = await screen.findByRole("button", { name: "Enviando…" });
    expect(botao).toBeDisabled();
    await app.usuario.click(botao);
    expect(corpos).toHaveLength(1);
    await act(async () => liberar?.());
    expect(await screen.findByText(MENSAGEM_NEUTRA)).toBeInTheDocument();
  });

  it.each([
    [
      "recuperação desligada (503)",
      () => HttpResponse.json({ status: 503 }, { status: 503 }),
      INDISPONIVEL,
    ],
    [
      "erro do servidor",
      () => HttpResponse.json({ status: 500 }, { status: 500 }),
      "Não foi possível enviar agora. Tente de novo.",
    ],
    ["sem conexão", () => HttpResponse.error(), "Não foi possível enviar agora. Tente de novo."],
  ])("%s: avisa e mantém o e-mail (RF-5)", async (_caso, resposta, mensagem) => {
    semSessao();
    responder("/auth/forgot-password", resposta);
    const app = abrir("/esqueci-a-senha");
    await app.usuario.type(await screen.findByLabelText("E-mail"), "ana@ies.br");
    await app.usuario.click(screen.getByRole("button", { name: "Enviar link" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(mensagem);
    expect(screen.getByLabelText("E-mail")).toHaveValue("ana@ies.br");
  });
});

async function preencher(app: ReturnType<typeof abrir>, senha: string, confirmacao = senha) {
  const nova = await screen.findByLabelText("Nova senha");
  const confirme = screen.getByLabelText("Confirme a senha");
  if (senha) await app.usuario.type(nova, senha);
  if (confirmacao) await app.usuario.type(confirme, confirmacao);
  await app.usuario.click(screen.getByRole("button", { name: "Salvar senha" }));
  return { nova, confirme };
}

describe("Criar nova senha (RF-6 a RF-11)", { timeout: TEMPO_DE_UMA_TELA }, () => {
  it("abre com os dois campos e tira o token do endereço (RF-6)", async () => {
    semSessao();
    const app = abrir("/redefinir-senha?token=abc-_1");
    const nova = await screen.findByLabelText("Nova senha");
    expect(nova).toHaveAttribute("type", "password");
    expect(nova).toHaveAttribute("autocomplete", "new-password");
    expect(screen.getByLabelText("Confirme a senha")).toHaveAttribute("type", "password");
    expect(screen.getAllByRole("button", { name: /Mostrar/ })).toHaveLength(2);
    await waitFor(() => expect(app.endereco()).toBe("/redefinir-senha"));
  });

  it.each([
    ["7 caracteres", "x".repeat(7), "x".repeat(7), "Use no mínimo 8 caracteres."],
    ["confirmação diferente", "segredo12", "segredo13", "As senhas não conferem."],
  ])("%s não envia (RF-7)", async (_caso, senha, confirmacao, mensagem) => {
    semSessao();
    const corpos = responder("/auth/reset-password", () => HttpResponse.json({}));
    const app = abrir("/redefinir-senha?token=abc");
    await preencher(app, senha, confirmacao);
    expect(screen.getByText(mensagem)).toBeInTheDocument();
    expect(corpos).toEqual([]);
  });

  it("o campo não aceita mais de 72 caracteres (RF-7)", async () => {
    semSessao();
    abrir("/redefinir-senha?token=abc");
    expect(await screen.findByLabelText("Nova senha")).toHaveAttribute("maxLength", "72");
    expect(screen.getByLabelText("Confirme a senha")).toHaveAttribute("maxLength", "72");
  });

  it.each([8, 72])("com %i caracteres salva e vai ao login com o aviso (RF-8)", async (tamanho) => {
    semSessao();
    const corpos = responder("/auth/reset-password", () =>
      HttpResponse.json({ message: "Senha redefinida com sucesso." }),
    );
    const app = abrir("/redefinir-senha?token=abc-_1");
    const senha = "s".repeat(tamanho);
    await preencher(app, senha);

    expect(
      await screen.findByText("Senha redefinida. Entre com a nova senha."),
    ).toBeInTheDocument();
    expect(app.endereco()).toBe("/entrar");
    expect(corpos).toEqual([{ token: "abc-_1", newPassword: senha }]);
  });

  it("logado: a tela abre, e salvar limpa a sessão e a pista antes do login (RF-8, RF-12)", async () => {
    let sessaoValida = true;
    servidor.use(
      http.get("/api-seed/estudante", () =>
        sessaoValida
          ? HttpResponse.json({ id: 1, username: "ana", tipo: "ESTUDANTE" })
          : new HttpResponse(null, { status: 401 }),
      ),
      http.get("/api-seed/funcionario", () => new HttpResponse(null, { status: 401 })),
    );
    gravarPista({ tipo: "ESTUDANTE", username: "ana" });
    responder("/auth/reset-password", () => {
      sessaoValida = false;
      return HttpResponse.json({});
    });
    const app = abrir("/redefinir-senha?token=abc");
    app.clienteDeConsultas.setQueryData(CHAVE_DA_SESSAO, { tipo: "ESTUDANTE", username: "ana" });

    await preencher(app, "segredo12");

    expect(
      await screen.findByText("Senha redefinida. Entre com a nova senha."),
    ).toBeInTheDocument();
    expect(app.endereco()).toBe("/entrar");
    expect(localStorage.getItem(CHAVE_DA_PISTA)).toBeNull();
  });

  it("logado, a tela de pedir o link também abre (RF-12)", async () => {
    servidor.use(
      http.get("/api-seed/estudante", () =>
        HttpResponse.json({ id: 1, username: "ana", tipo: "ESTUDANTE" }),
      ),
    );
    const app = abrir("/esqueci-a-senha");
    expect(await screen.findByLabelText("E-mail")).toBeInTheDocument();
    expect(app.endereco()).toBe("/esqueci-a-senha");
  });

  it("link vencido (400): avisa e oferece pedir outro (RF-9)", async () => {
    semSessao();
    responder("/auth/reset-password", () =>
      HttpResponse.json({ status: 400, error: "Link inválido ou expirado." }, { status: 400 }),
    );
    const app = abrir("/redefinir-senha?token=velho");
    await preencher(app, "segredo12");

    expect(await screen.findByText(LINK_INVALIDO)).toBeInTheDocument();
    expect(screen.queryByLabelText("Nova senha")).not.toBeInTheDocument();
    await app.usuario.click(screen.getByRole("link", { name: "Pedir um novo link" }));
    expect(app.endereco()).toBe("/esqueci-a-senha");
    expect(await screen.findByLabelText("E-mail")).toHaveValue("");
  });

  it("sem token, já abre no aviso (RF-9)", async () => {
    semSessao();
    abrir("/redefinir-senha");
    expect(await screen.findByText(LINK_INVALIDO)).toBeInTheDocument();
    expect(screen.queryByLabelText("Nova senha")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Pedir um novo link" })).toBeInTheDocument();
  });

  it("enquanto salva, o botão espera e não envia de novo (RF-10)", async () => {
    semSessao();
    const corpos = responder("/auth/reset-password", async () => {
      await delay("infinite");
      return HttpResponse.json({});
    });
    const app = abrir("/redefinir-senha?token=abc");
    await preencher(app, "segredo12");
    const botao = await screen.findByRole("button", { name: "Salvando…" });
    expect(botao).toBeDisabled();
    await app.usuario.click(botao);
    expect(corpos).toHaveLength(1);
  });

  it.each([
    [
      "recuperação desligada (503)",
      () => HttpResponse.json({ status: 503 }, { status: 503 }),
      INDISPONIVEL,
    ],
    [
      "erro do servidor",
      () => HttpResponse.json({ status: 500 }, { status: 500 }),
      "Não foi possível salvar a senha agora. Tente de novo.",
    ],
    [
      "sem conexão",
      () => HttpResponse.error(),
      "Não foi possível salvar a senha agora. Tente de novo.",
    ],
  ])("%s: avisa e mantém os campos (RF-11)", async (_caso, resposta, mensagem) => {
    semSessao();
    responder("/auth/reset-password", resposta);
    const app = abrir("/redefinir-senha?token=abc");
    const { nova, confirme } = await preencher(app, "segredo12");
    expect(await screen.findByRole("alert")).toHaveTextContent(mensagem);
    expect(nova).toHaveValue("segredo12");
    expect(confirme).toHaveValue("segredo12");
  });
});
