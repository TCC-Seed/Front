import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import IesCriada from "./IesCriada";

afterEach(() => vi.restoreAllMocks());

describe("confirmação de criação da IES", () => {
  it("mostra a chave, foca o título e confirma a ida ao login", () => {
    const aoIrParaOLogin = vi.fn();
    render(<IesCriada chave="CHAVE-FALSA-123" aoIrParaOLogin={aoIrParaOLogin} />);

    expect(screen.getByRole("heading", { name: "IES criada" })).toHaveFocus();
    expect(screen.getByText("CHAVE-FALSA-123")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Ir para o login" }));
    expect(aoIrParaOLogin).toHaveBeenCalledOnce();
  });

  it("informa que a chave foi copiada quando a área de transferência aceita o texto", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
    render(<IesCriada chave="CHAVE-FALSA-123" aoIrParaOLogin={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "Copiar chave" }));

    expect(await screen.findByText("Copiada!")).toBeInTheDocument();
    expect(writeText).toHaveBeenCalledWith("CHAVE-FALSA-123");
  });

  it("seleciona a chave e orienta a cópia manual quando a área de transferência falha", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("clipboard indisponível"));
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
    const selecionarTexto = vi.fn();
    const selecionar = vi
      .spyOn(document, "getSelection")
      .mockReturnValue({ selectAllChildren: selecionarTexto } as unknown as Selection);
    render(<IesCriada chave="CHAVE-FALSA-123" aoIrParaOLogin={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "Copiar chave" }));

    expect(await screen.findByText("Selecione e copie a chave.")).toBeInTheDocument();
    expect(selecionar).toHaveBeenCalledOnce();
    expect(selecionarTexto).toHaveBeenCalledWith(screen.getByText("CHAVE-FALSA-123"));
  });
});
