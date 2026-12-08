import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import type { Nota } from "@/lib/registro/tipos";
import SecaoDoRegistro from "./SecaoDoRegistro";

const SONO = {
  campo: "secaoSono",
  rotulo: "Sono",
  descricao: "Avalia a duração e a qualidade do sono.",
} as const;
const BEM_ESTAR = { campo: "secaoBemEstar", rotulo: "Bem-estar geral", obrigatoria: true } as const;

function desenhar({
  nota,
  semNota = false,
  opcional = false,
}: { nota?: Nota | null; semNota?: boolean; opcional?: boolean } = {}) {
  const aoEscolher = vi.fn<(nota: Nota) => void>();
  const aoPular = vi.fn<() => void>();
  const aoDesmarcar = vi.fn<() => void>();
  const ref = createRef<HTMLInputElement>();
  const tela = render(
    <SecaoDoRegistro
      secao={SONO}
      nota={nota}
      aoEscolher={aoEscolher}
      aoDesmarcar={aoDesmarcar}
      aoPular={opcional ? aoPular : undefined}
      semNota={semNota}
      ref={ref}
    />,
  );
  return { aoEscolher, aoPular, aoDesmarcar, ref, ...tela };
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
      "Muito ruim",
      "Ruim",
      "Regular",
      "Bom",
      "Muito bom",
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
    await userEvent.click(screen.getByRole("radio", { name: "Bom" }));
    expect(aoEscolher).toHaveBeenCalledWith(4);
  });

  it("dá para trocar a nota", async () => {
    const { aoEscolher, rerender, ref } = desenhar({ nota: 4 });
    await userEvent.click(screen.getByRole("radio", { name: "Ruim" }));
    expect(aoEscolher).toHaveBeenCalledWith(2);

    rerender(
      <SecaoDoRegistro secao={SONO} nota={2} aoEscolher={aoEscolher} semNota={false} ref={ref} />,
    );
    const marcadas = screen
      .getAllByRole("radio")
      .filter((radio) => (radio as HTMLInputElement).checked);
    expect(marcadas.map((radio) => radio.getAttribute("aria-label"))).toEqual(["Ruim"]);
  });

  it("tocar de novo na carinha marcada desmarca a seção", async () => {
    const { aoEscolher, aoDesmarcar } = desenhar({ nota: 4 });
    await userEvent.click(screen.getByRole("radio", { name: "Bom" }));
    expect(aoDesmarcar).toHaveBeenCalledTimes(1);
    expect(aoEscolher).not.toHaveBeenCalled();
  });

  it("tocar noutra carinha troca a nota sem desmarcar", async () => {
    const { aoEscolher, aoDesmarcar } = desenhar({ nota: 4 });
    await userEvent.click(screen.getByRole("radio", { name: "Muito bom" }));
    expect(aoEscolher).toHaveBeenCalledWith(5);
    expect(aoDesmarcar).not.toHaveBeenCalled();
  });

  it("a seta não desmarca", async () => {
    const { aoDesmarcar } = desenhar({ nota: 4 });
    screen.getByRole("radio", { name: "Bom" }).focus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(aoDesmarcar).not.toHaveBeenCalled();
  });

  it("a seta para a direita passa para a nota seguinte", async () => {
    const { aoEscolher } = desenhar({ nota: 4 });
    screen.getByRole("radio", { name: "Bom" }).focus();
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

  describe("seção opcional (task 13)", () => {
    it("tem o botão Pular, solto enquanto há nota ou nada", () => {
      desenhar({ opcional: true, nota: 4 });
      const pular = screen.getByRole("button", { name: "Pular" });
      expect(pular).toHaveAttribute("type", "button");
      expect(pular).toHaveAttribute("aria-pressed", "false");
    });

    it("tocar Pular avisa a tela", async () => {
      const { aoPular, aoEscolher } = desenhar({ opcional: true, nota: 4 });
      await userEvent.click(screen.getByRole("button", { name: "Pular" }));
      expect(aoPular).toHaveBeenCalledTimes(1);
      expect(aoEscolher).not.toHaveBeenCalled();
    });

    it("pulada: Pular pressionado, nenhuma carinha marcada e todas apagadas", () => {
      desenhar({ opcional: true, nota: null });
      expect(screen.getByRole("button", { name: "Pular" })).toHaveAttribute("aria-pressed", "true");
      for (const radio of screen.getAllByRole("radio")) expect(radio).not.toBeChecked();
      for (const carinha of screen.getAllByTestId("carinha")) {
        expect(carinha).toHaveClass("opacity-50");
      }
    });

    it("pulada, escolher uma carinha dá a nota", async () => {
      const { aoEscolher } = desenhar({ opcional: true, nota: null });
      await userEvent.click(screen.getByRole("radio", { name: "Regular" }));
      expect(aoEscolher).toHaveBeenCalledWith(3);
    });
  });

  describe("seção obrigatória (task 13)", () => {
    it("não tem Pular e se identifica como obrigatória", () => {
      render(
        <SecaoDoRegistro
          secao={BEM_ESTAR}
          nota={undefined}
          aoEscolher={vi.fn<(nota: Nota) => void>()}
          semNota={false}
        />,
      );
      expect(screen.queryByRole("button", { name: "Pular" })).not.toBeInTheDocument();
      expect(
        screen.getByRole("group", { name: "Bem-estar geral (obrigatória)" }),
      ).toBeInTheDocument();
    });

    it("a opcional não se diz obrigatória", () => {
      desenhar({ opcional: true });
      expect(screen.getByRole("group", { name: "Sono" })).toBeInTheDocument();
    });
  });

  it("a referência aponta para a primeira opção, para receber o foco", () => {
    const { ref } = desenhar();
    expect(ref.current).toBe(screen.getByRole("radio", { name: "Muito ruim" }));
  });
});

