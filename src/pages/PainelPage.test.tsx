import { configure, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { delay, http, HttpResponse } from "msw";
import { createMemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AppMontado, { criarApp } from "@/app/criarApp";
import type { AnotacaoRecebida, RespostaDoPainel } from "@/lib/painel/resumo";
import { SECOES } from "@/lib/registro/secoes";
import type { CampoDaSecao, Nota } from "@/lib/registro/tipos";
import { servidor } from "@/test/servidor";

configure({ asyncUtilTimeout: 5000 });

const RESPOSTAS = "/api-seed/funcionario/formularios-base/respostas";
const ANOTACOES = `${RESPOSTAS}/anotacoes`;
const POUCOS =
  "Ainda há poucos estudantes neste período para mostrar as médias sem identificar alguém.";

const TOKENS = [
  "aaaa1111-0000-4000-8000-000000000001",
  "bbbb2222-0000-4000-8000-000000000002",
  "cccc3333-0000-4000-8000-000000000003",
];

let proximoId = 1;

function resposta(
  token: string,
  dataPreenchimento: string,
  notas: Partial<Record<CampoDaSecao, Nota | null>> = {},
): RespostaDoPainel {
  const vazias = Object.fromEntries(SECOES.map(({ campo }) => [campo, null])) as Record<
    CampoDaSecao,
    Nota | null
  >;
  return { ...vazias, secaoBemEstar: 3, ...notas, id: proximoId++, token, dataPreenchimento };
}

function anotacao(token: string, dataPreenchimento: string, texto: string | null) {
  return { id: proximoId++, token, dataPreenchimento, anotacao: texto } satisfies AnotacaoRecebida;
}

function pagina<T>(content: T[]) {
  return HttpResponse.json({
    content,
    page: 0,
    size: 100,
    totalElements: content.length,
    totalPages: content.length === 0 ? 0 : 1,
  });
}

function abrirPainel({
  respostas = [] as RespostaDoPainel[],
  anotacoes = [] as AnotacaoRecebida[],
  respostaDasRespostas,
}: {
  respostas?: RespostaDoPainel[];
  anotacoes?: AnotacaoRecebida[];
  respostaDasRespostas?: () => Response | Promise<Response>;
} = {}) {
  const periodos: string[] = [];
  servidor.use(
    http.get("/api-seed/funcionario", () => HttpResponse.json({ username: "rh.unb" })),
    http.get(RESPOSTAS, ({ request }) => {
      const consulta = new URL(request.url).searchParams;
      periodos.push(`${consulta.get("dataInicio")}..${consulta.get("dataFim")}`);
      if (respostaDasRespostas) return respostaDasRespostas();
      const inicio = consulta.get("dataInicio") ?? "";
      return pagina(respostas.filter(({ dataPreenchimento }) => dataPreenchimento >= inicio));
    }),
    http.get(ANOTACOES, ({ request }) => {
      const inicio = new URL(request.url).searchParams.get("dataInicio") ?? "";
      return pagina(anotacoes.filter(({ dataPreenchimento }) => dataPreenchimento >= inicio));
    }),
    http.get("/api-seed/*", () => new HttpResponse(null, { status: 401 })),
  );
  const app = criarApp({
    criarRoteador: (rotas) =>
      createMemoryRouter(rotas, { initialEntries: ["/app/funcionario/painel"] }),
    atrasoEntreTentativas: 0,
  });
  render(<AppMontado {...app} />);
  return { periodos, usuario: userEvent.setup({ delay: null }) };
}

function tresEstudantes() {
  return [
    resposta(TOKENS[0] ?? "", "2026-12-08", { secaoBemEstar: 4, secaoSono: 5 }),
    resposta(TOKENS[1] ?? "", "2026-12-07", { secaoBemEstar: 3, secaoSono: null }),
    resposta(TOKENS[2] ?? "", "2026-12-07", { secaoBemEstar: 5, secaoSono: 2 }),
    resposta(TOKENS[0] ?? "", "2026-11-20", { secaoBemEstar: 2 }),
  ];
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-08T15:00:00Z") });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("painel do funcionário", { timeout: 15_000 }, () => {
  it("abre em 30 dias, terminando hoje", async () => {
    const { periodos } = abrirPainel({ respostas: tresEstudantes() });

    expect(await screen.findByRole("heading", { name: "Painel" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "30 dias" })).toHaveAttribute("aria-pressed", "true");
    await waitFor(() => expect(periodos).toContain("2026-11-09..2026-12-08"));
  });

  it("mostra as contagens e as médias por seção", async () => {
    abrirPainel({ respostas: tresEstudantes() });

    const contagem = await screen.findByRole("list", { name: "Resumo do período" });
    expect(within(contagem).getByText("4")).toBeInTheDocument();
    expect(within(contagem).getByText("Registros")).toBeInTheDocument();
    expect(within(contagem).getByText("3")).toBeInTheDocument();
    expect(within(contagem).getByText("Estudantes")).toBeInTheDocument();

    const bemEstar = screen.getByRole("region", { name: "Bem-estar geral" });
    expect(within(bemEstar).getByText("3,5 · Bom")).toBeInTheDocument();
    expect(within(bemEstar).getByText("em 4 registros")).toBeInTheDocument();

    const sono = screen.getByRole("listitem", { name: "Sono e descanso" });
    expect(within(sono).getByText("3,5 · Bom")).toBeInTheDocument();
    expect(within(sono).getByText("em 2 registros")).toBeInTheDocument();

    const lazer = screen.getByRole("listitem", { name: "Lazer e recreação" });
    expect(within(lazer).getByText("Sem notas no período")).toBeInTheDocument();
  });

  it("mostra o gráfico do bem-estar geral com o resumo em texto", async () => {
    abrirPainel({ respostas: tresEstudantes() });

    expect(
      await screen.findByRole("img", {
        name: "Média do bem-estar geral de 2,0 em 20/11 a 4,0 em 08/12",
      }),
    ).toBeInTheDocument();
  });

  it("mostra cada dia pelo controle do gráfico e na tabela", async () => {
    const { usuario } = abrirPainel({ respostas: tresEstudantes() });
    const dia = await screen.findByRole("slider", {
      name: "Escolha um dia do gráfico do bem-estar geral",
    });

    expect(dia).toHaveAttribute("max", "29");

    fireEvent.change(dia, { target: { value: "28" } });
    expect(screen.getByText("07/12 · 4,0 · Bom · 2 registros")).toBeInTheDocument();
    fireEvent.change(dia, { target: { value: "29" } });
    expect(screen.getByText("08/12 · 4,0 · Bom · 1 registro")).toBeInTheDocument();
    dia.focus();
    await usuario.keyboard("{Escape}");
    expect(screen.getByText("Toque no gráfico para ver cada dia.")).toBeInTheDocument();

    const tabela = screen.getByRole("table");
    expect(within(tabela).getAllByRole("row")).toHaveLength(4);
  });

  it("troca o período e atualiza o painel inteiro", async () => {
    const { periodos, usuario } = abrirPainel({ respostas: tresEstudantes() });
    await screen.findByRole("region", { name: "Bem-estar geral" });

    await usuario.click(screen.getByRole("button", { name: "7 dias" }));

    await waitFor(() => expect(periodos).toContain("2026-12-02..2026-12-08"));
    const contagem = await screen.findByRole("list", { name: "Resumo do período" });
    await waitFor(() => expect(within(contagem).getAllByText("3")).toHaveLength(2));
    expect(screen.getByRole("button", { name: "7 dias" })).toHaveAttribute("aria-pressed", "true");
  });

  it("esconde médias e gráfico com menos de 3 estudantes", async () => {
    abrirPainel({
      respostas: [
        resposta(TOKENS[0] ?? "", "2026-12-08"),
        resposta(TOKENS[1] ?? "", "2026-12-07"),
        resposta(TOKENS[1] ?? "", "2026-12-06"),
      ],
      anotacoes: [anotacao(TOKENS[0] ?? "", "2026-12-08", "semana de provas")],
    });

    expect(await screen.findByText(POUCOS)).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Resumo do período" })).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Bem-estar geral" })).not.toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getByText("semana de provas")).toBeInTheDocument();
  });

  it("avisa quando não há registro no período", async () => {
    abrirPainel();

    expect(await screen.findByText("Nenhum registro neste período.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "90 dias" })).toBeInTheDocument();
  });

  it("mostra o erro e tenta de novo", async () => {
    let falhar = true;
    abrirPainel({
      respostaDasRespostas: () =>
        falhar ? new HttpResponse(null, { status: 500 }) : pagina(tresEstudantes()),
    });

    expect(await screen.findByText("Não foi possível carregar o painel.")).toBeInTheDocument();
    falhar = false;
    await userEvent
      .setup({ delay: null })
      .click(screen.getByRole("button", { name: "Tentar de novo" }));

    expect(await screen.findByRole("region", { name: "Bem-estar geral" })).toBeInTheDocument();
  });

  it("mostra o carregamento enquanto busca", async () => {
    abrirPainel({
      respostaDasRespostas: async () => {
        await delay("infinite");
        return pagina([]);
      },
    });

    expect(await screen.findByText("Carregando o painel…")).toBeInTheDocument();
  });
});

