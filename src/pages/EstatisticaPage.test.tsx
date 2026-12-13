import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { gravarPendente } from "@/lib/registro/pendentes";
import { abrirNaConta } from "@/test/conta";
import { historicoNaApi, registroDe } from "@/test/historico";

const ESTATISTICA = "/app/estudante/estatistica";

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-08T15:00:00Z") });
});

afterEach(() => {
  vi.useRealTimers();
});

const SEMANA = [
  registroDe(3, "2026-12-08", { secaoBemEstar: 4, secaoHidratacao: 2, secaoSono: 3 }, "Dia bom"),
  registroDe(2, "2026-12-06", { secaoBemEstar: 4, secaoHidratacao: 5 }),
  registroDe(1, "2026-12-03", { secaoBemEstar: 1 }),
];

async function contagem() {
  return screen.findByRole("list", { name: "Dias em cada carinha" });
}

describe("estatística da seção (RF-1 a RF-9)", () => {
  it("abre no Bem-estar geral, em 7 dias, com o gráfico e a contagem", async () => {
    abrirNaConta(ESTATISTICA, "estudante", historicoNaApi(SEMANA));
    expect(
      await screen.findByRole("heading", { level: 1, name: "Estatística" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Seção")).toHaveDisplayValue("Bem-estar geral");
    expect(screen.getByRole("button", { name: "7 dias" })).toHaveAttribute("aria-pressed", "true");
    expect(
      await screen.findByRole("heading", { name: "Bem-estar geral por dia" }),
    ).toBeInTheDocument();
    const lista = await contagem();
    expect(within(lista).getByText("Bom").closest("li")).toHaveTextContent("2");
    expect(within(lista).getByText("Muito ruim").closest("li")).toHaveTextContent("1");
    expect(screen.getByText("3 dias avaliados")).toBeInTheDocument();
  });

  it("trocar a seção muda o gráfico e a contagem", async () => {
    abrirNaConta(ESTATISTICA, "estudante", historicoNaApi(SEMANA));
    await contagem();
    await userEvent.setup().selectOptions(screen.getByLabelText("Seção"), "Hidratação");
    expect(await screen.findByRole("heading", { name: "Hidratação por dia" })).toBeInTheDocument();
    expect(screen.getByText("2 dias avaliados")).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "Média de hidratação de 5,0 em 06/12 a 2,0 em 08/12" }),
    ).toBeInTheDocument();
  });

  it("30 dias continua por dia e 100 dias é por semana", async () => {
    abrirNaConta(ESTATISTICA, "estudante", historicoNaApi(SEMANA));
    await contagem();
    const usuario = userEvent.setup();
    await usuario.click(screen.getByRole("button", { name: "30 dias" }));
    expect(
      await screen.findByRole("heading", { name: "Bem-estar geral por dia" }),
    ).toBeInTheDocument();
    await usuario.click(screen.getByRole("button", { name: "100 dias" }));
    expect(
      await screen.findByRole("heading", { name: "Bem-estar geral por semana" }),
    ).toBeInTheDocument();
  });

  it("sem nota da seção no período, avisa em vez do gráfico", async () => {
    abrirNaConta(ESTATISTICA, "estudante", historicoNaApi(SEMANA));
    await contagem();
    await userEvent.setup().selectOptions(screen.getByLabelText("Seção"), "Lazer e recreação");
    expect(
      await screen.findByText("Nenhuma nota de lazer e recreação nesses dias."),
    ).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /por dia/ })).not.toBeInTheDocument();
  });

  it("o leitor de tela recebe os números do gráfico em tabela", async () => {
    abrirNaConta(ESTATISTICA, "estudante", historicoNaApi(SEMANA));
    const tabela = await screen.findByRole("table", { name: "Bem-estar geral por dia" });
    expect(within(tabela).getByText("08/12")).toBeInTheDocument();
    expect(within(tabela).getAllByText("4,0 · Bom")).toHaveLength(2);
    expect(within(tabela).queryByText("Registros")).not.toBeInTheDocument();
  });
});

describe("média por seção da estudante (ajuste de 13/12)", () => {
  it("mostra a média de cada seção com os dados dela, do Bem-estar geral à de pior média", async () => {
    abrirNaConta(ESTATISTICA, "estudante", historicoNaApi(SEMANA));
    const bloco = await screen.findByRole("region", { name: "Média por seção" });
    expect(within(bloco).getByRole("region", { name: "Bem-estar geral" })).toHaveTextContent(
      "3,0 · Regularem 3 registros",
    );
    expect(within(bloco).getByRole("listitem", { name: "Sono e descanso" })).toHaveTextContent(
      "3,0 · Regularem 1 registro",
    );
    expect(within(bloco).getByRole("listitem", { name: "Hidratação" })).toHaveTextContent(
      "3,5 · Bomem 2 registros",
    );
    const nomes = within(bloco)
      .getAllByRole("listitem")
      .map((item) => item.getAttribute("aria-label"));
    expect(nomes.slice(0, 2)).toEqual(["Sono e descanso", "Hidratação"]);
    expect(within(bloco).getByRole("listitem", { name: "Alimentação" })).toHaveTextContent(
      "Sem notas no período",
    );
  });

  it("sem nenhuma nota no período, não mostra o bloco", async () => {
    abrirNaConta(ESTATISTICA, "estudante", historicoNaApi([]));
    expect(await screen.findByText(/Nenhuma nota/)).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Média por seção" })).not.toBeInTheDocument();
  });
});

