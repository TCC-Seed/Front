import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { createMemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import AppMontado, { criarApp } from "@/app/criarApp";
import { servidor } from "@/test/servidor";

function abrir(enderecos: string[]) {
  servidor.use(http.get("/api-seed/*", () => new HttpResponse(null, { status: 401 })));
  const app = criarApp({
    criarRoteador: (rotas) =>
      createMemoryRouter(rotas, {
        initialEntries: enderecos,
        initialIndex: enderecos.length - 1,
      }),
  });
  render(<AppMontado {...app} />);
  return app.roteador;
}

describe("PrivacidadePage (RF-7)", () => {
  it("abre sem login, com o título e a versão do aviso", () => {
    abrir(["/privacidade"]);
    expect(
      screen.getByRole("heading", { level: 1, name: "Aviso de privacidade" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Versão de 5 de dezembro de 2026")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Dado de saúde" })).toBeInTheDocument();
  });

  it("Voltar retorna à tela anterior", async () => {
    const usuario = userEvent.setup();
    const roteador = abrir(["/entrar", "/privacidade"]);
    await usuario.click(screen.getByRole("button", { name: "Voltar" }));
    expect(roteador.state.location.pathname).toBe("/entrar");
  });

  it("Voltar sem tela anterior leva ao início", async () => {
    const usuario = userEvent.setup();
    const roteador = abrir(["/privacidade"]);
    await usuario.click(screen.getByRole("button", { name: "Voltar" }));
    expect(roteador.state.location.pathname).toBe("/");
  });
});
