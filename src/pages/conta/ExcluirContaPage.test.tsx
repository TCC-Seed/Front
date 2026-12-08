import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { delay, http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { gravarPendente, lerPendentes } from "@/lib/registro/pendentes";
import { SECOES } from "@/lib/registro/secoes";
import type { Notas } from "@/lib/registro/tipos";
import { CHAVE_DA_PISTA } from "@/lib/sessao/pista";
import { abrirNaConta, gravarEscritas, type Papel } from "@/test/conta";

const EXCLUIR = "/app/conta/excluir";
const BOTAO = "Excluir minha conta";
const CONFIRMACAO = "Digite o nome da instituição para confirmar";

function exclusaoResponde(ultimoFuncionario: boolean, estudantes = 12) {
  return http.get("/api-seed/funcionario/exclusao", () =>
    HttpResponse.json({ ultimoFuncionario, estudantes }),
  );
}

function excluiComo(papel: Papel, resposta: () => Response | Promise<Response>) {
  return gravarEscritas("delete", `/${papel}`, resposta);
}

const sucesso = () => new HttpResponse(null, { status: 204 });

async function senha() {
  return screen.findByLabelText("Senha atual");
}

describe("o que será apagado (RF-13)", () => {
  it("o estudante lê que os registros diários também vão e que não dá para desfazer", async () => {
    abrirNaConta(EXCLUIR, "estudante");
    expect(
      await screen.findByRole("heading", { level: 1, name: "Excluir conta" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/todos os seus registros diários/)).toBeInTheDocument();
    expect(screen.getByText(/não dá para desfazer/i)).toBeInTheDocument();
    expect(await senha()).toHaveAttribute("autocomplete", "current-password");
  });

  it("o funcionário que não é o último vê a frase menor e não o aviso", async () => {
    abrirNaConta(EXCLUIR, "funcionario", exclusaoResponde(false));
    expect(
      await screen.findByText(
        "Se você for o último funcionário da instituição, ela e os estudantes também são apagados.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/registros diários/)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(CONFIRMACAO)).not.toBeInTheDocument();
    expect(screen.queryByText(/único funcionário/)).not.toBeInTheDocument();
  });
});

describe("senha atual (RF-14)", () => {
  it("senha errada mostra o erro no campo, com o foco", async () => {
    const { corpos, manipulador } = excluiComo("estudante", () =>
      HttpResponse.json({ message: "Senha incorreta" }, { status: 403 }),
    );
    abrirNaConta(EXCLUIR, "estudante", manipulador);
    const usuario = userEvent.setup();
    await usuario.type(await senha(), "errada123");
    await usuario.click(screen.getByRole("button", { name: BOTAO }));

    expect(await screen.findByText("Senha atual incorreta.")).toBeInTheDocument();
    expect(screen.getByLabelText("Senha atual")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Senha atual")).toHaveFocus();
    expect(corpos).toEqual([{ senhaAtual: "errada123" }]);
  });

  it("sem senha, avisa no campo e não chama a API", async () => {
    const { corpos, manipulador } = excluiComo("estudante", sucesso);
    abrirNaConta(EXCLUIR, "estudante", manipulador);
    await senha();
    await userEvent.setup().click(screen.getByRole("button", { name: BOTAO }));
    expect(await screen.findByText("Informe a senha atual.")).toBeInTheDocument();
    expect(corpos).toHaveLength(0);
  });

  it("409 pede para tentar de novo", async () => {
    const { manipulador } = excluiComo("estudante", () =>
      HttpResponse.json({ message: "Conflito" }, { status: 409 }),
    );
    abrirNaConta(EXCLUIR, "estudante", manipulador);
    const usuario = userEvent.setup();
    await usuario.type(await senha(), "certa1234");
    await usuario.click(screen.getByRole("button", { name: BOTAO }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Não foi possível excluir agora. Tente de novo.",
    );
  });

  it("sem conexão, avisa que precisa de internet", async () => {
    const { manipulador } = excluiComo("estudante", () => HttpResponse.error());
    abrirNaConta(EXCLUIR, "estudante", manipulador);
    const usuario = userEvent.setup();
    await usuario.type(await senha(), "certa1234");
    await usuario.click(screen.getByRole("button", { name: BOTAO }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Sem conexão. Conecte-se para excluir a conta.",
    );
  });
});

describe("último funcionário da IES (RF-15, RF-17)", () => {
  it("mostra o aviso com o número de estudantes e o botão desabilitado", async () => {
    abrirNaConta(EXCLUIR, "funcionario", exclusaoResponde(true, 12));
    expect(
      await screen.findByText(
        "Você é o único funcionário da Faculdade do Cerrado. Excluir sua conta apaga também a instituição e as contas de 12 estudantes, com todos os registros.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(CONFIRMACAO)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: BOTAO })).toBeDisabled();
  });

  it("um estudante só fica no singular", async () => {
    abrirNaConta(EXCLUIR, "funcionario", exclusaoResponde(true, 1));
    expect(await screen.findByText(/as contas de 1 estudante, com/)).toBeInTheDocument();
  });

  it("sem estudantes, avisa só da instituição", async () => {
    abrirNaConta(EXCLUIR, "funcionario", exclusaoResponde(true, 0));
    expect(
      await screen.findByText(
        "Você é o único funcionário da Faculdade do Cerrado. Excluir sua conta apaga também a instituição.",
      ),
    ).toBeInTheDocument();
  });

  it("o nome em maiúsculas e com espaços nas pontas habilita o botão, com a senha", async () => {
    const { corpos, manipulador } = excluiComo("funcionario", sucesso);
    abrirNaConta(EXCLUIR, "funcionario", exclusaoResponde(true), manipulador);
    const usuario = userEvent.setup();
    await usuario.type(await screen.findByLabelText(CONFIRMACAO), "  FACULDADE DO CERRADO ");
    expect(screen.getByRole("button", { name: BOTAO })).toBeDisabled();
    await usuario.type(screen.getByLabelText("Senha atual"), "certa1234");
    const botao = screen.getByRole("button", { name: BOTAO });
    expect(botao).toBeEnabled();
    await usuario.click(botao);
    await waitFor(() => expect(corpos).toEqual([{ senhaAtual: "certa1234" }]));
  });

  it("o nome errado mantém o botão desabilitado", async () => {
    abrirNaConta(EXCLUIR, "funcionario", exclusaoResponde(true));
    const usuario = userEvent.setup();
    await usuario.type(await screen.findByLabelText(CONFIRMACAO), "Faculdade do Cerrad");
    await usuario.type(screen.getByLabelText("Senha atual"), "certa1234");
    expect(screen.getByRole("button", { name: BOTAO })).toBeDisabled();
  });

  it("se a consulta falhar, oferece tentar de novo e não deixa excluir", async () => {
    let chamadas = 0;
    abrirNaConta(
      EXCLUIR,
      "funcionario",
      http.get("/api-seed/funcionario/exclusao", () => {
        chamadas += 1;
        return chamadas <= 3
          ? HttpResponse.error()
          : HttpResponse.json({ ultimoFuncionario: false, estudantes: 3 });
      }),
    );
    const erro = await screen.findByRole("alert");
    expect(erro).toHaveTextContent("Não foi possível conferir a exclusão agora.");
    expect(screen.queryByRole("button", { name: BOTAO })).not.toBeInTheDocument();

    await userEvent.setup().click(within(erro).getByRole("button", { name: "Tentar de novo" }));
    expect(await screen.findByRole("button", { name: BOTAO })).toBeInTheDocument();
  });
});

describe("conta excluída (RF-16)", () => {
  it("volta à página inicial com o aviso e apaga o que estava no aparelho", async () => {
    const notas = Object.fromEntries(SECOES.map(({ campo }) => [campo, 3])) as Notas;
    gravarPendente("ana.silva", { data: "2026-12-07", notas, anotacao: "" });
    const { manipulador } = excluiComo("estudante", sucesso);
    const app = abrirNaConta(EXCLUIR, "estudante", manipulador);
    const usuario = userEvent.setup();
    await usuario.type(await senha(), "certa1234");
    await usuario.click(screen.getByRole("button", { name: BOTAO }));

    expect(await screen.findByRole("status")).toHaveTextContent("Sua conta foi excluída.");
    expect(app.roteador.state.location.pathname).toBe("/");
    expect(lerPendentes("ana.silva")).toHaveLength(0);
    expect(localStorage.getItem(CHAVE_DA_PISTA)).toBeNull();
    expect(app.clienteDeConsultas.getQueryCache().getAll()).toHaveLength(0);
  });

  it("dois toques no botão fazem uma chamada só", async () => {
    const { corpos, manipulador } = excluiComo("estudante", async () => {
      await delay(50);
      return HttpResponse.json({ message: "Conflito" }, { status: 409 });
    });
    abrirNaConta(EXCLUIR, "estudante", manipulador);
    const usuario = userEvent.setup();
    await usuario.type(await senha(), "certa1234");
    const botao = screen.getByRole("button", { name: BOTAO });
    await usuario.dblClick(botao);
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(corpos).toHaveLength(1);
  });
});
