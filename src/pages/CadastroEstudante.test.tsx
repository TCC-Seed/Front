import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { createMemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import AppMontado, { criarApp } from "@/app/criarApp";
import type { Ies } from "@/lib/api/tipos";
import { VERSAO_DO_AVISO } from "@/lib/privacidade/aviso";
import { hojeEmBrasilia, nascimentoMaisRecente } from "@/lib/cadastro/validacao";
import { servidor } from "@/test/servidor";

const TEMPO_DO_TESTE_DE_FORMULARIO = 15_000;

const ESPERA_DO_ENVIO = 3000;

const UNB: Ies = { id: 7, nome: "Universidade de Brasília", regiaoAdministrativa: "Plano Piloto" };
const IESB: Ies = { id: 3, nome: "IESB", regiaoAdministrativa: null };

const NOVE_IES: Ies[] = [
  UNB,
  IESB,
  ...["UniCEUB", "UCB", "UDF", "UniDF", "Uniplan", "IFB", "UPIS"].map((nome, indice) => ({
    id: 20 + indice,
    nome,
    regiaoAdministrativa: null,
  })),
];

function semSessao() {
  servidor.use(
    http.get("/api-seed/estudante", () => new HttpResponse(null, { status: 401 })),
    http.get("/api-seed/funcionario", () => new HttpResponse(null, { status: 401 })),
  );
}

function iesResponde(lista: Ies[]) {
  servidor.use(http.get("/api-seed/IES", () => HttpResponse.json({ content: lista, last: true })));
}

function cadastroResponde(status = 201) {
  const corpos: unknown[] = [];
  servidor.use(
    http.post("/api-seed/auth/cadastro/estudante", async ({ request }) => {
      corpos.push(await request.json());
      return HttpResponse.json(
        { id: 9, email: "ana@ies.br", username: "ana.souza", tipo: "ESTUDANTE" },
        { status },
      );
    }),
  );
  return corpos;
}

function abrir() {
  const app = criarApp({
    criarRoteador: (rotas) =>
      createMemoryRouter(rotas, { initialEntries: ["/cadastro?perfil=estudante"] }),
    atrasoEntreTentativas: 0,
  });
  render(<AppMontado {...app} />);
  const local = () => app.roteador.state.location;
  return { ...app, endereco: () => local().pathname + local().search };
}

async function escrever(pessoa: UserEvent, campo: HTMLElement, texto: string) {
  await pessoa.click(campo);
  await pessoa.paste(texto);
}

async function preencher(pessoa: UserEvent, nascimento = "2000-01-31") {
  await escrever(pessoa, await screen.findByRole("textbox", { name: "Nome" }), "  Ana Souza ");
  await escrever(pessoa, screen.getByRole("textbox", { name: "E-mail" }), "Ana@IES.br");
  await escrever(pessoa, screen.getByRole("textbox", { name: "Matrícula" }), " 200012345 ");
  fireEvent.change(screen.getByLabelText("Data de nascimento"), {
    target: { value: nascimento },
  });
  const ies = screen.getByRole("combobox", { name: "IES" });
  await waitFor(() => expect(ies).toBeEnabled());
  await pessoa.selectOptions(ies, "Universidade de Brasília — Plano Piloto");
  await escrever(pessoa, screen.getByRole("textbox", { name: "Usuário" }), " ana.souza ");
  await escrever(pessoa, screen.getByLabelText("Senha"), " senha123");
  await escrever(pessoa, screen.getByLabelText("Confirme a senha"), " senha123");
  await pessoa.click(screen.getByRole("checkbox", { name: /Li e concordo/ }));
}

describe("cadastro de estudante", { timeout: TEMPO_DO_TESTE_DE_FORMULARIO }, () => {
  it("tem matrícula, nascimento até 18 anos atrás e o Brasil como país inicial (RF-8)", async () => {
    semSessao();
    iesResponde([UNB]);
    abrir();
    expect(await screen.findByRole("textbox", { name: "Matrícula" })).toHaveAttribute(
      "maxlength",
      "30",
    );
    const nascimento = screen.getByLabelText("Data de nascimento");
    expect(nascimento).toHaveAttribute("type", "date");
    expect(nascimento).toHaveAttribute("autocomplete", "bday");
    expect(nascimento).toHaveAttribute("max", nascimentoMaisRecente(hojeEmBrasilia()));
    expect(screen.getByRole("combobox", { name: "País de origem" })).toHaveDisplayValue("Brasil");
    expect(screen.getByRole("group", { name: "Sua IES" })).toBeInTheDocument();
  });

  it("com 17 anos mostra o erro e não envia nada (RF-8)", async () => {
    semSessao();
    iesResponde([UNB]);
    const corpos = cadastroResponde();
    const pessoa = userEvent.setup();
    abrir();
    await preencher(pessoa, nascimentoDe17Anos());
    await pessoa.click(screen.getByRole("button", { name: "Criar conta" }));

    const nascimento = screen.getByLabelText("Data de nascimento");
    expect(nascimento).toHaveFocus();
    expect(nascimento).toHaveAccessibleDescription(
      "É preciso ter 18 anos ou mais para usar o Seed.",
    );
    expect(corpos).toHaveLength(0);
  });

  it("enquanto a lista chega, a IES fica desabilitada (RF-9)", async () => {
    semSessao();
    const { promise: chegada, resolve: liberar } = Promise.withResolvers<void>();
    servidor.use(
      http.get("/api-seed/IES", async () => {
        await chegada;
        return HttpResponse.json({ content: [UNB], last: true });
      }),
    );
    abrir();
    const ies = await screen.findByRole("combobox", { name: "IES" });
    expect(ies).toBeDisabled();
    expect(ies).toHaveDisplayValue("Carregando IES…");
    liberar();
    await waitFor(() => expect(ies).toBeEnabled());
  });

  it("sem IES no Seed avisa e não deixa enviar (RF-9)", async () => {
    semSessao();
    iesResponde([]);
    abrir();
    expect(
      await screen.findByText(
        "Nenhuma IES no Seed ainda. Peça à equipe da sua instituição para cadastrá-la.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Criar conta" })).toBeDisabled();
  });

  it("mostra nome e região em ordem alfabética (RF-9)", async () => {
    semSessao();
    iesResponde([UNB, IESB]);
    abrir();
    const ies = await screen.findByRole("combobox", { name: "IES" });
    await waitFor(() => expect(ies).toBeEnabled());
    expect(
      within(ies)
        .getAllByRole("option")
        .map((opcao) => opcao.textContent),
    ).toEqual(["Escolha a IES", "IESB", "Universidade de Brasília — Plano Piloto"]);
    expect(screen.queryByRole("searchbox", { name: "Buscar IES" })).not.toBeInTheDocument();
  });

  it("com mais de 8 IES, a busca filtra sem acento e sem caixa (RF-9)", async () => {
    semSessao();
    iesResponde(NOVE_IES);
    const pessoa = userEvent.setup();
    abrir();
    await pessoa.type(await screen.findByRole("searchbox", { name: "Buscar IES" }), "BRASILIA");

    const ies = screen.getByRole("combobox", { name: "IES" });
    expect(
      within(ies)
        .getAllByRole("option")
        .map((opcao) => opcao.textContent),
    ).toEqual(["Escolha a IES", "Universidade de Brasília — Plano Piloto"]);
  });

  it("a IES escolhida continua na lista mesmo fora da busca (RF-9)", async () => {
    semSessao();
    iesResponde(NOVE_IES);
    const pessoa = userEvent.setup();
    abrir();
    const busca = await screen.findByRole("searchbox", { name: "Buscar IES" });
    const ies = screen.getByRole("combobox", { name: "IES" });
    await pessoa.selectOptions(ies, "IESB");
    await pessoa.type(busca, "brasilia");
    expect(ies).toHaveDisplayValue("IESB");
  });

  it("se a lista falha, Tentar de novo carrega (RF-9)", async () => {
    semSessao();
    let chamadas = 0;
    servidor.use(
      http.get("/api-seed/IES", () => {
        chamadas++;
        return chamadas <= 3
          ? new HttpResponse(null, { status: 500 })
          : HttpResponse.json({ content: [UNB], last: true });
      }),
    );
    const pessoa = userEvent.setup();
    abrir();
    expect(await screen.findByText("Não foi possível carregar as IES.")).toBeInTheDocument();
    await pessoa.click(screen.getByRole("button", { name: "Tentar de novo" }));
    const ies = await screen.findByRole("combobox", { name: "IES" });
    await waitFor(() => expect(ies).toBeEnabled());
  });

  it("envia o corpo aparado, com e-mail minúsculo, IES em número e a versão do aviso", async () => {
    semSessao();
    iesResponde([UNB]);
    const corpos = cadastroResponde();
    const pessoa = userEvent.setup();
    abrir();
    await preencher(pessoa);
    await pessoa.click(screen.getByRole("button", { name: "Criar conta" }));

    await waitFor(() => expect(corpos).toHaveLength(1), { timeout: ESPERA_DO_ENVIO });
    expect(corpos[0]).toEqual({
      nome: "Ana Souza",
      email: "ana@ies.br",
      username: "ana.souza",
      senha: " senha123",
      versaoAvisoPrivacidade: VERSAO_DO_AVISO,
      matricula: "200012345",
      nascimento: "2000-01-31",
      paisOrigem: "Brasil",
      iesId: 7,
    });
  });

  it("conta criada leva ao login com o usuário preenchido (RF-10)", async () => {
    semSessao();
    iesResponde([UNB]);
    cadastroResponde();
    const pessoa = userEvent.setup();
    const app = abrir();
    await preencher(pessoa);
    await pessoa.click(screen.getByRole("button", { name: "Criar conta" }));

    expect(
      await screen.findByText(
        "Conta criada. Entre com a sua senha.",
        {},
        { timeout: ESPERA_DO_ENVIO },
      ),
    ).toBeInTheDocument();
    expect(app.endereco()).toBe("/entrar");
    expect(screen.getByLabelText("Usuário")).toHaveValue("ana.souza");
    await waitFor(() => expect(screen.getByLabelText("Senha")).toHaveFocus());
    expect(screen.getByLabelText("Senha")).toHaveValue("");
    expect(JSON.stringify(app.roteador.state.location.state)).not.toContain("senha123");
  });
});

function nascimentoDe17Anos() {
  const [ano, mes, dia] = hojeEmBrasilia().split("-").map(Number);
  const data = new Date(Date.UTC(ano - 17, mes - 1, dia));
  return data.toISOString().slice(0, 10);
}
