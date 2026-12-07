import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { createMemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import AppMontado, { criarApp } from "@/app/criarApp";
import type { Ies } from "@/lib/api/tipos";
import { VERSAO_DO_AVISO } from "@/lib/privacidade/aviso";
import { servidor } from "@/test/servidor";

const TEMPO_DO_TESTE_DE_FORMULARIO = 15_000;

const ESPERA_DO_ENVIO = 3000;
const CHAVE = "c7a1f0e2-9b44-4d1e-8f3a-55aa01bc9d10";
const UNB: Ies = { id: 7, nome: "Universidade de Brasília", regiaoAdministrativa: "Plano Piloto" };

function semSessao() {
  servidor.use(
    http.get("/api-seed/estudante", () => new HttpResponse(null, { status: 401 })),
    http.get("/api-seed/funcionario", () => new HttpResponse(null, { status: 401 })),
    http.get("/api-seed/IES", () => HttpResponse.json({ content: [UNB], last: true })),
  );
}

function cadastroResponde(chaveIes: string | null) {
  const corpos: unknown[] = [];
  servidor.use(
    http.post("/api-seed/auth/cadastro/funcionario", async ({ request }) => {
      corpos.push(await request.json());
      return HttpResponse.json(
        { id: 4, email: "rui@ies.br", username: "rui.lima", tipo: "FUNCIONARIO", chaveIes },
        { status: 201 },
      );
    }),
  );
  return corpos;
}

function abrir() {
  const app = criarApp({
    criarRoteador: (rotas) =>
      createMemoryRouter(rotas, { initialEntries: ["/cadastro?perfil=funcionario"] }),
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

async function preencherComuns(pessoa: UserEvent) {
  await escrever(pessoa, await screen.findByRole("textbox", { name: "Nome" }), " Rui Lima ");
  await escrever(pessoa, screen.getByRole("textbox", { name: "E-mail" }), "Rui@IES.br");
  await escrever(pessoa, screen.getByRole("textbox", { name: "Formação" }), " Psicologia ");
  await escrever(pessoa, screen.getByRole("textbox", { name: "Usuário" }), "rui.lima");
  await escrever(pessoa, screen.getByLabelText("Senha"), "senha1234");
  await escrever(pessoa, screen.getByLabelText("Confirme a senha"), "senha1234");
  await pessoa.click(screen.getByRole("checkbox", { name: /Li e concordo/ }));
}

async function escolherIesExistente(pessoa: UserEvent) {
  await pessoa.click(screen.getByRole("radio", { name: "Entrar numa IES que já está no Seed" }));
  await screen.findByRole("option", { name: "Universidade de Brasília — Plano Piloto" });
  await pessoa.selectOptions(
    screen.getByRole("combobox", { name: "IES" }),
    "Universidade de Brasília — Plano Piloto",
  );
  await escrever(pessoa, screen.getByLabelText("Chave de vínculo"), `  ${CHAVE} `);
}

async function criarIesNova(pessoa: UserEvent) {
  await preencherComuns(pessoa);
  await escrever(pessoa, screen.getByRole("textbox", { name: "Nome da IES" }), " IES Nova ");
  await pessoa.click(screen.getByRole("button", { name: "Criar conta" }));
  return screen.findByRole(
    "heading",
    { level: 1, name: "IES criada" },
    { timeout: ESPERA_DO_ENVIO },
  );
}

describe("cadastro de funcionário", { timeout: TEMPO_DO_TESTE_DE_FORMULARIO }, () => {
  it("tem formação e começa por cadastrar uma IES nova (RF-11, RF-12)", async () => {
    semSessao();
    abrir();
    expect(await screen.findByRole("textbox", { name: "Formação" })).toHaveAttribute(
      "maxlength",
      "200",
    );
    const grupo = screen.getByRole("group", { name: "Sua IES" });
    expect(within(grupo).getByRole("radio", { name: "Cadastrar uma IES nova" })).toBeChecked();
    expect(within(grupo).getByRole("textbox", { name: "Nome da IES" })).toBeInTheDocument();
    expect(
      within(grupo).getByRole("textbox", { name: "Região administrativa (opcional)" }),
    ).toHaveAttribute("maxlength", "100");
    expect(screen.queryByRole("combobox", { name: "IES" })).not.toBeInTheDocument();
  });

  it("IES nova sem nome mostra o erro e não envia (RF-12)", async () => {
    semSessao();
    const corpos = cadastroResponde(CHAVE);
    const pessoa = userEvent.setup();
    abrir();
    await preencherComuns(pessoa);
    await pessoa.click(screen.getByRole("button", { name: "Criar conta" }));

    const nomeDaIes = screen.getByRole("textbox", { name: "Nome da IES" });
    expect(nomeDaIes).toHaveFocus();
    expect(nomeDaIes).toHaveAccessibleDescription("Informe o nome da IES.");
    expect(corpos).toHaveLength(0);
  });

  it("IES nova sem região manda só o nome (RF-12)", async () => {
    semSessao();
    const corpos = cadastroResponde(CHAVE);
    const pessoa = userEvent.setup();
    abrir();
    await criarIesNova(pessoa);

    expect(corpos).toEqual([
      {
        nome: "Rui Lima",
        email: "rui@ies.br",
        username: "rui.lima",
        senha: "senha1234",
        versaoAvisoPrivacidade: VERSAO_DO_AVISO,
        formacao: "Psicologia",
        novaIes: { nome: "IES Nova" },
      },
    ]);
  });

  it("IES existente pede a IES e a chave, com o olho da chave (RF-13)", async () => {
    semSessao();
    const pessoa = userEvent.setup();
    abrir();
    await pessoa.click(
      await screen.findByRole("radio", { name: "Entrar numa IES que já está no Seed" }),
    );
    expect(screen.queryByRole("textbox", { name: "Nome da IES" })).not.toBeInTheDocument();
    expect(await screen.findByRole("combobox", { name: "IES" })).toBeInTheDocument();
    const chave = screen.getByLabelText("Chave de vínculo");
    expect(chave).toHaveAttribute("type", "password");
    expect(chave).toHaveAttribute("autocomplete", "off");
    expect(chave).toHaveAttribute("maxlength", "128");
    await pessoa.click(screen.getByRole("button", { name: "Mostrar chave" }));
    expect(chave).toHaveAttribute("type", "text");
  });

  it("IES existente sem chave mostra o erro na chave (RF-13)", async () => {
    semSessao();
    const corpos = cadastroResponde(null);
    const pessoa = userEvent.setup();
    abrir();
    await preencherComuns(pessoa);
    await pessoa.click(screen.getByRole("radio", { name: "Entrar numa IES que já está no Seed" }));
    await screen.findByRole("option", { name: "Universidade de Brasília — Plano Piloto" });
    await pessoa.selectOptions(screen.getByRole("combobox", { name: "IES" }), "7");
    await pessoa.click(screen.getByRole("button", { name: "Criar conta" }));

    const chave = screen.getByLabelText("Chave de vínculo");
    expect(chave).toHaveFocus();
    expect(chave).toHaveAccessibleDescription("Informe a chave de vínculo.");
    expect(corpos).toHaveLength(0);
  });

  it("IES existente manda o id e a chave aparada e vai direto ao login (RF-13, RF-15)", async () => {
    semSessao();
    const corpos = cadastroResponde(null);
    const pessoa = userEvent.setup();
    const app = abrir();
    await preencherComuns(pessoa);
    await escolherIesExistente(pessoa);
    await pessoa.click(screen.getByRole("button", { name: "Criar conta" }));

    expect(
      await screen.findByText(
        "Conta criada. Entre com a sua senha.",
        {},
        { timeout: ESPERA_DO_ENVIO },
      ),
    ).toBeInTheDocument();
    expect(app.endereco()).toBe("/entrar");
    expect(screen.getByLabelText("Usuário")).toHaveValue("rui.lima");
    expect(corpos).toEqual([
      {
        nome: "Rui Lima",
        email: "rui@ies.br",
        username: "rui.lima",
        senha: "senha1234",
        versaoAvisoPrivacidade: VERSAO_DO_AVISO,
        formacao: "Psicologia",
        iesId: 7,
        chaveIes: CHAVE,
      },
    ]);
  });

  it("quem cria a IES vê a chave com o aviso e copia (RF-14)", async () => {
    semSessao();
    cadastroResponde(CHAVE);
    const pessoa = userEvent.setup();
    abrir();
    const titulo = await criarIesNova(pessoa);
    const copiar = vi.spyOn(navigator.clipboard, "writeText");

    expect(titulo).toHaveFocus();
    expect(screen.getByText("Sua conta já foi criada.")).toBeInTheDocument();
    expect(screen.getByText(CHAVE)).toBeInTheDocument();
    expect(
      screen.getByText(
        "Esta chave dá acesso de funcionário à sua IES. Envie só para colegas da equipe e nunca para estudantes.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText("Senha")).not.toBeInTheDocument();

    await pessoa.click(screen.getByRole("button", { name: "Copiar chave" }));
    expect(copiar).toHaveBeenCalledWith(CHAVE);
    expect(screen.getByRole("status")).toHaveTextContent("Copiada!");
  });

  it("se a cópia falha, seleciona a chave e pede para copiar à mão (RF-14)", async () => {
    semSessao();
    cadastroResponde(CHAVE);
    const pessoa = userEvent.setup();
    abrir();
    await criarIesNova(pessoa);
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("negado"));

    await pessoa.click(screen.getByRole("button", { name: "Copiar chave" }));
    expect(screen.getByRole("status")).toHaveTextContent("Selecione e copie a chave.");
    expect(document.getSelection()?.toString()).toBe(CHAVE);
  });

  it("Ir para o login leva ao login com o usuário preenchido (RF-14)", async () => {
    semSessao();
    cadastroResponde(CHAVE);
    const pessoa = userEvent.setup();
    const app = abrir();
    await criarIesNova(pessoa);
    await pessoa.click(screen.getByRole("button", { name: "Ir para o login" }));

    await waitFor(() => expect(app.endereco()).toBe("/entrar"));
    expect(screen.getByLabelText("Usuário")).toHaveValue("rui.lima");
    expect(screen.getByText("Conta criada. Entre com a sua senha.")).toBeInTheDocument();
    expect(JSON.stringify(app.roteador.state.location.state)).not.toContain(CHAVE);
  });
});
