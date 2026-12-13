import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { delay, http, HttpResponse } from "msw";
import { afterEach, describe, expect, it, vi } from "vitest";
import { abrirNaConta } from "@/test/conta";
import { painelVazio } from "@/test/servidor";

const COMUNICADO = "/app/funcionario/painel/comunicado";
const CHAVE = "/app/conta/chave";

function comunicadoNaApi(resposta: () => Response | Promise<Response>) {
  const corpos: unknown[] = [];
  const manipulador = http.post("/api-seed/comunicados", async ({ request }) => {
    corpos.push(await request.json());
    return resposta();
  });
  return { corpos, manipulador };
}

async function preencherEEnviar(assunto: string, corpo: string) {
  const usuario = userEvent.setup();
  await usuario.type(await screen.findByLabelText("Assunto"), assunto);
  await usuario.type(screen.getByLabelText("Mensagem"), corpo);
  await usuario.click(screen.getByRole("button", { name: "Enviar" }));
  return usuario;
}

describe("comunicado por e-mail (RF-1 a RF-6)", () => {
  it("o painel leva ao comunicado", async () => {
    const app = abrirNaConta("/app/funcionario/painel", "funcionario", ...painelVazio);
    await userEvent.click(await screen.findByRole("link", { name: "Enviar comunicado" }));
    expect(
      await screen.findByRole("heading", { level: 1, name: "Enviar comunicado" }),
    ).toBeVisible();
    expect(app.roteador.state.location.pathname).toBe(COMUNICADO);
  });

  it("confirma antes e mostra quantos receberam", async () => {
    const api = comunicadoNaApi(() =>
      HttpResponse.json({ destinatarios: 12, enviados: 12, falhas: 0 }),
    );
    abrirNaConta(COMUNICADO, "funcionario", api.manipulador);
    const usuario = await preencherEEnviar("  Semana da saúde ", "Venha!");
    const dialogo = screen.getByRole("dialog", {
      name: "Enviar para todos os estudantes da sua IES?",
    });
    expect(api.corpos).toEqual([]);
    await usuario.click(within(dialogo).getByRole("button", { name: "Enviar" }));
    expect(await screen.findByText("Enviado para 12 estudantes.")).toBeVisible();
    expect(api.corpos).toEqual([{ assunto: "Semana da saúde", corpo: "Venha!" }]);
    expect(screen.getByRole("link", { name: "Voltar ao painel" })).toHaveAttribute(
      "href",
      "/app/funcionario/painel",
    );
  });

  it("com falhas, diz quantos não foram", async () => {
    const api = comunicadoNaApi(() =>
      HttpResponse.json({ destinatarios: 10, enviados: 8, falhas: 2 }),
    );
    abrirNaConta(COMUNICADO, "funcionario", api.manipulador);
    const usuario = await preencherEEnviar("A", "B");
    await usuario.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Enviar" }));
    expect(
      await screen.findByText("Enviado para 8 de 10 estudantes. 2 e-mails falharam."),
    ).toBeVisible();
  });

  it("campos vazios não abrem a confirmação", async () => {
    abrirNaConta(COMUNICADO, "funcionario");
    await userEvent.click(await screen.findByRole("button", { name: "Enviar" }));
    expect(screen.getByText("Informe o assunto.")).toBeVisible();
    expect(screen.getByText("Escreva a mensagem.")).toBeVisible();
    expect(screen.getByLabelText("Assunto")).toHaveFocus();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("o aviso some ao escrever no campo (RF-4)", async () => {
    abrirNaConta(COMUNICADO, "funcionario");
    const usuario = userEvent.setup();
    await usuario.click(await screen.findByRole("button", { name: "Enviar" }));
    await usuario.type(screen.getByLabelText("Mensagem"), "Olá");
    expect(screen.queryByText("Escreva a mensagem.")).not.toBeInTheDocument();
    expect(screen.getByText("Informe o assunto.")).toBeVisible();
  });

  it("sem conexão, avisa dentro da confirmação", async () => {
    const api = comunicadoNaApi(() => HttpResponse.error());
    abrirNaConta(COMUNICADO, "funcionario", api.manipulador);
    const usuario = await preencherEEnviar("A", "B");
    const dialogo = screen.getByRole("dialog");
    await usuario.click(within(dialogo).getByRole("button", { name: "Enviar" }));
    expect(
      await within(dialogo).findByText("Sem conexão. Conecte-se para enviar o comunicado."),
    ).toBeVisible();
  });

  it("dois toques em Enviar fazem um envio só", async () => {
    const api = comunicadoNaApi(async () => {
      await delay(50);
      return HttpResponse.json({ destinatarios: 1, enviados: 1, falhas: 0 });
    });
    abrirNaConta(COMUNICADO, "funcionario", api.manipulador);
    const usuario = await preencherEEnviar("A", "B");
    await usuario.dblClick(
      within(screen.getByRole("dialog")).getByRole("button", { name: "Enviar" }),
    );
    expect(await screen.findByText("Enviado para 1 estudante.")).toBeVisible();
    expect(api.corpos).toHaveLength(1);
  });
});

const privada = (chaveIes: string) =>
  HttpResponse.json({
    id: 5,
    nome: "Faculdade do Cerrado",
    regiaoAdministrativa: "Gama",
    chaveIes,
  });

describe("chave da IES (RF-7 a RF-9)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("só o funcionário tem a opção na Minha conta", async () => {
    abrirNaConta("/app/conta", "funcionario");
    expect(await screen.findByRole("link", { name: "Chave da IES" })).toHaveAttribute(
      "href",
      CHAVE,
    );
  });

  it("o estudante que abre o endereço volta à conta", async () => {
    const app = abrirNaConta(CHAVE, "estudante");
    await screen.findByRole("heading", { level: 1, name: "Minha conta" });
    expect(app.roteador.state.location.pathname).toBe("/app/conta");
  });

  it("mostra a chave escondida, revela e copia", async () => {
    const escrever = vi.fn<(texto: string) => Promise<void>>().mockResolvedValue();
    vi.spyOn(navigator, "clipboard", "get").mockReturnValue({ writeText: escrever } as never);
    abrirNaConta(
      CHAVE,
      "funcionario",
      http.get("/api-seed/IES/5/privado", () => privada("ABC-123")),
    );
    expect(await screen.findByLabelText("Chave da IES escondida")).not.toHaveTextContent("ABC-123");
    expect(screen.getByText(/entra como funcionário da Faculdade do Cerrado/)).toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: "Mostrar" }));
    expect(screen.getByLabelText("Chave da IES")).toHaveTextContent("ABC-123");
    await userEvent.click(screen.getByRole("button", { name: "Copiar" }));
    expect(escrever).toHaveBeenCalledWith("ABC-123");
    expect(screen.getByText("Chave copiada.")).toBeVisible();
  });

  it("gera uma chave nova depois de confirmar", async () => {
    let chamadas = 0;
    abrirNaConta(
      CHAVE,
      "funcionario",
      http.get("/api-seed/IES/5/privado", () => privada("VELHA")),
      http.post("/api-seed/IES/5/chave/renovar", () => {
        chamadas += 1;
        return privada("NOVA-999");
      }),
    );
    await userEvent.click(await screen.findByRole("button", { name: "Gerar nova chave" }));
    const dialogo = screen.getByRole("dialog", { name: "Gerar uma nova chave?" });
    await userEvent.click(within(dialogo).getByRole("button", { name: "Gerar nova" }));
    expect(await screen.findByText("Chave nova gerada. A anterior não serve mais.")).toBeVisible();
    expect(screen.getByLabelText("Chave da IES")).toHaveTextContent("NOVA-999");
    expect(chamadas).toBe(1);
  });
});
