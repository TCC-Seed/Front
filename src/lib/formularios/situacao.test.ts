import { describe, expect, it } from "vitest";
import { aceitaRespostas, erroDoPrazo, situacaoDoPrazo } from "./situacao";

describe("situacaoDoPrazo", () => {
  it("sem prazo e aberto, não mostra nada", () => {
    expect(situacaoDoPrazo({ prazo: null, encerradoEm: null, aceitaRespostas: true })).toBeNull();
    expect(situacaoDoPrazo({})).toBeNull();
  });

  it("com prazo e aberto, mostra até quando", () => {
    expect(situacaoDoPrazo({ prazo: "2026-12-20", aceitaRespostas: true })).toBe(
      "Aceita respostas até 20/12",
    );
  });

  it("encerrado pelo botão mostra o dia", () => {
    expect(
      situacaoDoPrazo({
        prazo: "2026-12-20",
        encerradoEm: "2026-12-13T14:54:01",
        aceitaRespostas: false,
      }),
    ).toBe("Encerrado em 13/12");
  });

  it("prazo vencido mostra o prazo", () => {
    expect(situacaoDoPrazo({ prazo: "2026-12-12", aceitaRespostas: false })).toBe(
      "Prazo encerrado em 12/12",
    );
  });
});

describe("aceitaRespostas", () => {
  it("só é falso quando a API diz", () => {
    expect(aceitaRespostas({})).toBe(true);
    expect(aceitaRespostas({ aceitaRespostas: false })).toBe(false);
  });
});

describe("erroDoPrazo", () => {
  it("aceita vazio, hoje, futuro e o prazo já salvo", () => {
    expect(erroDoPrazo("", "2026-12-13", "")).toBeUndefined();
    expect(erroDoPrazo("2026-12-13", "2026-12-13", "")).toBeUndefined();
    expect(erroDoPrazo("2026-12-30", "2026-12-13", "")).toBeUndefined();
    expect(erroDoPrazo("2026-12-01", "2026-12-13", "2026-12-01")).toBeUndefined();
  });

  it("recusa data passada nova", () => {
    expect(erroDoPrazo("2026-12-12", "2026-12-13", "")).toBe("Escolha hoje ou uma data futura.");
  });
});
