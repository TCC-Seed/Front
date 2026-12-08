import { afterEach, describe, expect, it, vi } from "vitest";
import { SECOES } from "./secoes";
import type { Nota, Notas, Pendente } from "./tipos";
import {
  EVENTO_DOS_PENDENTES,
  apagarPendente,
  apagarPendentes,
  chaveDosPendentes,
  gravarPendente,
  lerPendentes,
  renomearPendentes,
} from "./pendentes";

function notasCom(nota: Nota): Notas {
  return Object.fromEntries(SECOES.map(({ campo }) => [campo, nota]));
}

function semNotaAlemDe(notas: Notas): Notas {
  return { ...Object.fromEntries(SECOES.map(({ campo }) => [campo, null])), ...notas };
}

function pendente(data: string, nota: Nota = 3, anotacao = ""): Pendente {
  return { data, notas: notasCom(nota), anotacao };
}

afterEach(() => vi.restoreAllMocks());

describe("pendentes do registro", () => {
  it("guarda e lê o pendente do dia", () => {
    expect(gravarPendente("ana", pendente("2026-12-07", 4, "Dia bom"))).toBe(true);
    expect(lerPendentes("ana")).toEqual([pendente("2026-12-07", 4, "Dia bom")]);
  });

  it("começa vazio", () => {
    expect(lerPendentes("ana")).toEqual([]);
  });

  it("guarda um só por dia: o último substitui o anterior", () => {
    gravarPendente("ana", pendente("2026-12-07", 2));
    gravarPendente("ana", pendente("2026-12-07", 5));
    expect(lerPendentes("ana")).toEqual([pendente("2026-12-07", 5)]);
  });

  it("devolve os dias em ordem crescente", () => {
    gravarPendente("ana", pendente("2026-12-07"));
    gravarPendente("ana", pendente("2026-12-06"));
    expect(lerPendentes("ana").map(({ data }) => data)).toEqual(["2026-12-06", "2026-12-07"]);
  });

  it("não mostra o pendente de uma conta para outra", () => {
    gravarPendente("ana", pendente("2026-12-07"));
    expect(lerPendentes("bia")).toEqual([]);
  });

  it("apaga todos os da conta e só dela", () => {
    gravarPendente("ana", pendente("2026-12-07"));
    gravarPendente("bia", pendente("2026-12-07"));
    apagarPendentes("ana");
    expect(lerPendentes("ana")).toEqual([]);
    expect(lerPendentes("bia")).toHaveLength(1);
  });

  it("apaga só o dia pedido", () => {
    gravarPendente("ana", pendente("2026-12-07"));
    gravarPendente("ana", pendente("2026-12-06"));
    apagarPendente("ana", "2026-12-06");
    expect(lerPendentes("ana").map(({ data }) => data)).toEqual(["2026-12-07"]);
  });

  it("apagar o último dia tira a chave", () => {
    gravarPendente("ana", pendente("2026-12-07"));
    apagarPendente("ana", "2026-12-07");
    expect(localStorage.getItem(chaveDosPendentes("ana"))).toBeNull();
  });

  it("ignora o texto que não é JSON", () => {
    localStorage.setItem(chaveDosPendentes("ana"), "{x");
    expect(lerPendentes("ana")).toEqual([]);
  });

  it("descarta as entradas inválidas e mantém as boas", () => {
    localStorage.setItem(
      chaveDosPendentes("ana"),
      JSON.stringify({
        "2026-12-07": { notas: notasCom(4), anotacao: "" },
        "2026-12-06": { notas: { ...notasCom(3), secaoSono: 6 }, anotacao: "" },
        "2026-12-05": { notas: { ...notasCom(3), secaoSono: 0 }, anotacao: "" },
        "2026-12-04": { notas: { ...notasCom(3), secaoSono: 2.5 }, anotacao: "" },
        "2026-12-03": { notas: { ...notasCom(3), secaoSono: "4" }, anotacao: "" },
        "2026-12-01": { notas: "4", anotacao: "" },
        "2026-12-02": { notas: notasCom(3), anotacao: 7 },
        "07/12": { notas: notasCom(3), anotacao: "" },
      }),
    );
    expect(lerPendentes("ana")).toEqual([pendente("2026-12-07", 4)]);
  });

  it("aceita seção pulada (null) e não tocada (ausente), e devolve as 15 com null", () => {
    localStorage.setItem(
      chaveDosPendentes("ana"),
      JSON.stringify({
        "2026-12-08": { notas: { secaoBemEstar: 4, secaoSono: null, secaoLazer: 2 }, anotacao: "" },
      }),
    );
    expect(lerPendentes("ana")).toEqual([
      {
        data: "2026-12-08",
        notas: semNotaAlemDe({ secaoBemEstar: 4, secaoLazer: 2 }),
        anotacao: "",
      },
    ]);
  });

  it("aceita o pendente de antes do Bem-estar geral (14 notas), com ele null", () => {
    const { secaoBemEstar: _semBemEstar, ...quatorze } = notasCom(3);
    localStorage.setItem(
      chaveDosPendentes("ana"),
      JSON.stringify({ "2026-12-08": { notas: quatorze, anotacao: "Antigo" } }),
    );
    expect(lerPendentes("ana")).toEqual([
      { data: "2026-12-08", notas: { ...notasCom(3), secaoBemEstar: null }, anotacao: "Antigo" },
    ]);
  });

  it("ignora o valor guardado que não é objeto", () => {
    localStorage.setItem(chaveDosPendentes("ana"), "[1,2]");
    expect(lerPendentes("ana")).toEqual([]);
  });

  it("devolve false, sem lançar, quando o armazenamento recusa", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("cheio", "QuotaExceededError");
    });
    expect(gravarPendente("ana", pendente("2026-12-07"))).toBe(false);
  });

  it("avisa a cada gravação e exclusão", () => {
    const ouvinte = vi.fn<() => void>();
    window.addEventListener(EVENTO_DOS_PENDENTES, ouvinte);
    gravarPendente("ana", pendente("2026-12-07"));
    apagarPendente("ana", "2026-12-07");
    gravarPendente("ana", pendente("2026-12-07"));
    apagarPendentes("ana");
    window.removeEventListener(EVENTO_DOS_PENDENTES, ouvinte);
    expect(ouvinte).toHaveBeenCalledTimes(4);
  });
});

