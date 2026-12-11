import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import DialogoDeConfirmacao from "./DialogoDeConfirmacao";

function montar(opcoes: Partial<React.ComponentProps<typeof DialogoDeConfirmacao>> = {}) {
  const dialogo = createRef<HTMLDialogElement>();
  const aoConfirmar = vi.fn<() => void>();
  const aoFechar = vi.fn<() => void>();
  render(
    <DialogoDeConfirmacao
      dialogo={dialogo}
      titulo="Excluir conta?"
      texto="Esta ação não pode ser desfeita."
      enviando={false}
      rotuloDoConfirmar="Excluir"
      rotuloEnviando="Excluindo…"
      aoConfirmar={aoConfirmar}
      aoFechar={aoFechar}
      {...opcoes}
    />,
  );
  dialogo.current?.showModal();
  return { dialogo, aoConfirmar, aoFechar };
}

describe("diálogo de confirmação", () => {
  it("confirma com estilo de perigo e apresenta erros", () => {
    const { aoConfirmar } = montar({ perigo: true, erro: "Senha incorreta." });

    expect(screen.getByRole("alert")).toHaveTextContent("Senha incorreta.");
    expect(screen.getByRole("button", { name: "Excluir" })).toHaveClass("bg-red-700");
    fireEvent.click(screen.getByRole("button", { name: "Excluir" }));
    expect(aoConfirmar).toHaveBeenCalledOnce();
  });

  it("mostra o texto de envio e impede cancelamento enquanto processa", () => {
    montar({ enviando: true });
    const dialogo = screen.getByRole("dialog", { name: "Excluir conta?" });
    const cancelar = screen.getByRole("button", { name: "Cancelar" });
    const confirmar = screen.getByRole("button", { name: "Excluindo…" });

    expect(cancelar).toBeDisabled();
    expect(confirmar).toBeDisabled();
    const cancelamento = new Event("cancel", { cancelable: true });
    fireEvent(dialogo, cancelamento);
    expect(cancelamento.defaultPrevented).toBe(true);
  });

  it("fecha o diálogo por cancelar e notifica quando ele fecha", () => {
    const { dialogo, aoFechar } = montar();
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(dialogo.current).not.toHaveAttribute("open");
    expect(aoFechar).toHaveBeenCalledOnce();
  });
});
