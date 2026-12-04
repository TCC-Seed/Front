import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse, type HttpResponseResolver } from "msw";
import { createMemoryRouter } from "react-router";
import { onlineManager } from "@tanstack/react-query";
import { afterEach, describe, expect, it } from "vitest";
import AppMontado, { criarApp } from "@/app/criarApp";
import { CHAVE_DA_PISTA } from "@/lib/sessao/pista";
import { servidor } from "@/test/servidor";

const estudante = { id: 1, email: "ana@ies.br", username: "ana", tipo: "ESTUDANTE" };
const funcionario = { id: 2, email: "rui@ies.br", username: "rui", tipo: "FUNCIONARIO" };

afterEach(() => {
  onlineManager.setOnline(true);
});

function semSessao() {
  servidor.use(
    http.get("/api-seed/estudante", () => new HttpResponse(null, { status: 401 })),
    http.get("/api-seed/funcionario", () => new HttpResponse(null, { status: 401 })),
  );
}

function loginResponde(resolver: HttpResponseResolver) {
  const corpos: unknown[] = [];
  servidor.use(
    http.post("/api-seed/auth/login", async (informacoes) => {
      corpos.push(await informacoes.request.clone().json());
      return resolver(informacoes);
    }),
  );
  return corpos;
}

function abrir(endereco = "/entrar") {
  const app = criarApp({
    criarRoteador: (rotas) => createMemoryRouter(rotas, { initialEntries: [endereco] }),
    atrasoEntreTentativas: 0,
  });
  render(<AppMontado {...app} />);
  const local = () => app.roteador.state.location;
  return { ...app, endereco: () => local().pathname + local().search };
}

async function campos() {
  return {
    usuario: await screen.findByLabelText("Usuário"),
    senha: screen.getByLabelText("Senha"),
    entrar: screen.getByRole("button", { name: "Entrar" }),
  };
}

async function entrarCom(usuario: string, senha: string) {
  const pessoa = userEvent.setup();
  const tela = await campos();
  if (usuario) await pessoa.type(tela.usuario, usuario);
  if (senha) await pessoa.type(tela.senha, senha);
  await pessoa.click(tela.entrar);
  return tela;
}

describe("tela de login (RF-3)", () => {
  it("tem usuário e senha com rótulo, o botão Entrar e nenhum login social", async () => {
    semSessao();
    abrir();
    const { usuario, senha, entrar } = await campos();
    expect(usuario).toHaveAttribute("autocomplete", "username");
    expect(senha).toHaveAttribute("type", "password");
    expect(senha).toHaveAttribute("autocomplete", "current-password");
    expect(entrar).toHaveAttribute("type", "submit");
    expect(screen.getByText("Seed")).toBeInTheDocument();
    expect(screen.queryByText(/google|facebook/i)).not.toBeInTheDocument();
  });

  it("Voltar leva à landing", async () => {
    semSessao();
    const app = abrir();
    await userEvent.click(await screen.findByRole("link", { name: "Voltar" }));
    expect(app.endereco()).toBe("/");
  });
});

describe("campos obrigatórios (RF-4)", () => {
  it("vazios mostram a mensagem junto a cada campo e não chamam a API", async () => {
    semSessao();
    const corpos = loginResponde(() => HttpResponse.json(estudante));
    abrir();
    const { usuario, senha } = await entrarCom("", "");
    expect(usuario).toHaveAccessibleDescription("Informe o usuário.");
    expect(senha).toHaveAccessibleDescription("Informe a senha.");
    expect(usuario).toHaveAttribute("aria-invalid", "true");
    expect(usuario).toHaveFocus();
    expect(corpos).toHaveLength(0);
  });

  it.each([
    ["   ", "segredo", "Usuário"],
    ["ana", "   ", "Senha"],
  ])("só espaços contam como vazio (usuário %j, senha %j)", async (usuario, senha, campo) => {
    semSessao();
    const corpos = loginResponde(() => HttpResponse.json(estudante));
    abrir();
    await entrarCom(usuario, senha);
    expect(screen.getByLabelText(campo)).toHaveAttribute("aria-invalid", "true");
    expect(corpos).toHaveLength(0);
  });

  it("a mensagem some quando o campo é preenchido", async () => {
    semSessao();
    abrir();
    const { usuario } = await entrarCom("", "");
    await userEvent.type(usuario, "a");
    expect(usuario).not.toHaveAccessibleDescription();
    expect(usuario).not.toHaveAttribute("aria-invalid");
  });

  it("o usuário aceita 50 caracteres e não passa disso", async () => {
    semSessao();
    abrir();
    const { usuario } = await campos();
    await userEvent.type(usuario, "u".repeat(51));
    expect(usuario).toHaveValue("u".repeat(50));
  });

  it("manda o usuário sem espaços nas pontas e a senha como foi digitada", async () => {
    semSessao();
    const corpos = loginResponde(() => HttpResponse.json(estudante));
    abrir();
    await entrarCom("  ana ", " s e g ");
    await waitFor(() => expect(corpos).toEqual([{ username: "ana", senha: " s e g " }]));
  });
});

