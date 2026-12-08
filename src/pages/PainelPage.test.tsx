import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { delay, http, HttpResponse } from "msw";
import { createMemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AppMontado, { criarApp } from "@/app/criarApp";
import type { AnotacaoRecebida, RespostaDoPainel } from "@/lib/painel/resumo";
import { SECOES } from "@/lib/registro/secoes";
import type { CampoDaSecao, Nota } from "@/lib/registro/tipos";
import { servidor } from "@/test/servidor";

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
    resposta(TOKENS[2] ?? "", "2026-12-07", { secaoBemEstar: 5, secaoSono: 2, secaoHidratacao: 1 }),
    resposta(TOKENS[0] ?? "", "2026-12-03", { secaoBemEstar: 2 }),
  ];
}

async function escolherPeriodo(usuario: ReturnType<typeof userEvent.setup>, rotulo: string) {
  await usuario.click(await screen.findByRole("button", { name: rotulo }));
  await waitFor(() =>
    expect(screen.getByRole("button", { name: rotulo })).toHaveAttribute("aria-pressed", "true"),
  );
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-08T15:00:00Z") });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("painel do funcionário", { timeout: 15_000 }, () => {
  it("tem 1 dia, 7 dias e 100 dias, e abre em 1 dia, só com hoje e sem gráfico", async () => {
    const { periodos } = abrirPainel({ respostas: tresEstudantes() });

    expect(await screen.findByRole("heading", { name: "Painel" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "1 dia" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "7 dias" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "100 dias" })).toBeInTheDocument();
    await waitFor(() => expect(periodos).toContain("2026-12-08..2026-12-08"));
    expect(await screen.findByRole("list", { name: "Resumo do período" })).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("mostra as contagens e as médias por seção", async () => {
    const { usuario } = abrirPainel({ respostas: tresEstudantes() });
    await escolherPeriodo(usuario, "7 dias");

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

  it("põe as outras seções da pior média para a melhor, depois do Bem-estar geral", async () => {
    const { usuario } = abrirPainel({ respostas: tresEstudantes() });
    await escolherPeriodo(usuario, "7 dias");

    const secoes = within(
      await screen.findByRole("region", { name: "Média por seção" }),
    ).getAllByRole("listitem");
    expect(secoes[0]).toHaveAccessibleName("Hidratação");
    expect(secoes[1]).toHaveAccessibleName("Sono e descanso");
  });

  it("mostra o gráfico do bem-estar geral com o resumo em texto", async () => {
    const { usuario } = abrirPainel({ respostas: tresEstudantes() });
    await escolherPeriodo(usuario, "7 dias");

    expect(
      await screen.findByRole("img", {
        name: "Média do bem-estar geral de 2,0 em 03/12 a 4,0 em 08/12",
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Bem-estar geral por dia" })).toBeInTheDocument();
  });

  it("mostra cada dia pelo controle do gráfico e na tabela", async () => {
    const { usuario } = abrirPainel({ respostas: tresEstudantes() });
    await escolherPeriodo(usuario, "7 dias");
    const dia = await screen.findByRole("slider", {
      name: "Escolha um dia do gráfico do bem-estar geral",
    });

    expect(dia).toHaveAttribute("max", "6");

    fireEvent.change(dia, { target: { value: "5" } });
    expect(screen.getByText("07/12 · 4,0 · Bom · 2 registros")).toBeInTheDocument();
    fireEvent.change(dia, { target: { value: "6" } });
    expect(screen.getByText("08/12 · 4,0 · Bom · 1 registro")).toBeInTheDocument();
    dia.focus();
    await usuario.keyboard("{Escape}");
    expect(screen.getByText("Toque no gráfico para ver cada dia.")).toBeInTheDocument();

    const tabela = screen.getByRole("table", { name: "Bem-estar geral por dia" });
    expect(within(tabela).getAllByRole("row")).toHaveLength(4);
  });

  it("em 100 dias, mostra o bem-estar geral por semana, com a lista das semanas", async () => {
    const { periodos, usuario } = abrirPainel({
      respostas: [
        ...tresEstudantes(),
        resposta(TOKENS[1] ?? "", "2026-11-20", { secaoBemEstar: 1 }),
      ],
    });
    await escolherPeriodo(usuario, "100 dias");

    await waitFor(() => expect(periodos).toContain("2026-08-31..2026-12-08"));
    expect(
      await screen.findByRole("heading", { name: "Bem-estar geral por semana" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("slider", { name: "Escolha uma semana do gráfico do bem-estar geral" }),
    ).toHaveAttribute("max", "14");
    const linhas = within(
      screen.getByRole("table", { name: "Bem-estar geral por semana" }),
    ).getAllByRole("row");
    expect(linhas).toHaveLength(3);
    expect(linhas[1]).toHaveTextContent("18/11 a 24/11");
    expect(linhas[1]).toHaveTextContent("1,0 · Muito ruim");
    expect(linhas[2]).toHaveTextContent("02/12 a 08/12");
    expect(linhas[2]).toHaveTextContent("3,5 · Bom");
  });

  it("troca o período e atualiza o painel inteiro", async () => {
    const { periodos, usuario } = abrirPainel({ respostas: tresEstudantes() });
    const contagem = await screen.findByRole("list", { name: "Resumo do período" });
    expect(within(contagem).getAllByText("1")).toHaveLength(2);

    await escolherPeriodo(usuario, "7 dias");

    await waitFor(() => expect(periodos).toContain("2026-12-02..2026-12-08"));
    const novaContagem = await screen.findByRole("list", { name: "Resumo do período" });
    await waitFor(() => expect(within(novaContagem).getByText("4")).toBeInTheDocument());
    expect(within(novaContagem).getByText("3")).toBeInTheDocument();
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
    expect(screen.getByRole("button", { name: "100 dias" })).toBeInTheDocument();
  });

  it("mostra o erro e tenta de novo", async () => {
    let falhar = true;
    const { usuario } = abrirPainel({
      respostaDasRespostas: () =>
        falhar ? new HttpResponse(null, { status: 500 }) : pagina(tresEstudantes()),
    });

    expect(await screen.findByText("Não foi possível carregar o painel.")).toBeInTheDocument();
    falhar = false;
    await usuario.click(screen.getByRole("button", { name: "Tentar de novo" }));

    expect(await screen.findByRole("list", { name: "Resumo do período" })).toBeInTheDocument();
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
