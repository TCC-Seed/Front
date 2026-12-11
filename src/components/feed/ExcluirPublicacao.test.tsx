import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";
import { servidor } from "@/test/servidor";
import ExcluirPublicacao from "./ExcluirPublicacao";

const publicacao = {
  id: 8,
  titulo: "Acolhimento no campus",
  descricao: "Atividade aberta.",
  dataPublicacao: "2026-12-01",
  categorias: ["BEM_ESTAR"],
};

function montar() {
  const cliente = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  const aoExcluir = vi.fn<() => void>();
  render(
    <QueryClientProvider client={cliente}>
      <ExcluirPublicacao publicacao={publicacao} username="funcionario" aoExcluir={aoExcluir} />
    </QueryClientProvider>,
  );
  return { aoExcluir };
}

describe("exclusão de publicação", () => {
  it("pede confirmação e notifica após excluir com sucesso", async () => {
    let metodo = "";
    servidor.use(
      http.delete("/api-seed/publicacoes/8", ({ request }) => {
        metodo = request.method;
        return new HttpResponse(null, { status: 204 });
      }),
    );
    const { aoExcluir } = montar();

    fireEvent.click(screen.getByRole("button", { name: "Excluir Acolhimento no campus" }));
    expect(screen.getByRole("dialog", { name: "Excluir a publicação?" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Excluir" }));

    expect(
      await screen.findByRole("button", { name: "Excluir Acolhimento no campus" }),
    ).toBeInTheDocument();
    expect(metodo).toBe("DELETE");
    expect(aoExcluir).toHaveBeenCalledOnce();
  });

  it("explica que não foi possível excluir quando a rede falha", async () => {
    servidor.use(http.delete("/api-seed/publicacoes/8", () => HttpResponse.error()));
    montar();
    fireEvent.click(screen.getByRole("button", { name: "Excluir Acolhimento no campus" }));
    fireEvent.click(screen.getByRole("button", { name: "Excluir" }));

    expect(await screen.findByText("Sem conexão. Conecte-se para excluir.")).toBeInTheDocument();
  });

  it("usa mensagem genérica para erro que não é de rede", async () => {
    servidor.use(
      http.delete("/api-seed/publicacoes/8", () =>
        HttpResponse.json({ mensagem: "erro" }, { status: 500 }),
      ),
    );
    montar();
    fireEvent.click(screen.getByRole("button", { name: "Excluir Acolhimento no campus" }));
    fireEvent.click(screen.getByRole("button", { name: "Excluir" }));

    expect(
      await screen.findByText("Não foi possível excluir agora. Tente de novo."),
    ).toBeInTheDocument();
  });
});
