import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { gravarPendente, lerPendentes } from "@/lib/registro/pendentes";
import { SECOES } from "@/lib/registro/secoes";
import type { Notas } from "@/lib/registro/tipos";
import { abrirNaConta, gravarEscritas } from "@/test/conta";
import { PERFIL_DO_ESTUDANTE, PERFIL_DO_FUNCIONARIO } from "@/test/servidor";

const DADOS = "/app/conta/dados";

function salvaComo(papel: "estudante" | "funcionario") {
  const perfil = papel === "estudante" ? PERFIL_DO_ESTUDANTE : PERFIL_DO_FUNCIONARIO;
  return gravarEscritas("patch", `/${papel}`, (corpo) =>
    HttpResponse.json({ ...perfil, ...corpo }),
  );
}

async function formulario() {
  return screen.findByRole("form", { name: "Meus dados" });
}

describe("Meus dados (RF-4, RF-5)", () => {
  it("o estudante vê os sete campos preenchidos e a IES só para leitura", async () => {
    abrirNaConta(DADOS, "estudante");
    const form = await formulario();
    expect(within(form).getByLabelText("Nome")).toHaveValue("Ana Silva");
    expect(within(form).getByLabelText("E-mail")).toHaveValue("ana@ies.br");
    expect(within(form).getByLabelText("Usuário")).toHaveValue("ana.silva");
    expect(within(form).getByLabelText("Matrícula")).toHaveValue("2026001");
    expect(within(form).getByLabelText("Data de nascimento")).toHaveValue("2000-05-10");
    expect(within(form).getByLabelText("Gênero")).toHaveDisplayValue("Não informado");
    expect(within(form).getByLabelText("País de origem")).toHaveValue("Brasil");
    expect(within(form).getAllByRole("textbox")).toHaveLength(4);
    expect(await screen.findByText("Faculdade do Cerrado")).toBeInTheDocument();
    expect(screen.queryByRole("textbox", { name: /IES/ })).not.toBeInTheDocument();
  });

  it("o funcionário vê nome, e-mail, usuário e formação", async () => {
    abrirNaConta(DADOS, "funcionario");
    const form = await formulario();
    expect(within(form).getByLabelText("Formação")).toHaveValue("Psicologia");
    expect(
      within(form)
        .getAllByRole("textbox")
        .map((campo) => campo.getAttribute("name")),
    ).toEqual(["nome", "email", "username", "formacao"]);
    expect(within(form).queryByLabelText("Matrícula")).not.toBeInTheDocument();
  });
});

describe("salvar (RF-6, RF-8)", () => {
  it("sem mudança, Salvar fica desabilitado", async () => {
    abrirNaConta(DADOS, "estudante");
    await formulario();
    expect(screen.getByRole("button", { name: "Salvar" })).toBeDisabled();
  });

  it("muda só o nome e envia só o nome; avisa Dados salvos. com o foco", async () => {
    const { corpos, manipulador } = salvaComo("estudante");
    abrirNaConta(DADOS, "estudante", manipulador);
    const usuario = userEvent.setup();
    const nome = within(await formulario()).getByLabelText("Nome");
    await usuario.clear(nome);
    await usuario.type(nome, "Ana Souza ");
    await usuario.click(screen.getByRole("button", { name: "Salvar" }));
    const aviso = await screen.findByText("Dados salvos.");
    expect(aviso.tagName).toBe("OUTPUT");
    expect(aviso).toHaveFocus();
    expect(corpos).toEqual([{ nome: "Ana Souza" }]);
    expect(screen.getByRole("button", { name: "Salvar" })).toBeDisabled();
  });

  it("usuário novo troca as iniciais do cabeçalho e leva o registro pendente junto", async () => {
    const notas = Object.fromEntries(SECOES.map(({ campo }) => [campo, 3])) as Notas;
    gravarPendente("ana.silva", { data: "2026-12-07", notas, anotacao: "" });
    const { corpos, manipulador } = salvaComo("estudante");
    abrirNaConta(DADOS, "estudante", manipulador);
    const usuario = userEvent.setup();
    const campo = within(await formulario()).getByLabelText("Usuário");
    await usuario.clear(campo);
    await usuario.type(campo, "ana2");
    await usuario.click(screen.getByRole("button", { name: "Salvar" }));
    expect(await screen.findByRole("button", { name: "Conta de ana2" })).toBeInTheDocument();
    expect(corpos).toEqual([{ username: "ana2" }]);
    expect(lerPendentes("ana2")).toHaveLength(1);
    expect(lerPendentes("ana.silva")).toHaveLength(0);
  });

  it("dois cliques em Salvar fazem uma chamada só", async () => {
    const { promise: liberar, resolve } = Promise.withResolvers<void>();
    const { corpos, manipulador } = gravarEscritas("patch", "/funcionario", async (corpo) => {
      await liberar;
      return HttpResponse.json({ ...PERFIL_DO_FUNCIONARIO, ...corpo });
    });
    abrirNaConta(DADOS, "funcionario", manipulador);
    const usuario = userEvent.setup();
    await usuario.type(within(await formulario()).getByLabelText("Formação"), " Clínica");
    const salvar = screen.getByRole("button", { name: "Salvar" });
    await usuario.click(salvar);
    await usuario.click(salvar);
    expect(screen.getByRole("button", { name: "Salvando…" })).toBeDisabled();
    resolve();
    expect(await screen.findByText("Dados salvos.")).toBeInTheDocument();
    expect(corpos).toHaveLength(1);
  });
});

