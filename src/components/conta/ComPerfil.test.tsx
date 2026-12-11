import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ComPerfil from "./ComPerfil";
import { usePerfil } from "@/lib/conta/usePerfil";
import type { PerfilDoEstudante } from "@/lib/api/tipos";

vi.mock("@/lib/conta/usePerfil", () => ({ usePerfil: vi.fn<typeof usePerfil>() }));

const perfil: PerfilDoEstudante = {
  id: 1,
  email: "ana@exemplo.invalid",
  username: "ana",
  nome: "Ana Silva",
  matricula: "123",
  nascimento: "2000-01-01",
  genero: null,
  paisOrigem: "Brasil",
  iesId: 2,
};

beforeEach(() => vi.mocked(usePerfil).mockReset());

describe("carregamento de perfil", () => {
  it("mostra o estado de carregamento enquanto consulta os dados", () => {
    vi.mocked(usePerfil).mockReturnValue({ isPending: true } as never);

    render(<ComPerfil tipo="ESTUDANTE">{() => <p>Perfil pronto</p>}</ComPerfil>);

    expect(screen.getByText("Carregando seus dados…")).toBeInTheDocument();
  });

  it("oferece tentar novamente quando a consulta falha", () => {
    vi.mocked(usePerfil).mockReturnValue({
      isPending: false,
      isError: true,
      refetch: vi.fn<() => void>(),
    } as never);

    render(<ComPerfil tipo="ESTUDANTE">{() => <p>Perfil pronto</p>}</ComPerfil>);

    expect(screen.getByText("Não foi possível carregar seus dados.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tentar de novo" })).toBeInTheDocument();
  });

  it("entrega o perfil carregado ao conteúdo", () => {
    vi.mocked(usePerfil).mockReturnValue({
      isPending: false,
      isError: false,
      data: perfil,
    } as never);

    render(<ComPerfil tipo="ESTUDANTE">{(dados) => <p>{dados.nome}</p>}</ComPerfil>);

    expect(screen.getByText("Ana Silva")).toBeInTheDocument();
  });
});
