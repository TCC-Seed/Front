import { describe, expect, it } from "vitest";
import type { Evento } from "@/lib/api/eventos";
import {
  diasDoEvento,
  eventosPorDia,
  filtrarEventosPorSecao,
  mesDoEndereco,
  MAXIMO_DE_DIAS_DO_EVENTO,
  mesVizinho,
  nomeDoMes,
  proximosEventos,
  semanasDoMes,
} from "./calendario";

function evento(
  id: number,
  dataInicio: string,
  dataFim: string | null = null,
  horaInicio: string | null = null,
): Evento {
  return {
    id,
    titulo: `E${id}`,
    dataInicio,
    dataFim,
    horaInicio,
    link: null,
    descricao: null,
    categorias: [],
    iesIds: [1],
  };
}

describe("semanasDoMes", () => {
  it("começa no domingo e completa as semanas com os meses vizinhos", () => {
    const semanas = semanasDoMes("2026-12");
    expect(semanas).toHaveLength(5);
    expect(semanas[0]?.[0]).toEqual({ data: "2026-11-29", doMes: false });
    expect(semanas[0]?.[2]).toEqual({ data: "2026-12-01", doMes: true });
    expect(semanas[4]?.[6]).toEqual({ data: "2027-01-02", doMes: false });
  });

  it("usa seis semanas quando o mês começa no sábado e tem 31 dias", () => {
    const semanas = semanasDoMes("2026-08");
    expect(semanas).toHaveLength(6);
    expect(semanas[0]?.[6]).toEqual({ data: "2026-08-01", doMes: true });
  });

  it("cabe em quatro semanas num fevereiro que começa no domingo", () => {
    expect(semanasDoMes("2026-02")).toHaveLength(4);
  });
});

describe("mesVizinho e nomeDoMes", () => {
  it("passa de ano nas duas direções", () => {
    expect(mesVizinho("2026-12", 1)).toBe("2027-01");
    expect(mesVizinho("2026-01", -1)).toBe("2025-12");
  });

  it("escreve o mês por extenso com maiúscula", () => {
    expect(nomeDoMes("2026-12")).toBe("Dezembro de 2026");
  });
});

describe("diasDoEvento", () => {
  it("um dia só quando não há fim ou o fim é o mesmo dia", () => {
    expect(diasDoEvento(evento(1, "2026-12-10"))).toEqual(["2026-12-10"]);
    expect(diasDoEvento(evento(1, "2026-12-10", "2026-12-10"))).toEqual(["2026-12-10"]);
  });

  it("todos os dias do intervalo, atravessando o mês", () => {
    expect(diasDoEvento(evento(1, "2026-11-30", "2026-12-02"))).toEqual([
      "2026-11-30",
      "2026-12-01",
      "2026-12-02",
    ]);
  });

  it("para no limite com um intervalo absurdo", () => {
    expect(diasDoEvento(evento(1, "2026-01-01", "2099-01-01"))).toHaveLength(
      MAXIMO_DE_DIAS_DO_EVENTO,
    );
  });
});

describe("eventosPorDia", () => {
  it("põe o evento em cada dia, com os de hora antes dos sem hora", () => {
    const dias = eventosPorDia([
      evento(1, "2026-12-10"),
      evento(2, "2026-12-09", "2026-12-10"),
      evento(3, "2026-12-10", null, "19:30"),
      evento(4, "2026-12-10", null, "08:00"),
    ]);
    expect(dias.get("2026-12-09")?.map(({ id }) => id)).toEqual([2]);
    expect(dias.get("2026-12-10")?.map(({ id }) => id)).toEqual([2, 4, 3, 1]);
  });
});

describe("proximosEventos", () => {
  it("guarda os que terminam hoje ou depois, do mais próximo ao mais distante", () => {
    const lista = [
      evento(1, "2026-12-20"),
      evento(2, "2026-12-01", "2026-12-09"),
      evento(3, "2026-12-08"),
      evento(4, "2026-12-09"),
    ];
    expect(proximosEventos(lista, "2026-12-09").map(({ id }) => id)).toEqual([2, 4, 1]);
  });
});

describe("mesDoEndereco", () => {
  it("aceita AAAA-MM e cai no mês de hoje com valor ausente ou inválido", () => {
    expect(mesDoEndereco("2027-02", "2026-12-09")).toBe("2027-02");
    expect(mesDoEndereco(null, "2026-12-09")).toBe("2026-12");
    expect(mesDoEndereco("2026-13", "2026-12-09")).toBe("2026-12");
    expect(mesDoEndereco("dezembro", "2026-12-09")).toBe("2026-12");
  });
});

describe("filtrarEventosPorSecao", () => {
  it("sem seção devolve todos; com seção, só os que a têm", () => {
    const sono = { ...evento(1, "2026-12-10"), categorias: ["Sono e descanso"] };
    const agua = { ...evento(2, "2026-12-11"), categorias: ["Hidratação"] };
    expect(filtrarEventosPorSecao([sono, agua], null)).toEqual([sono, agua]);
    expect(filtrarEventosPorSecao([sono, agua], "Hidratação")).toEqual([agua]);
  });
});
