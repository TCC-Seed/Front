import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { gravarPendente, lerPendentes } from "@/lib/registro/pendentes";
import { SECOES } from "@/lib/registro/secoes";
import type { Notas } from "@/lib/registro/tipos";
import { abrirNaConta, gravarEscritas } from "@/test/conta";

const SENHA = "/app/conta/senha";

async function preencher(atual: string, nova: string, confirmacao: string) {
  const usuario = userEvent.setup();
  await usuario.type(await screen.findByLabelText("Senha atual"), atual);
  await usuario.type(screen.getByLabelText("Nova senha"), nova);
  await usuario.type(screen.getByLabelText("Confirme a nova senha"), confirmacao);
  await usuario.click(screen.getByRole("button", { name: "Trocar a senha" }));
}

function trocaResponde(resposta: () => Response) {
  return gravarEscritas("patch", "/estudante/senha", resposta);
}

describe("Trocar a senha (RF-9)", () => {
  it("tem os três campos com o preenchimento automático certo", async () => {
    abrirNaConta(SENHA, "estudante");
    expect(await screen.findByLabelText("Senha atual")).toHaveAttribute(
      "autocomplete",
      "current-password",
    );
    expect(screen.getByLabelText("Nova senha")).toHaveAttribute("autocomplete", "new-password");
    expect(screen.getByLabelText("Confirme a nova senha")).toHaveAttribute(
      "autocomplete",
      "new-password",
    );
    expect(
      screen.getByText("Depois de trocar, você vai entrar de novo em todos os aparelhos."),
    ).toBeInTheDocument();
  });

  it("nova senha com 7 caracteres não chama a API", async () => {
    const { corpos, manipulador } = trocaResponde(() => new HttpResponse(null, { status: 204 }));
    abrirNaConta(SENHA, "estudante", manipulador);
    await preencher("atual123", "1234567", "1234567");
    expect(screen.getByLabelText("Nova senha")).toHaveAccessibleDescription(
      "Use no mínimo 8 caracteres.",
    );
    expect(corpos).toHaveLength(0);
  });

  it("confirmação diferente", async () => {
    abrirNaConta(SENHA, "estudante");
    await preencher("atual123", "12345678", "12345679");
    expect(screen.getByLabelText("Confirme a nova senha")).toHaveAccessibleDescription(
      "As senhas não conferem.",
    );
  });
});

describe("resposta da API (RF-10, RF-11)", () => {
  it("403 mostra Senha atual incorreta. e mantém o que foi digitado", async () => {
    const { manipulador } = trocaResponde(() =>
      HttpResponse.json({ status: 403, error: "Senha atual incorreta." }, { status: 403 }),
    );
    abrirNaConta(SENHA, "estudante", manipulador);
    await preencher("errada12", "12345678", "12345678");
    await waitFor(() =>
      expect(screen.getByLabelText("Senha atual")).toHaveAccessibleDescription(
        "Senha atual incorreta.",
      ),
    );
    expect(screen.getByLabelText("Nova senha")).toHaveValue("12345678");
    expect(screen.getByLabelText("Confirme a nova senha")).toHaveValue("12345678");
  });

  it("mostra erro de validação da nova senha enviado pela API", async () => {
    const { manipulador } = trocaResponde(() =>
      HttpResponse.json(
        { errors: { novaSenha: "A nova senha não pode ser reutilizada." } },
        { status: 400 },
      ),
    );
    abrirNaConta(SENHA, "estudante", manipulador);
    await preencher("atual123", "12345678", "12345678");

    expect(await screen.findByLabelText("Nova senha")).toHaveAccessibleDescription(
      "A nova senha não pode ser reutilizada.",
    );
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("mostra mensagem geral quando o servidor falha sem apontar um campo", async () => {
    const { manipulador } = trocaResponde(() =>
      HttpResponse.json({ mensagem: "falha" }, { status: 500 }),
    );
    abrirNaConta(SENHA, "estudante", manipulador);
    await preencher("atual123", "12345678", "12345678");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Não foi possível trocar a senha agora. Tente de novo.",
    );
  });

  it("204 leva ao login com o aviso e mantém o registro pendente", async () => {
    const notas = Object.fromEntries(SECOES.map(({ campo }) => [campo, 3])) as Notas;
    gravarPendente("ana.silva", { data: "2026-12-07", notas, anotacao: "" });
    const { corpos, manipulador } = trocaResponde(() => new HttpResponse(null, { status: 204 }));
    const app = abrirNaConta(SENHA, "estudante", manipulador);
    await preencher("atual123", "nova12345", "nova12345");
    await waitFor(() => expect(app.roteador.state.location.pathname).toBe("/entrar"));
    expect(await screen.findByText("Senha alterada. Entre com a nova senha.")).toBeInTheDocument();
    expect(corpos).toEqual([{ senhaAtual: "atual123", novaSenha: "nova12345" }]);
    expect(lerPendentes("ana.silva")).toHaveLength(1);
  });

  it("sem conexão avisa e continua na tela", async () => {
    const { manipulador } = trocaResponde(() => HttpResponse.error());
    const app = abrirNaConta(SENHA, "estudante", manipulador);
    await preencher("atual123", "12345678", "12345678");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Sem conexão. Conecte-se para trocar a senha.",
    );
    expect(app.roteador.state.location.pathname).toBe(SENHA);
  });
});
