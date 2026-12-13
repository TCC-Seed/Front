import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { SECOES } from "@/lib/registro/secoes";
import CaixasDasSecoes from "./CaixasDasSecoes";

function Exemplo({ inicial = [], erro }: { inicial?: string[]; erro?: string }) {
  const [selecionadas, setSelecionadas] = useState<string[]>(inicial);
  return (
    <>
      <CaixasDasSecoes
        selecionadas={selecionadas}
        erro={erro}
        aoAlternar={(rotulo, marcada) =>
          setSelecionadas((atuais) =>
            marcada ? [...atuais, rotulo] : atuais.filter((secao) => secao !== rotulo),
          )
        }
      />
      <p>fora</p>
    </>
  );
}

describe("caixa das seções (RF-2)", () => {
  it("começa fechada, sem a lista das caixinhas", () => {
    render(<Exemplo />);
    const botao = screen.getByRole("button", { name: "Escolher seções" });
    expect(botao).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryAllByRole("checkbox")).toHaveLength(0);
  });

  it("abre a lista com as 15 seções e marca várias", async () => {
    render(<Exemplo />);
    const usuario = userEvent.setup();
    await usuario.click(screen.getByRole("button", { name: "Escolher seções" }));
    expect(screen.getByRole("button", { name: "Escolher seções" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(screen.getAllByRole("checkbox")).toHaveLength(SECOES.length);
    await usuario.click(screen.getByRole("checkbox", { name: "Sono e descanso" }));
    await usuario.click(screen.getByRole("checkbox", { name: "Alimentação" }));
    const escolhidas = screen.getByRole("list", { name: "Seções escolhidas" });
    expect(
      within(escolhidas)
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual(["Sono e descanso", "Alimentação"]);
  });

  it("o X da etiqueta tira a seção", async () => {
    render(<Exemplo inicial={["Hidratação", "bem-estar"]} />);
    const usuario = userEvent.setup();
    await usuario.click(screen.getByRole("button", { name: "Tirar Hidratação" }));
    expect(screen.queryByRole("button", { name: "Tirar Hidratação" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tirar bem-estar" })).toBeInTheDocument();
  });

  it("a lista aberta mostra as já escolhidas marcadas", async () => {
    render(<Exemplo inicial={["Hidratação"]} />);
    await userEvent.click(screen.getByRole("button", { name: "Escolher seções" }));
    expect(screen.getByRole("checkbox", { name: "Hidratação" })).toBeChecked();
  });

  it("fecha ao tocar fora e com Esc", async () => {
    render(<Exemplo />);
    const usuario = userEvent.setup();
    const botao = screen.getByRole("button", { name: "Escolher seções" });
    await usuario.click(botao);
    await usuario.click(screen.getByText("fora"));
    expect(screen.queryAllByRole("checkbox")).toHaveLength(0);
    await usuario.click(botao);
    await usuario.keyboard("{Escape}");
    expect(screen.queryAllByRole("checkbox")).toHaveLength(0);
    expect(botao).toHaveFocus();
  });

  it("com erro, marca o grupo e liga o aviso a ele", () => {
    render(<Exemplo erro="Marque ao menos uma seção." />);
    const grupo = screen.getByRole("group", { name: "Seções" });
    expect(grupo).toHaveAttribute("aria-invalid", "true");
    expect(grupo).toHaveAccessibleDescription("Marque ao menos uma seção.");
  });
});
