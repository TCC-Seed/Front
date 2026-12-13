import { describe, expect, it } from "vitest";
import { contador, textoDoResultado, validarComunicado } from "./comunicado";

describe("comunicado", () => {
  it("pede assunto e mensagem e respeita os limites", () => {
    expect(validarComunicado({ assunto: " ", corpo: "" })).toEqual({
      assunto: "Informe o assunto.",
      corpo: "Escreva a mensagem.",
    });
    expect(validarComunicado({ assunto: "a".repeat(201), corpo: "b".repeat(10_001) })).toEqual({
      assunto: "Use até 200 caracteres.",
      corpo: "Use até 10.000 caracteres.",
    });
    expect(validarComunicado({ assunto: "a".repeat(200), corpo: "b".repeat(10_000) })).toEqual({});
  });

  it("descreve o resultado do envio", () => {
    expect(textoDoResultado({ destinatarios: 0, enviados: 0, falhas: 0 })).toBe(
      "Sua IES ainda não tem estudantes.",
    );
    expect(textoDoResultado({ destinatarios: 1, enviados: 1, falhas: 0 })).toBe(
      "Enviado para 1 estudante.",
    );
    expect(textoDoResultado({ destinatarios: 1200, enviados: 1200, falhas: 0 })).toBe(
      "Enviado para 1.200 estudantes.",
    );
    expect(textoDoResultado({ destinatarios: 10, enviados: 9, falhas: 1 })).toBe(
      "Enviado para 9 de 10 estudantes. 1 e-mail falhou.",
    );
    expect(textoDoResultado({ destinatarios: 10, enviados: 7, falhas: 3 })).toBe(
      "Enviado para 7 de 10 estudantes. 3 e-mails falharam.",
    );
  });

  it("conta os caracteres da mensagem", () => {
    expect(contador("abc")).toBe("3 de 10.000");
  });
});
