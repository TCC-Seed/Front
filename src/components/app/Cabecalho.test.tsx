import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { createMemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import AppMontado, { criarApp } from "@/app/criarApp";
import { iesDoPerfil, perfilDe, registroDoDiaVazio, servidor } from "@/test/servidor";

function nomeDaOpcao(item: HTMLElement) {
  const alvo = item.querySelector("a, button");
  if (alvo?.getAttribute("role") !== "switch") return alvo?.textContent;
  return document.getElementById(alvo.getAttribute("aria-labelledby") ?? "")?.textContent;
}

type Papel = "estudante" | "funcionario";

const INICIO: Readonly<Record<Papel, string>> = {
  estudante: "/app/estudante/registro",
  funcionario: "/app/conta",
};

function abrir(papel: Papel) {
  servidor.use(
    perfilDe(papel, "maria.silva"),
    iesDoPerfil,
    registroDoDiaVazio,
    http.get("/api-seed/*", () => new HttpResponse(null, { status: 401 })),
  );
  const app = criarApp({
    criarRoteador: (rotas) => createMemoryRouter(rotas, { initialEntries: [INICIO[papel]] }),
    atrasoEntreTentativas: 0,
  });
  render(<AppMontado {...app} />);
  return app;
}

async function cabecalho() {
  return within(await screen.findByRole("banner"));
}

describe("Seed no cabeçalho leva à tela inicial", () => {
  it.each<[Papel, string]>([
    ["estudante", "/app/estudante/registro"],
    ["funcionario", "/app/funcionario/painel"],
  ])("o %s volta para %s", async (papel, inicio) => {
    abrir(papel);
    const topo = await cabecalho();
    expect(topo.getByRole("link", { name: "Seed, tela inicial" })).toHaveAttribute("href", inicio);
  });

  it("tocar no Seed leva o estudante ao Registro", async () => {
    servidor.use(perfilDe("estudante", "maria.silva"), iesDoPerfil, registroDoDiaVazio);
    const app = criarApp({
      criarRoteador: (rotas) => createMemoryRouter(rotas, { initialEntries: ["/app/conta"] }),
      atrasoEntreTentativas: 0,
    });
    render(<AppMontado {...app} />);
    const usuario = userEvent.setup();
    const topo = await cabecalho();
    await usuario.click(topo.getByRole("link", { name: "Seed, tela inicial" }));
    expect(app.roteador.state.location.pathname).toBe("/app/estudante/registro");
  });
});

describe("cabeçalho sem engrenagem e sem lupa (RF-3, RF-6)", () => {
  it.each<Papel>(["estudante", "funcionario"])(
    "o %s não tem a engrenagem nem a lupa",
    async (papel) => {
      abrir(papel);
      const topo = await cabecalho();
      expect(topo.queryByRole("link", { name: "Minha conta" })).not.toBeInTheDocument();
      expect(topo.queryByRole("link", { name: "Perguntas frequentes" })).not.toBeInTheDocument();
    },
  );
});

describe("interrogação com a FAQ num painel (RF-3 a RF-5, RF-7)", () => {
  it("o estudante abre a FAQ no painel, sem sair da tela", async () => {
    const app = abrir("estudante");
    const usuario = userEvent.setup();
    const topo = await cabecalho();
    await usuario.click(topo.getByRole("button", { name: "Perguntas frequentes" }));
    const painel = screen.getByRole("dialog", { name: "Perguntas frequentes" });
    expect(within(painel).getByRole("searchbox", { name: "Buscar" })).toBeInTheDocument();
    expect(within(painel).getByText("O que é o Seed?")).toBeInTheDocument();
    expect(app.roteador.state.location.pathname).toBe("/app/estudante/registro");
  });

  it("a busca do painel filtra as perguntas", async () => {
    abrir("estudante");
    const usuario = userEvent.setup();
    await usuario.click((await cabecalho()).getByRole("button", { name: "Perguntas frequentes" }));
    const painel = screen.getByRole("dialog", { name: "Perguntas frequentes" });
    await usuario.type(within(painel).getByRole("searchbox", { name: "Buscar" }), "xyzw");
    expect(within(painel).getByText("Nenhuma pergunta com “xyzw”.")).toBeInTheDocument();
  });

  it("fecha pelo X", async () => {
    abrir("estudante");
    const usuario = userEvent.setup();
    await usuario.click((await cabecalho()).getByRole("button", { name: "Perguntas frequentes" }));
    const painel = screen.getByRole("dialog", { name: "Perguntas frequentes" });
    await usuario.click(within(painel).getByRole("button", { name: "Fechar" }));
    expect(screen.queryByRole("dialog", { name: "Perguntas frequentes" })).not.toBeInTheDocument();
  });

  it("fecha ao seguir um link de uma resposta", async () => {
    const app = abrir("estudante");
    const usuario = userEvent.setup();
    await usuario.click((await cabecalho()).getByRole("button", { name: "Perguntas frequentes" }));
    const painel = screen.getByRole("dialog", { name: "Perguntas frequentes" });
    await usuario.click(within(painel).getByText("Como acompanho a minha evolução?"));
    await usuario.click(within(painel).getAllByRole("link", { name: "Ir à Estatística" })[0]);
    expect(app.roteador.state.location.pathname).toBe("/app/estudante/estatistica");
    expect(screen.queryByRole("dialog", { name: "Perguntas frequentes" })).not.toBeInTheDocument();
  });

  it("o funcionário não tem os três traços", async () => {
    abrir("funcionario");
    const topo = await cabecalho();
    expect(topo.queryByRole("button", { name: "Perguntas frequentes" })).not.toBeInTheDocument();
  });
});

describe("bolinha com o menu da conta (RF-1, RF-2)", () => {
  it("mostra as iniciais e abre o cartão com o nome, o papel, a IES e as opções", async () => {
    abrir("estudante");
    const usuario = userEvent.setup();
    const topo = await cabecalho();
    const bolinha = topo.getByRole("button", { name: "Conta de maria.silva" });
    expect(bolinha).toHaveTextContent("MS");
    expect(bolinha).toHaveAttribute("aria-expanded", "false");

    await usuario.click(bolinha);
    expect(bolinha).toHaveAttribute("aria-expanded", "true");
    const cartao = topo.getByRole("region", { name: "Conta de maria.silva" });
    expect(await within(cartao).findByText("Ana Silva")).toBeInTheDocument();
    expect(await within(cartao).findByText(/Estudante · Faculdade do Cerrado/)).toBeInTheDocument();
    const opcoes = within(cartao).getByRole("list", { name: "Opções da conta" });
    expect(within(opcoes).getAllByRole("listitem").map(nomeDaOpcao)).toEqual([
      "Meus dados",
      "Trocar a senha",
      "Lembrete diário por e-mail",
      "Sair",
      "Excluir conta",
    ]);
    expect(within(opcoes).getByRole("link", { name: "Meus dados" })).toHaveAttribute(
      "href",
      "/app/conta/dados",
    );
  });

  it("o funcionário vê também a Chave da IES", async () => {
    abrir("funcionario");
    const usuario = userEvent.setup();
    const topo = await cabecalho();
    await usuario.click(topo.getByRole("button", { name: "Conta de maria.silva" }));
    const opcoes = topo.getByRole("list", { name: "Opções da conta" });
    expect(within(opcoes).getByRole("link", { name: "Chave da IES" })).toHaveAttribute(
      "href",
      "/app/conta/chave",
    );
  });

  it("fecha ao escolher uma opção, e a tela dela abre", async () => {
    const app = abrir("estudante");
    const usuario = userEvent.setup();
    const topo = await cabecalho();
    await usuario.click(topo.getByRole("button", { name: "Conta de maria.silva" }));
    await usuario.click(topo.getByRole("link", { name: "Trocar a senha" }));
    expect(app.roteador.state.location.pathname).toBe("/app/conta/senha");
    expect(topo.queryByRole("region", { name: "Conta de maria.silva" })).not.toBeInTheDocument();
  });

  it("fecha com Esc e devolve o foco à bolinha", async () => {
    abrir("estudante");
    const usuario = userEvent.setup();
    const topo = await cabecalho();
    const bolinha = topo.getByRole("button", { name: "Conta de maria.silva" });
    await usuario.click(bolinha);
    await usuario.keyboard("{Escape}");
    expect(topo.queryByRole("region", { name: "Conta de maria.silva" })).not.toBeInTheDocument();
    expect(bolinha).toHaveFocus();
  });

  it("fecha ao tocar fora e ao tocar de novo na bolinha", async () => {
    abrir("estudante");
    const usuario = userEvent.setup();
    const topo = await cabecalho();
    const bolinha = topo.getByRole("button", { name: "Conta de maria.silva" });
    await usuario.click(bolinha);
    await usuario.click(screen.getByRole("main"));
    expect(topo.queryByRole("region", { name: "Conta de maria.silva" })).not.toBeInTheDocument();
    await usuario.click(bolinha);
    await usuario.click(bolinha);
    expect(topo.queryByRole("region", { name: "Conta de maria.silva" })).not.toBeInTheDocument();
  });

  it("Sair pede a confirmação, e o Esc dela não fecha o cartão", async () => {
    abrir("estudante");
    const usuario = userEvent.setup();
    const topo = await cabecalho();
    await usuario.click(topo.getByRole("button", { name: "Conta de maria.silva" }));
    await usuario.click(topo.getByRole("button", { name: "Sair" }));
    expect(screen.getByRole("dialog", { name: "Sair da conta?" })).toBeInTheDocument();
    await usuario.keyboard("{Escape}");
    expect(topo.getByRole("region", { name: "Conta de maria.silva" })).toBeInTheDocument();
  });
});