describe("envio (RF-5)", () => {
  it("dois cliques fazem uma chamada só e o botão fica em Entrando…", async () => {
    semSessao();
    const { promise: resposta, resolve: liberar } = Promise.withResolvers<void>();
    const corpos = loginResponde(async () => {
      await resposta;
      return HttpResponse.json(estudante);
    });
    abrir();
    const pessoa = userEvent.setup();
    const { usuario, senha, entrar } = await campos();
    await pessoa.type(usuario, "ana");
    await pessoa.type(senha, "segredo");
    await pessoa.dblClick(entrar);
    await pessoa.keyboard("{Enter}");

    const enviando = await screen.findByRole("button", { name: "Entrando…" });
    expect(enviando).toBeDisabled();
    expect(corpos).toHaveLength(1);
    liberar();
    await screen.findByRole("heading", { name: "Registro diário" });
    expect(corpos).toHaveLength(1);
  });

  it("dois envios no mesmo instante, antes de a tela redesenhar, fazem uma chamada só", async () => {
    semSessao();
    const corpos = loginResponde(() => HttpResponse.json(estudante));
    abrir();
    const pessoa = userEvent.setup();
    const { usuario, senha, entrar } = await campos();
    await pessoa.type(usuario, "ana");
    await pessoa.type(senha, "segredo");
    const formulario = entrar.closest("form");
    if (!formulario) throw new Error("o botão Entrar está fora de um formulário");
    act(() => {
      fireEvent.submit(formulario);
      fireEvent.submit(formulario);
    });
    await screen.findByRole("heading", { name: "Registro diário" });
    expect(corpos).toHaveLength(1);
  });
});

describe("erros (RF-6, RF-7)", () => {
  it.each([401, 400])(
    "%i mostra usuário ou senha incorretos, mantém o usuário e apaga a senha",
    async (status) => {
      semSessao();
      loginResponde(() => new HttpResponse(null, { status }));
      const app = abrir("/entrar?voltar=%2Fapp%2Festudante%2Ffeed");
      const { usuario, senha } = await entrarCom("ana", "errada");
      expect(await screen.findByRole("alert")).toHaveTextContent("Usuário ou senha incorretos.");
      expect(usuario).toHaveValue("ana");
      expect(senha).toHaveValue("");
      expect(app.endereco()).toBe("/entrar?voltar=%2Fapp%2Festudante%2Ffeed");
    },
  );

  it("sem conexão diz isso e mantém a senha para tentar de novo", async () => {
    semSessao();
    loginResponde(() => HttpResponse.error());
    abrir();
    const { senha } = await entrarCom("ana", "segredo");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Sem conexão com a internet. Tente de novo.",
    );
    expect(senha).toHaveValue("segredo");
    expect(screen.getByRole("button", { name: "Entrar" })).toBeEnabled();
  });

  it("com o aparelho sem rede, avisa na hora em vez de ficar esperando a conexão voltar", async () => {
    semSessao();
    const corpos = loginResponde(() => HttpResponse.error());
    abrir();
    await campos();
    onlineManager.setOnline(false);
    await entrarCom("ana", "segredo");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Sem conexão com a internet. Tente de novo.",
    );
    expect(screen.getByRole("button", { name: "Entrar" })).toBeEnabled();

    onlineManager.setOnline(true);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(corpos).toHaveLength(1);
  });

  it.each([500, 503])("%i diz que o Seed está fora do ar", async (status) => {
    semSessao();
    loginResponde(() => new HttpResponse(null, { status }));
    abrir();
    await entrarCom("ana", "segredo");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "O Seed está fora do ar agora. Tente em alguns minutos.",
    );
  });

  it("uma nova tentativa que dá certo tira a mensagem e entra", async () => {
    semSessao();
    let tentativas = 0;
    loginResponde(() => {
      tentativas += 1;
      return tentativas === 1 ? HttpResponse.error() : HttpResponse.json(estudante);
    });
    abrir();
    await entrarCom("ana", "segredo");
    await screen.findByRole("alert");
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
    expect(await screen.findByRole("heading", { name: "Registro diário" })).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});