describe("anotações do painel", { timeout: 15_000 }, () => {
  it("lista só as que têm texto, com data e código curto", async () => {
    abrirPainel({
      respostas: tresEstudantes(),
      anotacoes: [
        anotacao(TOKENS[0] ?? "", "2026-12-08", "dormi pouco"),
        anotacao(TOKENS[1] ?? "", "2026-12-07", null),
        anotacao(TOKENS[2] ?? "", "2026-12-07", "  "),
      ],
    });

    const lista = await screen.findByRole("list", { name: "Anotações" });
    const itens = within(lista).getAllByRole("listitem");
    expect(itens).toHaveLength(1);
    expect(itens[0]).toHaveTextContent("08/12");
    expect(itens[0]).toHaveTextContent("Estudante AAAA11");
    expect(itens[0]).toHaveTextContent("dormi pouco");
  });

  it("mostra 20 por vez com o Ver mais", async () => {
    const anotacoes = Array.from({ length: 45 }, (_, indice) =>
      anotacao(TOKENS[indice % 3] ?? "", "2026-12-08", `anotação ${indice + 1}`),
    );
    const { usuario } = abrirPainel({ respostas: tresEstudantes(), anotacoes });

    const lista = await screen.findByRole("list", { name: "Anotações" });
    expect(within(lista).getAllByRole("listitem")).toHaveLength(20);

    await usuario.click(screen.getByRole("button", { name: "Ver mais" }));
    expect(within(lista).getAllByRole("listitem")).toHaveLength(40);

    await usuario.click(screen.getByRole("button", { name: "Ver mais" }));
    expect(within(lista).getAllByRole("listitem")).toHaveLength(45);
    expect(screen.queryByRole("button", { name: "Ver mais" })).not.toBeInTheDocument();
  });

  it("avisa quando não há anotação", async () => {
    abrirPainel({ respostas: tresEstudantes() });

    expect(await screen.findByText("Nenhuma anotação neste período.")).toBeInTheDocument();
  });
});