describe("erros (RF-7)", () => {
  it("usuário vazio mostra o erro no campo e não chama a API", async () => {
    const { corpos, manipulador } = salvaComo("estudante");
    abrirNaConta(DADOS, "estudante", manipulador);
    const usuario = userEvent.setup();
    const campo = within(await formulario()).getByLabelText("Usuário");
    await usuario.clear(campo);
    await usuario.click(screen.getByRole("button", { name: "Salvar" }));
    expect(campo).toHaveAccessibleDescription("Informe o usuário.");
    expect(campo).toHaveFocus();
    expect(corpos).toHaveLength(0);
  });

  it("409 com o campo mostra a mensagem no e-mail", async () => {
    const { manipulador } = gravarEscritas("patch", "/estudante", () =>
      HttpResponse.json(
        { status: 409, errors: { email: "Este e-mail já está cadastrado." } },
        { status: 409 },
      ),
    );
    abrirNaConta(DADOS, "estudante", manipulador);
    const usuario = userEvent.setup();
    const email = within(await formulario()).getByLabelText("E-mail");
    await usuario.clear(email);
    await usuario.type(email, "outra@ies.br");
    await usuario.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() =>
      expect(email).toHaveAccessibleDescription("Este e-mail já está cadastrado."),
    );
  });

  it("409 sem campo mostra a mensagem geral no topo", async () => {
    const { manipulador } = gravarEscritas("patch", "/estudante", () =>
      HttpResponse.json({ status: 409 }, { status: 409 }),
    );
    abrirNaConta(DADOS, "estudante", manipulador);
    const usuario = userEvent.setup();
    await usuario.type(within(await formulario()).getByLabelText("Matrícula"), "9");
    await usuario.click(screen.getByRole("button", { name: "Salvar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "E-mail, usuário ou matrícula já usados por outra conta.",
    );
  });

  it("sem conexão, avisa e não salva", async () => {
    const { manipulador } = gravarEscritas("patch", "/estudante", () => HttpResponse.error());
    abrirNaConta(DADOS, "estudante", manipulador);
    const usuario = userEvent.setup();
    await usuario.type(within(await formulario()).getByLabelText("Nome"), "a");
    await usuario.click(screen.getByRole("button", { name: "Salvar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Sem conexão. Conecte-se para salvar.",
    );
    expect(screen.queryByText("Dados salvos.")).not.toBeInTheDocument();
  });

  it("gênero escolhido é enviado; Não informado some depois de escolher", async () => {
    const { corpos, manipulador } = salvaComo("estudante");
    abrirNaConta(DADOS, "estudante", manipulador);
    const usuario = userEvent.setup();
    await usuario.selectOptions(
      within(await formulario()).getByLabelText("Gênero"),
      "Prefiro não informar",
    );
    await usuario.click(screen.getByRole("button", { name: "Salvar" }));
    await screen.findByText("Dados salvos.");
    expect(corpos).toEqual([{ genero: "NAO_INFORMAR" }]);
  });
});
