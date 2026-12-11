import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import GraficoDaEvolucao from "./GraficoDaEvolucao";
import type { PontoDaEvolucao } from "@/lib/painel/resumo";

const pontos: PontoDaEvolucao[] = [
  { data: "2026-12-01", fim: "2026-12-01", media: 2, registros: 1 },
  { data: "2026-12-02", fim: "2026-12-02", media: null, registros: 0 },
  { data: "2026-12-03", fim: "2026-12-03", media: 4, registros: 2 },
];

describe("gráfico da evolução", () => {
  it("descreve o ponto escolhido sem a contagem quando ela foi desativada", () => {
    render(<GraficoDaEvolucao pontos={pontos} agrupamento="dia" comRegistros={false} />);
    const escolha = screen.getByRole("slider", {
      name: "Escolha um dia do gráfico do bem-estar geral",
    });

    fireEvent.change(escolha, { target: { value: "0" } });

    expect(screen.getByText(/01\/12 · 2,0 · Ruim/)).toBeInTheDocument();
  });

  it("mostra pontos sem registro e restaura a dica ao pressionar Escape", () => {
    render(<GraficoDaEvolucao pontos={pontos} agrupamento="dia" />);
    const escolha = screen.getByRole("slider");

    fireEvent.change(escolha, { target: { value: "1" } });
    expect(screen.getByText("02/12 · sem registro")).toBeInTheDocument();
    fireEvent.keyDown(escolha, { key: "Escape" });
    expect(screen.getByText("Toque no gráfico para ver cada dia.")).toBeInTheDocument();
  });

  it("seleciona pelo ponteiro, mantém seleção ao sair com toque e limpa ao sair com mouse", () => {
    render(<GraficoDaEvolucao pontos={pontos} agrupamento="dia" />);
    const escolha = screen.getByRole("slider");
    const area = escolha.parentElement;
    expect(area).not.toBeNull();
    vi.spyOn(area!, "getBoundingClientRect").mockReturnValue({ left: 0, width: 320 } as DOMRect);

    fireEvent.pointerMove(area!, { clientX: 300, pointerType: "touch" });
    expect(screen.getByText(/03\/12 · 4,0 · Bom · 2 registros/)).toBeInTheDocument();
    fireEvent.pointerLeave(area!, { pointerType: "touch" });
    expect(screen.getByText(/03\/12 · 4,0 · Bom · 2 registros/)).toBeInTheDocument();
    fireEvent.pointerLeave(area!, { pointerType: "mouse" });
    expect(screen.getByText("Toque no gráfico para ver cada dia.")).toBeInTheDocument();
  });

  it("ignora o ponteiro quando o gráfico não tem pontos ou não tem largura", () => {
    const { rerender } = render(<GraficoDaEvolucao pontos={[]} agrupamento="dia" />);
    let escolha = screen.getByRole("slider");
    let area = escolha.parentElement;
    expect(area).not.toBeNull();
    vi.spyOn(area!, "getBoundingClientRect").mockReturnValue({ left: 0, width: 320 } as DOMRect);
    fireEvent.pointerDown(area!, { clientX: 100, pointerType: "mouse" });
    expect(screen.getByText("Toque no gráfico para ver cada dia.")).toBeInTheDocument();

    rerender(<GraficoDaEvolucao pontos={pontos} agrupamento="dia" />);
    escolha = screen.getByRole("slider");
    area = escolha.parentElement;
    expect(area).not.toBeNull();
    vi.spyOn(area!, "getBoundingClientRect").mockReturnValue({ left: 0, width: 0 } as DOMRect);
    fireEvent.pointerDown(area!, { clientX: 100, pointerType: "mouse" });
    expect(screen.getByText("Toque no gráfico para ver cada dia.")).toBeInTheDocument();
  });
});
