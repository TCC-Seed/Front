import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import type { Nota } from "@/lib/registro/tipos";
import SecaoDoRegistro from "./SecaoDoRegistro";

const SONO = { campo: "secaoSono", rotulo: "Sono" } as const;

function desenhar({ nota, semNota = false }: { nota?: Nota; semNota?: boolean } = {}) {
  const aoEscolher = vi.fn<(nota: Nota) => void>();
  const ref = createRef<HTMLInputElement>();
  const tela = render(
    <SecaoDoRegistro
      secao={SONO}
      nota={nota}
      aoEscolher={aoEscolher}
      semNota={semNota}
      ref={ref}
    />,
  );
  return { aoEscolher, ref, ...tela };
}

describe("SecaoDoRegistro", () => {
  it("é um grupo com o nome da seção e cinco opções", () => {
    desenhar();
    const grupo = screen.getByRole("group", { name: "Sono" });
    expect(grupo.querySelectorAll('input[type="radio"]')).toHaveLength(5);
  });

  it("mostra as notas da pior para a melhor, com o nome de cada uma", () => {
    desenhar();
    expect(screen.getAllByRole("radio").map((radio) => radio.getAttribute("aria-label"))).toEqual([
      "Muito mal",
      "Mal",
      "Mais ou menos",
      "Bem",
      "Muito bem",
    ]);
  });

  it("todas as opções da seção têm o mesmo nome de grupo", () => {
    desenhar();
    for (const radio of screen.getAllByRole("radio")) {
      expect(radio).toHaveAttribute("name", "secaoSono");
    }
  });

  it("escolher uma carinha dá a nota", async () => {
    const { aoEscolher } = desenhar();
    await userEvent.click(screen.getByRole("radio", { name: "Bem" }));
    expect(aoEscolher).toHaveBeenCalledWith(4);
  });

  it("dá para trocar a nota", async () => {
    const { aoEscolher, rerender, ref } = desenhar({ nota: 4 });
    await userEvent.click(screen.getByRole("radio", { name: "Mal" }));
    expect(aoEscolher).toHaveBeenCalledWith(2);

    rerender(
      <SecaoDoRegistro secao={SONO} nota={2} aoEscolher={aoEscolher} semNota={false} ref={ref} />,
    );
    const marcadas = screen
      .getAllByRole("radio")
      .filter((radio) => (radio as HTMLInputElement).checked);
    expect(marcadas.map((radio) => radio.getAttribute("aria-label"))).toEqual(["Mal"]);
  });

  it("a seta para a direita passa para a nota seguinte", async () => {
    const { aoEscolher } = desenhar({ nota: 4 });
    screen.getByRole("radio", { name: "Bem" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(aoEscolher).toHaveBeenLastCalledWith(5);
  });

  it("a escolhida se distingue por mais que a cor", () => {
    desenhar({ nota: 3 });
    const carinhas = screen.getAllByTestId("carinha");
    expect(carinhas[2]).toHaveClass("ring-4");
    for (const indice of [0, 1, 3, 4]) {
      expect(carinhas[indice]).toHaveClass("opacity-50");
      expect(carinhas[indice]).not.toHaveClass("ring-4");
    }
  });

  it("sem nenhuma escolhida, nenhuma fica apagada", () => {
    desenhar();
    for (const carinha of screen.getAllByTestId("carinha")) {
      expect(carinha).not.toHaveClass("opacity-50");
    }
  });

  it("marca a seção que ficou sem nota", () => {
    desenhar({ semNota: true });
    const grupo = screen.getByRole("group", { name: "Sono" });
    expect(grupo).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("Dê uma nota para esta seção.")).toBeInTheDocument();
  });

  it("com nota, não marca erro", () => {
    desenhar({ nota: 3 });
    expect(screen.getByRole("group", { name: "Sono" })).not.toHaveAttribute("aria-invalid");
    expect(screen.queryByText("Dê uma nota para esta seção.")).not.toBeInTheDocument();
  });

  it("a referência aponta para a primeira opção, para receber o foco", () => {
    const { ref } = desenhar();
    expect(ref.current).toBe(screen.getByRole("radio", { name: "Muito mal" }));
  });
});
