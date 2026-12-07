import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { createMemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppMontado, { criarApp } from "@/app/criarApp";
import type { Ies } from "@/lib/api/tipos";
import type { Perfil } from "@/lib/cadastro/dados";
import { MENSAGEM_ERRO_INESPERADO } from "@/lib/cadastro/erros";
import { servidor } from "@/test/servidor";

const TEMPO_DO_TESTE_DE_FORMULARIO = 15_000;
const ESPERA_DO_ENVIO = 3000;
const SENHA = "senha-secreta-123";
const UNB: Ies = { id: 7, nome: "Universidade de Brasília", regiaoAdministrativa: "Plano Piloto" };
const OPCAO_UNB = "Universidade de Brasília — Plano Piloto";

function semSessao() {
  let buscasDaListaDeIes = 0;
  servidor.use(
    http.get("/api-seed/estudante", () => new HttpResponse(null, { status: 401 })),
    http.get("/api-seed/funcionario", () => new HttpResponse(null, { status: 401 })),
    http.get("/api-seed/IES", ({ request }) => {
      if (new URL(request.url).searchParams.get("tamanho") === "1") return;
      buscasDaListaDeIes++;
      return HttpResponse.json({ content: [UNB], last: true });
    }),
  );
  return { buscasDaListaDeIes: () => buscasDaListaDeIes };
}

function cadastroResponde(perfil: Perfil, resposta: () => Response | Promise<Response>) {
  const pedidos: Request[] = [];
  servidor.use(
    http.post(`/api-seed/auth/cadastro/${perfil}`, ({ request }) => {
      pedidos.push(request.clone());
      return resposta();
    }),
  );
  return pedidos;
}

function respostaDeErro(status: number, errors?: Record<string, string>) {
  return () => HttpResponse.json({ status, ...(errors ? { errors } : {}) }, { status });
}

function abrir(perfil: Perfil) {
  const app = criarApp({
    criarRoteador: (rotas) =>
      createMemoryRouter(rotas, { initialEntries: [`/cadastro?perfil=${perfil}`] }),
    atrasoEntreTentativas: 0,
  });
  render(<AppMontado {...app} />);
  return app;
}

async function escrever(pessoa: UserEvent, campo: HTMLElement, texto: string) {
  await pessoa.click(campo);
  await pessoa.paste(texto);
}

async function substituir(pessoa: UserEvent, campo: HTMLElement, texto: string) {
  await pessoa.clear(campo);
  await escrever(pessoa, campo, texto);
}

async function preencherEstudante(pessoa: UserEvent) {
  await escrever(pessoa, await screen.findByRole("textbox", { name: "Nome" }), "Ana Souza");
  await escrever(pessoa, screen.getByRole("textbox", { name: "E-mail" }), "ana@ies.br");
  await escrever(pessoa, screen.getByRole("textbox", { name: "Matrícula" }), "200012345");
  fireEvent.change(screen.getByLabelText("Data de nascimento"), {
    target: { value: "2000-01-31" },
  });
  const ies = screen.getByRole("combobox", { name: "IES" });
  await waitFor(() => expect(ies).toBeEnabled());
  await pessoa.selectOptions(ies, OPCAO_UNB);
  await escrever(pessoa, screen.getByRole("textbox", { name: "Usuário" }), "ana.souza");
  await escrever(pessoa, screen.getByLabelText("Senha"), SENHA);
  await escrever(pessoa, screen.getByLabelText("Confirme a senha"), SENHA);
  await pessoa.click(screen.getByRole("checkbox", { name: /Li e concordo/ }));
}

async function preencherFuncionario(pessoa: UserEvent, modo: "nova" | "existente") {
  await escrever(pessoa, await screen.findByRole("textbox", { name: "Nome" }), "Rui Lima");
  await escrever(pessoa, screen.getByRole("textbox", { name: "E-mail" }), "rui@ies.br");
  await escrever(pessoa, screen.getByRole("textbox", { name: "Formação" }), "Psicologia");
  if (modo === "nova") {
    await escrever(pessoa, screen.getByRole("textbox", { name: "Nome da IES" }), "IES Nova");
  } else {
    await pessoa.click(screen.getByRole("radio", { name: "Entrar numa IES que já está no Seed" }));
    await screen.findByRole("option", { name: OPCAO_UNB });
    await pessoa.selectOptions(screen.getByRole("combobox", { name: "IES" }), OPCAO_UNB);
    await escrever(pessoa, screen.getByLabelText("Chave de vínculo"), "chave-errada");
  }
  await escrever(pessoa, screen.getByRole("textbox", { name: "Usuário" }), "rui.lima");
  await escrever(pessoa, screen.getByLabelText("Senha"), SENHA);
  await escrever(pessoa, screen.getByLabelText("Confirme a senha"), SENHA);
  await pessoa.click(screen.getByRole("checkbox", { name: /Li e concordo/ }));
}

function criarConta(pessoa: UserEvent) {
  return pessoa.click(screen.getByRole("button", { name: "Criar conta" }));
}

function esperarMensagem(texto: string) {
  return screen.findByText(texto, {}, { timeout: ESPERA_DO_ENVIO });
}

describe("erros e estados do cadastro", { timeout: TEMPO_DO_TESTE_DE_FORMULARIO }, () => {
  afterEach(() => {
    vi.restoreAllMocks();
    fireEvent(window, new Event("online"));
  });

  it("com e-mail e senha inválidos, o foco vai para o e-mail (RF-16)", async () => {
    semSessao();
    const pedidos = cadastroResponde("estudante", () => HttpResponse.json({}, { status: 201 }));
    const pessoa = userEvent.setup();
    abrir("estudante");
    await preencherEstudante(pessoa);
    await substituir(pessoa, screen.getByRole("textbox", { name: "E-mail" }), "ana@");
    await substituir(pessoa, screen.getByLabelText("Senha"), "123");
    await criarConta(pessoa);

    expect(screen.getByRole("textbox", { name: "E-mail" })).toHaveFocus();
    expect(pedidos).toHaveLength(0);
  });

  it("409 com usuário repetido mostra o erro no usuário e põe o foco nele (RF-17)", async () => {
    semSessao();
    cadastroResponde(
      "estudante",
      respostaDeErro(409, { username: "Este usuário já está em uso." }),
    );
    const pessoa = userEvent.setup();
    abrir("estudante");
    await preencherEstudante(pessoa);
    await criarConta(pessoa);

    const usuario = screen.getByRole("textbox", { name: "Usuário" });
    await waitFor(
      () => expect(usuario).toHaveAccessibleDescription("Este usuário já está em uso."),
      {
        timeout: ESPERA_DO_ENVIO,
      },
    );
    expect(usuario).toHaveFocus();
    expect(usuario).toHaveValue("ana.souza");
  });

  it("409 com matrícula repetida mostra o erro na matrícula (RF-17)", async () => {
    semSessao();
    cadastroResponde(
      "estudante",
      respostaDeErro(409, { matricula: "Esta matrícula já está cadastrada." }),
    );
    const pessoa = userEvent.setup();
    abrir("estudante");
    await preencherEstudante(pessoa);
    await criarConta(pessoa);

    await waitFor(
      () =>
        expect(screen.getByRole("textbox", { name: "Matrícula" })).toHaveAccessibleDescription(
          "Esta matrícula já está cadastrada.",
        ),
      { timeout: ESPERA_DO_ENVIO },
    );
  });

  it("409 sem o campo mostra o aviso geral acima do botão (RF-17)", async () => {
    semSessao();
    cadastroResponde("estudante", respostaDeErro(409));
    const pessoa = userEvent.setup();
    abrir("estudante");
    await preencherEstudante(pessoa);
    await criarConta(pessoa);

    expect(await esperarMensagem("Usuário, e-mail ou matrícula já cadastrados.")).toHaveAttribute(
      "role",
      "alert",
    );
  });

  it("400 em inglês aparece traduzido no campo (RF-18)", async () => {
    semSessao();
    cadastroResponde("estudante", respostaDeErro(400, { nome: "must not be blank" }));
    const pessoa = userEvent.setup();
    abrir("estudante");
    await preencherEstudante(pessoa);
    await criarConta(pessoa);

    await waitFor(
      () =>
        expect(screen.getByRole("textbox", { name: "Nome" })).toHaveAccessibleDescription(
          "Preencha este campo.",
        ),
      { timeout: ESPERA_DO_ENVIO },
    );
  });

  it("404 pede para escolher a IES de novo e recarrega a lista (RF-18)", async () => {
    const lista = semSessao();
    cadastroResponde("estudante", respostaDeErro(404));
    const pessoa = userEvent.setup();
    abrir("estudante");
    await preencherEstudante(pessoa);
    const buscasAntes = lista.buscasDaListaDeIes();
    await criarConta(pessoa);

    const ies = screen.getByRole("combobox", { name: "IES" });
    await waitFor(
      () =>
        expect(ies).toHaveAccessibleDescription(
          "Esta IES não está mais disponível. Escolha de novo.",
        ),
      { timeout: ESPERA_DO_ENVIO },
    );
    expect(ies).toHaveValue("");
    await waitFor(() => expect(lista.buscasDaListaDeIes()).toBeGreaterThan(buscasAntes));
    expect(screen.getByRole("textbox", { name: "Nome" })).toHaveValue("Ana Souza");
  });

  it("403 na IES existente limpa só a chave e mostra o erro nela (RF-18)", async () => {
    semSessao();
    cadastroResponde("funcionario", respostaDeErro(403));
    const pessoa = userEvent.setup();
    abrir("funcionario");
    await preencherFuncionario(pessoa, "existente");
    await criarConta(pessoa);

    const chave = screen.getByLabelText("Chave de vínculo");
    await waitFor(
      () => expect(chave).toHaveAccessibleDescription("Chave de vínculo incorreta para esta IES."),
      { timeout: ESPERA_DO_ENVIO },
    );
    expect(chave).toHaveValue("");
    expect(chave).toHaveFocus();
    expect(screen.getByRole("textbox", { name: "Nome" })).toHaveValue("Rui Lima");
    expect(screen.getByRole("combobox", { name: "IES" })).toHaveValue(String(UNB.id));
  });

  it("403 que não é da API (recusa de CORS) mostra o erro geral e mantém a chave (M1)", async () => {
    semSessao();
    cadastroResponde(
      "funcionario",
      () => new HttpResponse("Invalid CORS request", { status: 403 }),
    );
    const pessoa = userEvent.setup();
    abrir("funcionario");
    await preencherFuncionario(pessoa, "existente");
    await criarConta(pessoa);

    expect(
      await screen.findByText(MENSAGEM_ERRO_INESPERADO, {}, { timeout: ESPERA_DO_ENVIO }),
    ).toBeInTheDocument();
    const chave = screen.getByLabelText("Chave de vínculo");
    expect(chave).not.toHaveValue("");
    expect(chave).not.toHaveAccessibleDescription("Chave de vínculo incorreta para esta IES.");
  });

  it("enquanto envia, mostra Criando conta… e dois cliques mandam um POST só (RF-19)", async () => {
    semSessao();
    let responder: (() => void) | undefined;
    const pedidos = cadastroResponde(
      "estudante",
      () =>
        new Promise<Response>((resolver) => {
          responder = () => resolver(respostaDeErro(500)());
        }),
    );
    const pessoa = userEvent.setup();
    abrir("estudante");
    await preencherEstudante(pessoa);
    const botao = screen.getByRole("button", { name: "Criar conta" });
    await pessoa.dblClick(botao);

    expect(await screen.findByRole("button", { name: "Criando conta…" })).toBeDisabled();
    expect(botao.closest("form")).toHaveAttribute("aria-busy", "true");
    await waitFor(() => expect(pedidos).toHaveLength(1));
    responder?.();
    expect(await screen.findByRole("button", { name: "Criar conta" })).toBeEnabled();
    expect(pedidos).toHaveLength(1);
  });

  it("sem conexão, não envia e avisa, mantendo os campos (RF-20)", async () => {
    semSessao();
    const pedidos = cadastroResponde("estudante", () => HttpResponse.json({}, { status: 201 }));
    const pessoa = userEvent.setup();
    abrir("estudante");
    await preencherEstudante(pessoa);
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    fireEvent(window, new Event("offline"));
    await criarConta(pessoa);

    expect(await esperarMensagem("Sem conexão. Conecte-se para criar a conta.")).toHaveAttribute(
      "role",
      "alert",
    );
    expect(pedidos).toHaveLength(0);
    expect(screen.getByRole("textbox", { name: "Usuário" })).toHaveValue("ana.souza");
  });

  it("se a rede cai no envio, avisa que está sem conexão (RF-20)", async () => {
    semSessao();
    cadastroResponde("estudante", () => HttpResponse.error());
    const pessoa = userEvent.setup();
    abrir("estudante");
    await preencherEstudante(pessoa);
    await criarConta(pessoa);

    expect(
      await esperarMensagem("Sem conexão. Conecte-se para criar a conta."),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Senha")).toHaveValue(SENHA);
  });

  it("500 mostra o aviso geral, mantém os campos e não expõe a senha (RF-21)", async () => {
    semSessao();
    cadastroResponde("estudante", respostaDeErro(500));
    const registros = [
      vi.spyOn(console, "error"),
      vi.spyOn(console, "warn"),
      vi.spyOn(console, "log"),
    ];
    const pessoa = userEvent.setup();
    abrir("estudante");
    await preencherEstudante(pessoa);
    await criarConta(pessoa);

    const aviso = await esperarMensagem("Não foi possível criar a conta agora. Tente de novo.");
    expect(aviso).toHaveAttribute("role", "alert");
    expect(screen.getByRole("textbox", { name: "Nome" })).toHaveValue("Ana Souza");
    expect(document.body.textContent).not.toContain(SENHA);
    const escrito = registros.flatMap((registro) => registro.mock.calls.flat()).map(String);
    expect(escrito.some((linha) => linha.includes(SENHA))).toBe(false);
  });

  it("num navegador sem o cookie de CSRF, busca o token antes de criar a IES nova (D19)", async () => {
    semSessao();
    let buscasDoToken = 0;
    servidor.use(
      http.get("/api-seed/IES", ({ request }) => {
        if (new URL(request.url).searchParams.get("tamanho") !== "1") return;
        buscasDoToken++;
        document.cookie = "XSRF-TOKEN=token-novo; path=/";
        return HttpResponse.json({ content: [], last: true });
      }),
    );
    const pedidos = cadastroResponde("funcionario", () =>
      HttpResponse.json(
        { id: 4, email: "rui@ies.br", username: "rui.lima", tipo: "FUNCIONARIO", chaveIes: "c" },
        { status: 201 },
      ),
    );
    const pessoa = userEvent.setup();
    abrir("funcionario");
    await preencherFuncionario(pessoa, "nova");
    await criarConta(pessoa);

    await waitFor(() => expect(pedidos).toHaveLength(1), { timeout: ESPERA_DO_ENVIO });
    expect(buscasDoToken).toBe(1);
    expect(pedidos[0].headers.get("X-XSRF-TOKEN")).toBe("token-novo");
  });
});