describe("renomearPendentes", () => {
  afterEach(() => localStorage.clear());

  it("move os pendentes para o usuário novo e avisa", () => {
    gravarPendente("ana", pendente("2026-12-07"));
    const ouvinte = vi.fn<() => void>();
    window.addEventListener(EVENTO_DOS_PENDENTES, ouvinte);
    renomearPendentes("ana", "ana2");
    window.removeEventListener(EVENTO_DOS_PENDENTES, ouvinte);
    expect(lerPendentes("ana2")).toEqual([pendente("2026-12-07")]);
    expect(localStorage.getItem(chaveDosPendentes("ana"))).toBeNull();
    expect(ouvinte).toHaveBeenCalled();
  });

  it("soma com o que o usuário novo já tinha", () => {
    gravarPendente("ana", pendente("2026-12-07", 4));
    gravarPendente("ana2", pendente("2026-12-06", 2));
    renomearPendentes("ana", "ana2");
    expect(lerPendentes("ana2")).toEqual([pendente("2026-12-06", 2), pendente("2026-12-07", 4)]);
  });

  it("sem pendentes não faz nada", () => {
    const ouvinte = vi.fn<() => void>();
    window.addEventListener(EVENTO_DOS_PENDENTES, ouvinte);
    renomearPendentes("ana", "ana2");
    window.removeEventListener(EVENTO_DOS_PENDENTES, ouvinte);
    expect(ouvinte).not.toHaveBeenCalled();
    expect(localStorage.getItem(chaveDosPendentes("ana2"))).toBeNull();
  });
});