describe("depois do login (RF-8)", () => {
  it("o estudante vai para o registro diário e a pista guarda só tipo e username", async () => {
    semSessao();
    const app = abrir();
    loginResponde(() => HttpResponse.json(estudante));
    await entrarCom("ana", "segredo");
    await waitFor(() => expect(app.endereco()).toBe("/app/estudante/registro"));
    expect(Object.keys(localStorage)).toEqual([CHAVE_DA_PISTA]);
    expect(JSON.parse(localStorage.getItem(CHAVE_DA_PISTA) ?? "")).toEqual({
      tipo: "ESTUDANTE",
      username: "ana",
    });
  });

  it("o funcionário vai para o painel", async () => {
    semSessao();
    loginResponde(() => HttpResponse.json(funcionario));
    const app = abrir();
    await entrarCom("rui", "segredo");
    await waitFor(() => expect(app.endereco()).toBe("/app/funcionario/painel"));
    expect(await screen.findByRole("heading", { name: "Painel" })).toBeInTheDocument();
  });

  it("volta para a tela guardada no voltar", async () => {
    semSessao();
    loginResponde(() => HttpResponse.json(estudante));
    const app = abrir("/entrar?voltar=%2Fapp%2Festudante%2Ffeed%3Fpagina%3D2");
    await entrarCom("ana", "segredo");
    await waitFor(() => expect(app.endereco()).toBe("/app/estudante/feed?pagina=2"));
  });

  it.each(["//mal.com", "https://mal.com", "/entrar"])(
    "ignora o voltar %s e vai para a tela inicial",
    async (voltar) => {
      semSessao();
      loginResponde(() => HttpResponse.json(estudante));
      const app = abrir(`/entrar?${new URLSearchParams({ voltar })}`);
      await entrarCom("ana", "segredo");
      await waitFor(() => expect(app.endereco()).toBe("/app/estudante/registro"));
    },
  );
});

describe("chegada ao login", () => {
  it("mostra o aviso de sessão expirada (RF-11)", async () => {
    semSessao();
    abrir("/entrar?motivo=expirada");
    await campos();
    expect(screen.getByRole("status")).toHaveTextContent("Sua sessão expirou. Entre de novo.");
  });

  it("sem o motivo, não mostra o aviso", async () => {
    semSessao();
    abrir();
    await campos();
    expect(screen.queryByText(/sessão expirou/)).not.toBeInTheDocument();
  });

  it("Criar conta leva ao cadastro (RF-9)", async () => {
    semSessao();
    const app = abrir();
    await userEvent.click(await screen.findByRole("link", { name: "Criar conta" }));
    expect(app.endereco()).toBe("/cadastro");
  });

  it("com sessão válida, sai do login para a tela inicial", async () => {
    servidor.use(http.get("/api-seed/estudante", () => HttpResponse.json(estudante)));
    const app = abrir();
    await waitFor(() => expect(app.endereco()).toBe("/app/estudante/registro"));
  });

  it("com sessão válida e voltar, vai para a tela guardada", async () => {
    servidor.use(http.get("/api-seed/estudante", () => HttpResponse.json(estudante)));
    const app = abrir("/entrar?voltar=%2Fapp%2Festudante%2Fcalendario");
    await waitFor(() => expect(app.endereco()).toBe("/app/estudante/calendario"));
  });

  it("se a verificação da sessão falhar, o formulário aparece mesmo assim", async () => {
    servidor.use(http.get("/api-seed/estudante", () => new HttpResponse(null, { status: 503 })));
    abrir();
    expect(await screen.findByLabelText("Usuário")).toBeInTheDocument();
  });
});
