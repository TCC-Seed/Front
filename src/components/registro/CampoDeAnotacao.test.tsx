import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import CampoDeAnotacao from "./CampoDeAnotacao";

const AVISO =
  "A equipe da sua IES pode ler suas anotações, sem saber que são suas. Não escreva seu nome nem dados que identifiquem você.";

describe("CampoDeAnotacao", () => {
  it("é um campo opcional, rotulado, com limite de 5000", () => {
    render(<CampoDeAnotacao valor="" aoMudar={() => {}} />);
    const campo = screen.getByRole("textbox", { name: "Anotação (opcional)" });
    expect(campo).toHaveAttribute("maxLength", "5000");
  });

  it("é descrito pelo aviso de privacidade", () => {
    render(<CampoDeAnotacao valor="" aoMudar={() => {}} />);
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription(AVISO);
  });

  it("repassa o que foi digitado", async () => {
    const aoMudar = vi.fn<(valor: string) => void>();
    render(<CampoDeAnotacao valor="" aoMudar={aoMudar} />);
    await userEvent.type(screen.getByRole("textbox"), "a");
    expect(aoMudar).toHaveBeenCalledWith("a");
  });

  it("com 4499 caracteres, o contador não aparece", () => {
    render(<CampoDeAnotacao valor={"a".repeat(4499)} aoMudar={() => {}} />);
    expect(screen.queryByText(/de 5000/)).not.toBeInTheDocument();
  });

  it("a partir de 4500 caracteres, o contador aparece e é anunciado", () => {
    render(<CampoDeAnotacao valor={"a".repeat(4500)} aoMudar={() => {}} />);
    expect(screen.getByText("4500 de 5000")).toHaveAttribute("aria-live", "polite");
  });
});
