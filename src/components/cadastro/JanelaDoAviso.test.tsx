import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import JanelaDoAviso from "./JanelaDoAviso";

function CadastroDeTeste() {
  const [aberta, setAberta] = useState(false);
  const [nome, setNome] = useState("");
  return (
    <>
      <label>
        Nome
        <input value={nome} onChange={(evento) => setNome(evento.target.value)} />
      </label>
      <button type="button" onClick={() => setAberta(true)}>
        aviso de privacidade
      </button>
      <JanelaDoAviso aberta={aberta} aoFechar={() => setAberta(false)} />
    </>
  );
}

async function abrirAJanela() {
  const usuario = userEvent.setup();
  render(<CadastroDeTeste />);
  await usuario.type(screen.getByRole("textbox", { name: "Nome" }), "Ana");
  const link = screen.getByRole("button", { name: "aviso de privacidade" });
  await usuario.click(link);
  return { usuario, link };
}

describe("JanelaDoAviso (RF-7)", () => {
  it("abre com o aviso, ligado ao título", async () => {
    await abrirAJanela();
    expect(screen.getByRole("dialog", { name: "Aviso de privacidade" })).toBeInTheDocument();
    expect(screen.getByText("Versão de 5 de dezembro de 2026")).toBeInTheDocument();
  });

  it("Fechar some com o aviso, devolve o foco e não perde o que foi digitado", async () => {
    const { usuario, link } = await abrirAJanela();
    await usuario.click(screen.getByRole("button", { name: "Fechar" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(link).toHaveFocus();
    expect(screen.getByRole("textbox", { name: "Nome" })).toHaveValue("Ana");
  });

  it("Esc fecha (o navegador dispara cancel na janela)", async () => {
    const { link } = await abrirAJanela();
    fireEvent(screen.getByRole("dialog"), new Event("cancel", { cancelable: true }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(link).toHaveFocus();
  });

  it("ignora o evento de fechamento externo quando a propriedade já está fechada", () => {
    const aoFechar = vi.fn<() => void>();
    render(<JanelaDoAviso aberta={false} aoFechar={aoFechar} />);
    const janela = document.querySelector("dialog");

    expect(janela).not.toBeNull();
    janela?.showModal();
    janela?.close();

    expect(aoFechar).not.toHaveBeenCalled();
  });
});
