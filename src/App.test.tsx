import { render, screen } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { describe, expect, it, vi } from "vitest";
import { servidor } from "@/test/servidor";
import App from "./App";

vi.mock("./components/app/AvisoNovaVersao", () => ({
  default: () => <output>Verificação de versão montada</output>,
}));

describe("aplicação raiz", () => {
  it("monta a landing e o aviso de versão quando não há sessão", async () => {
    servidor.use(
      http.get("/api-seed/estudante", () => new HttpResponse(null, { status: 401 })),
      http.get("/api-seed/funcionario", () => new HttpResponse(null, { status: 401 })),
    );

    render(<App />);

    expect(await screen.findByRole("heading", { name: /Saúde que/ })).toBeInTheDocument();
    expect(screen.getByText("Verificação de versão montada")).toBeInTheDocument();
  });
});
