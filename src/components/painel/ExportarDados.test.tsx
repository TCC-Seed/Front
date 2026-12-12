import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { delay, http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { abrirNaConta } from "@/test/conta";
import { painelVazio } from "@/test/servidor";

const PAINEL = "/app/funcionario/painel";
const EXPORTACAO = "/api-seed/funcionario/exportacao/csv";

let criarUrl: ReturnType<typeof vi.fn<(arquivo: Blob) => string>>;
let clicados: string[];

beforeEach(() => {
  criarUrl = vi.fn<(arquivo: Blob) => string>().mockReturnValue("blob:seed");
  URL.createObjectURL = criarUrl;
  URL.revokeObjectURL = vi.fn<(endereco: string) => void>();
  clicados = [];
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    clicados.push(this.download);
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("exportar dados (RF-10, RF-11)", () => {
  it("baixa o ZIP com o nome do servidor", async () => {
    let chamadas = 0;
    abrirNaConta(
      PAINEL,
      "funcionario",
      ...painelVazio,
      http.get(EXPORTACAO, async () => {
        chamadas += 1;
        await delay(20);
        return new HttpResponse(new Blob(["zip"]), {
          headers: {
            "Content-Type": "application/zip",
            "Content-Disposition": 'attachment; filename="seed-ies-5-2026-12-12.zip"',
          },
        });
      }),
    );
    const botao = await screen.findByRole("button", { name: "Exportar dados (CSV)" });
    await userEvent.dblClick(botao);
    expect(await screen.findByText("Arquivo baixado.")).toBeVisible();
    expect(chamadas).toBe(1);
    expect(criarUrl).toHaveBeenCalledTimes(1);
    expect(clicados).toEqual(["seed-ies-5-2026-12-12.zip"]);
  });

  it("sem conexão, avisa", async () => {
    abrirNaConta(
      PAINEL,
      "funcionario",
      ...painelVazio,
      http.get(EXPORTACAO, () => HttpResponse.error()),
    );
    await userEvent.click(await screen.findByRole("button", { name: "Exportar dados (CSV)" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Sem conexão. Conecte-se para exportar.",
    );
    expect(clicados).toEqual([]);
  });
});
