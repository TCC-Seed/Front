import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { createMemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import AppMontado, { criarApp } from "@/app/criarApp";
import { servidor } from "@/test/servidor";

const TEMPO_DO_TESTE_DE_FORMULARIO = 15_000;

function semSessao() {
  servidor.use(
    http.get("/api-seed/estudante", () => new HttpResponse(null, { status: 401 })),
    http.get("/api-seed/funcionario", () => new HttpResponse(null, { status: 401 })),
    http.get("/api-seed/IES", () =>
      HttpResponse.json({
        content: [{ id: 1, nome: "IESB", regiaoAdministrativa: null }],
        last: true,
      }),
    ),
  );
}

function abrir(endereco = "/cadastro") {
  const app = criarApp({
    criarRoteador: (rotas) => createMemoryRouter(rotas, { initialEntries: [endereco] }),
    atrasoEntreTentativas: 0,
  });
  render(<AppMontado {...app} />);
  const local = () => app.roteador.state.location;
  return { ...app, endereco: () => local().pathname + local().search };
}

async function escolha() {
  return {
    estudante: await screen.findByRole("link", { name: /Sou estudante/ }),
    funcionario: screen.getByRole("link", { name: /Trabalho na IES/ }),
  };
}

async function escrever(pessoa: UserEvent, campo: HTMLElement, texto: string) {
  await pessoa.click(campo);
  await pessoa.paste(texto);
}

describe("CadastroPage", { timeout: TEMPO_DO_TESTE_DE_FORMULARIO }, () => {
  it("o login leva à escolha do perfil (RF-1)", async () => {
    semSessao();
    abrir("/entrar");
    await userEvent.click(await screen.findByRole("link", { name: "Criar conta" }));
    expect(
      await screen.findByRole("heading", { level: 1, name: "Criar conta" }),
    ).toBeInTheDocument();
    await escolha();
  });

  it("perfil desconhecido mostra a escolha (RF-2)", async () => {
    semSessao();
    abrir("/cadastro?perfil=xyz");
    await escolha();
    expect(screen.queryByLabelText("Nome")).not.toBeInTheDocument();
  });

  it("trocar de perfil mantém o que foi digitado (RF-2)", async () => {
    semSessao();
    const pessoa = userEvent.setup();
    const app = abrir();
    await pessoa.click((await escolha()).estudante);
    expect(app.endereco()).toBe("/cadastro?perfil=estudante");
    await pessoa.type(screen.getByRole("textbox", { name: "Nome" }), "Ana Souza");
    await pessoa.type(screen.getByRole("textbox", { name: "E-mail" }), "ana@ies.br");

    await pessoa.click(screen.getByRole("link", { name: "Voltar" }));
    await pessoa.click((await escolha()).funcionario);

    expect(app.endereco()).toBe("/cadastro?perfil=funcionario");
    expect(screen.getByRole("textbox", { name: "Nome" })).toHaveValue("Ana Souza");
    expect(screen.getByRole("textbox", { name: "E-mail" })).toHaveValue("ana@ies.br");
  });

  it("com sessão, vai para a área da pessoa (RF-3)", async () => {
    servidor.use(http.get("/api-seed/estudante", () => HttpResponse.json({ username: "ana" })));
    const app = abrir();
    await waitFor(() => expect(app.endereco()).toBe("/app/estudante/registro"));
  });

  it("os campos comuns têm o preenchimento automático certo (RF-4, RF-5)", async () => {
    semSessao();
    abrir("/cadastro?perfil=estudante");
    expect(await screen.findByRole("textbox", { name: "Nome" })).toHaveAttribute(
      "autocomplete",
      "name",
    );
    expect(screen.getByRole("textbox", { name: "E-mail" })).toHaveAttribute("type", "email");
    const usuario = screen.getByRole("textbox", { name: "Usuário" });
    expect(usuario).toHaveAttribute("autocomplete", "username");
    expect(usuario).toHaveAttribute("autocapitalize", "none");
    expect(usuario).toHaveAttribute("maxlength", "50");
    expect(screen.getByLabelText("Senha")).toHaveAttribute("autocomplete", "new-password");
    expect(screen.getByLabelText("Confirme a senha")).toHaveAttribute(
      "autocomplete",
      "new-password",
    );
    expect(screen.getAllByRole("button", { name: "Mostrar senha" })).toHaveLength(2);
  });

  it("valida ao sair do campo (RF-4)", async () => {
    semSessao();
    const pessoa = userEvent.setup();
    abrir("/cadastro?perfil=estudante");
    const usuario = await screen.findByRole("textbox", { name: "Usuário" });
    await pessoa.type(usuario, "ana silva");
    expect(usuario).not.toHaveAttribute("aria-invalid");
    await pessoa.tab();
    expect(usuario).toHaveAccessibleDescription("O usuário não pode ter espaços.");
  });

  it("enviar sem nada foca o primeiro campo com erro", async () => {
    semSessao();
    const pessoa = userEvent.setup();
    abrir("/cadastro?perfil=estudante");
    await pessoa.click(await screen.findByRole("button", { name: "Criar conta" }));
    const nome = screen.getByRole("textbox", { name: "Nome" });
    expect(nome).toHaveFocus();
    expect(nome).toHaveAccessibleDescription("Informe o nome.");
  });

  it("sem o aceite, o erro fica na caixa e o foco vai para ela (RF-6)", async () => {
    semSessao();
    const pessoa = userEvent.setup();
    abrir("/cadastro?perfil=estudante");
    await escrever(pessoa, await screen.findByRole("textbox", { name: "Nome" }), "Ana");
    await escrever(pessoa, screen.getByRole("textbox", { name: "E-mail" }), "ana@ies.br");
    await escrever(pessoa, screen.getByRole("textbox", { name: "Matrícula" }), "200012345");
    fireEvent.change(screen.getByLabelText("Data de nascimento"), {
      target: { value: "2000-01-01" },
    });
    await screen.findByRole("option", { name: "IESB" });
    await pessoa.selectOptions(screen.getByRole("combobox", { name: "IES" }), "IESB");
    await escrever(pessoa, screen.getByRole("textbox", { name: "Usuário" }), "ana");
    await escrever(pessoa, screen.getByLabelText("Senha"), "12345678");
    await escrever(pessoa, screen.getByLabelText("Confirme a senha"), "12345678");
    await pessoa.click(screen.getByRole("button", { name: "Criar conta" }));

    const aceite = screen.getByRole("checkbox", {
      name: /Li e concordo com o aviso de privacidade/,
    });
    expect(aceite).toHaveFocus();
    expect(aceite).toHaveAccessibleDescription(
      "Para criar a conta, aceite o aviso de privacidade.",
    );

    await pessoa.click(aceite);
    expect(aceite).toBeChecked();
    expect(aceite).not.toHaveAttribute("aria-invalid");
  });

  it("o aviso abre e fecha sem perder os campos nem marcar a caixa (RF-7)", async () => {
    semSessao();
    const pessoa = userEvent.setup();
    abrir("/cadastro?perfil=funcionario");
    await pessoa.type(await screen.findByRole("textbox", { name: "Nome" }), "Rui");
    const link = screen.getByRole("button", { name: "aviso de privacidade" });
    await pessoa.click(link);

    expect(screen.getByRole("dialog", { name: "Aviso de privacidade" })).toBeInTheDocument();
    await pessoa.click(screen.getByRole("button", { name: "Fechar" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(link).toHaveFocus();
    expect(screen.getByRole("textbox", { name: "Nome" })).toHaveValue("Rui");
    expect(screen.getByRole("checkbox", { name: /Li e concordo/ })).not.toBeChecked();
  });
});