describe("explicação da seção", () => {
  it("abre a caixa com a descrição ao tocar no i e fecha ao tocar de novo", async () => {
    desenhar();
    const usuario = userEvent.setup();
    const botao = screen.getByRole("button", { name: "O que é Sono?" });
    expect(botao).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("note")).not.toBeInTheDocument();

    await usuario.click(botao);
    expect(botao).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("note")).toHaveTextContent("Avalia a duração e a qualidade do sono.");

    await usuario.click(botao);
    expect(screen.queryByRole("note")).not.toBeInTheDocument();
  });

  it("fecha ao tocar fora da caixa", async () => {
    render(
      <>
        <SecaoDoRegistro
          secao={SONO}
          nota={undefined}
          aoEscolher={vi.fn<(nota: Nota) => void>()}
          semNota={false}
        />
        <p>fora</p>
      </>,
    );
    const usuario = userEvent.setup();
    await usuario.click(screen.getByRole("button", { name: "O que é Sono?" }));
    await usuario.click(screen.getByRole("note"));
    expect(screen.getByRole("note")).toBeInTheDocument();

    await usuario.click(screen.getByText("fora"));
    expect(screen.queryByRole("note")).not.toBeInTheDocument();
  });

  it("fecha com Esc", async () => {
    desenhar();
    const usuario = userEvent.setup();
    await usuario.click(screen.getByRole("button", { name: "O que é Sono?" }));
    await usuario.keyboard("{Escape}");
    expect(screen.queryByRole("note")).not.toBeInTheDocument();
  });

  it("mantém o nome do grupo só com o nome da seção", () => {
    desenhar();
    expect(screen.getByRole("group", { name: "Sono" })).toBeInTheDocument();
  });

  it("não mostra o i quando a seção não tem descrição", () => {
    render(
      <SecaoDoRegistro
        secao={{ campo: "secaoSono", rotulo: "Sono" }}
        nota={undefined}
        aoEscolher={vi.fn<(nota: Nota) => void>()}
        semNota={false}
      />,
    );
    expect(screen.queryByRole("button", { name: "O que é Sono?" })).not.toBeInTheDocument();
  });
});