describe("Meus registros (RF-10 a RF-14)", () => {
  it("mostra 20 por vez e Carregar mais traz o resto", async () => {
    const muitos = Array.from({ length: 25 }, (_, indice) => {
      const dia = new Date(Date.UTC(2026, 11, 8 - indice)).toISOString().slice(0, 10);
      return registroDe(100 + indice, dia, { secaoBemEstar: 3 });
    });
    abrirNaConta(ESTATISTICA, "estudante", historicoNaApi(muitos));
    const lista = await screen.findByRole("list", { name: "Meus registros" });
    await waitFor(() => expect(within(lista).getAllByRole("listitem")).toHaveLength(20));
    await userEvent.setup().click(screen.getByRole("button", { name: "Carregar mais" }));
    await waitFor(() => expect(within(lista).getAllByRole("listitem")).toHaveLength(25));
    expect(screen.queryByRole("button", { name: "Carregar mais" })).not.toBeInTheDocument();
  });

  it("cada item tem a data, o Bem-estar geral, as seções e a anotação; hoje leva ao Registro", async () => {
    abrirNaConta(ESTATISTICA, "estudante", historicoNaApi(SEMANA));
    const lista = await screen.findByRole("list", { name: "Meus registros" });
    const [hoje, passado] = await within(lista).findAllByRole("link");
    expect(hoje).toHaveTextContent("Terça-feira, 08/12/2026");
    expect(hoje).toHaveTextContent("Bem-estar geral: Bom");
    expect(hoje).toHaveTextContent("3 de 15 seções");
    expect(hoje).toHaveTextContent("Com anotação");
    expect(hoje).toHaveAttribute("href", "/app/estudante/registro");
    expect(passado).toHaveTextContent("Domingo, 06/12/2026");
    expect(passado).not.toHaveTextContent("Com anotação");
    expect(passado).toHaveAttribute("href", "/app/estudante/estatistica/registros/2");
  });

  it("sem Bem-estar geral, diz sem nota", async () => {
    abrirNaConta(
      ESTATISTICA,
      "estudante",
      historicoNaApi([registroDe(9, "2026-12-01", { secaoSono: 2 })]),
    );
    const lista = await screen.findByRole("list", { name: "Meus registros" });
    expect(await within(lista).findByRole("link")).toHaveTextContent("Bem-estar geral sem nota");
  });

  it("o guardado sem internet fica no topo com o selo e fora da estatística", async () => {
    gravarPendente("ana.silva", { data: "2026-12-08", notas: { secaoBemEstar: 5 }, anotacao: "" });
    abrirNaConta(ESTATISTICA, "estudante", historicoNaApi(SEMANA));
    const lista = await screen.findByRole("list", { name: "Meus registros" });
    await waitFor(() => expect(within(lista).getAllByRole("listitem")).toHaveLength(3));
    const [primeiro] = within(lista).getAllByRole("link");
    expect(primeiro).toHaveTextContent("Aguardando envio");
    expect(primeiro).toHaveTextContent("Bem-estar geral: Muito bom");
    expect(primeiro).toHaveAttribute("href", "/app/estudante/registro");
    expect(
      within(await contagem())
        .getByText("Muito bom")
        .closest("li"),
    ).toHaveTextContent("0");
  });

  it("sem internet, o guardado aparece e a lista pede para tentar de novo", async () => {
    gravarPendente("ana.silva", { data: "2026-12-08", notas: { secaoBemEstar: 5 }, anotacao: "" });
    abrirNaConta(ESTATISTICA, "estudante", historicoNaApi(SEMANA, { lista: true, periodo: true }));
    expect(
      await screen.findByText("Não foi possível carregar seus registros."),
    ).toBeInTheDocument();
    const lista = screen.getByRole("list", { name: "Meus registros" });
    expect(within(lista).getByRole("link")).toHaveTextContent("Aguardando envio");
  });

  it("sem nenhum registro, oferece registrar hoje", async () => {
    abrirNaConta(ESTATISTICA, "estudante", historicoNaApi([]));
    expect(await screen.findByText("Você ainda não tem registros.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Registrar hoje" })).toHaveAttribute(
      "href",
      "/app/estudante/registro",
    );
  });

  it("se a lista falhar, a estatística continua", async () => {
    abrirNaConta(ESTATISTICA, "estudante", historicoNaApi(SEMANA, { lista: true }));
    expect(
      await screen.findByText("Não foi possível carregar seus registros."),
    ).toBeInTheDocument();
    expect(await contagem()).toBeInTheDocument();
  });

  it("sem conexão, as duas partes oferecem tentar de novo", async () => {
    abrirNaConta(ESTATISTICA, "estudante", historicoNaApi(SEMANA, { lista: true, periodo: true }));
    expect(
      await screen.findByText("Não foi possível carregar seus registros."),
    ).toBeInTheDocument();
    expect(await screen.findByText("Não foi possível carregar a estatística.")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Tentar de novo" })).toHaveLength(2);
  });
});
