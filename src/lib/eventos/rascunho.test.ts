import { describe, expect, it } from "vitest";
import type { Evento } from "@/lib/api/eventos";
import {
  categoriasForaDasSecoes,
  pedidoDoRascunho,
  RASCUNHO_VAZIO,
  rascunhoDoEvento,
} from "./rascunho";

const EVENTO: Evento = {
  id: 7,
  titulo: "Roda de conversa",
  dataInicio: "2026-12-15",
  horaInicio: "14:00:00",
  dataFim: null,
  link: "https://unb.br",
  descricao: null,
  categorias: ["Sono e descanso", "bem-estar"],
  iesIds: [3],
};

describe("rascunho do evento", () => {
  it("preenche o formulário a partir do evento, com a hora em HH:mm", () => {
    expect(rascunhoDoEvento(EVENTO)).toEqual({
      titulo: "Roda de conversa",
      dataInicio: "2026-12-15",
      dataFim: "",
      horaInicio: "14:00",
      link: "https://unb.br",
      descricao: "",
      secoes: ["Sono e descanso"],
    });
    expect(categoriasForaDasSecoes(EVENTO)).toEqual(["bem-estar"]);
  });

  it("monta o pedido sem espaços, com vazio virando null e as seções na ordem do Registro", () => {
    expect(
      pedidoDoRascunho({
        ...RASCUNHO_VAZIO,
        titulo: "  Palestra  ",
        dataInicio: "2026-12-20",
        link: "  ",
        secoes: ["Sono e descanso", "Bem-estar geral"],
      }),
    ).toEqual({
      titulo: "Palestra",
      dataInicio: "2026-12-20",
      dataFim: null,
      horaInicio: null,
      link: null,
      descricao: null,
      categorias: ["Bem-estar geral", "Sono e descanso"],
    });
  });
});
