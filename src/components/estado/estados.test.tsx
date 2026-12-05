import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Carregando from "./Carregando";
import EmConstrucao from "./EmConstrucao";
import ErroComTentarDeNovo from "./ErroComTentarDeNovo";
import Vazio from "./Vazio";

describe("Carregando (RF-25)", () => {
  it("anuncia o carregamento", () => {
    render(<Carregando />);
    expect(screen.getByRole("status")).toHaveTextContent("Carregando…");
  });

  it("aceita outra mensagem", () => {
    render(<Carregando mensagem="Buscando eventos…" />);
    expect(screen.getByRole("status")).toHaveTextContent("Buscando eventos…");
  });
});

describe("ErroComTentarDeNovo (RF-25)", () => {
  it("mostra a mensagem como alerta", () => {
    render(<ErroComTentarDeNovo mensagem="Falhou." aoTentar={() => undefined} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Falhou.");
  });

  it("chama aoTentar uma vez por clique", async () => {
    const aoTentar = vi.fn<() => void>();
    render(<ErroComTentarDeNovo mensagem="Falhou." aoTentar={aoTentar} />);
    await userEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(aoTentar).toHaveBeenCalledTimes(1);
  });
});

describe("Vazio (RF-25)", () => {
  it("mostra a mensagem sem ação", () => {
    render(<Vazio mensagem="Nenhum evento ainda." />);
    expect(screen.getByText("Nenhum evento ainda.")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("mostra a ação quando há uma", () => {
    render(<Vazio mensagem="Nenhum formulário." acao={<button type="button">Criar</button>} />);
    expect(screen.getByRole("button", { name: "Criar" })).toBeInTheDocument();
  });
});

describe("EmConstrucao (RF-22)", () => {
  it("diz com qual história a tela chega", () => {
    render(<EmConstrucao titulo="Calendário" historia="US20" />);
    expect(screen.getByRole("heading", { level: 1, name: "Calendário" })).toBeInTheDocument();
    expect(screen.getByText("Em construção — chega com a US20.")).toBeInTheDocument();
  });

  it("sem história, só diz que está em construção", () => {
    render(<EmConstrucao titulo="Entrar" />);
    expect(screen.getByText("Em construção.")).toBeInTheDocument();
  });
});
