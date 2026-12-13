import { describe, expect, it } from "vitest";
import { ErroDaFoto, medidasReduzidas, reduzirFoto } from "./foto";

describe("medidasReduzidas", () => {
  it("limita o lado maior a 1080 px e mantém a proporção", () => {
    expect(medidasReduzidas(4032, 3024)).toEqual({ largura: 1080, altura: 810 });
    expect(medidasReduzidas(3000, 4000)).toEqual({ largura: 810, altura: 1080 });
  });

  it("não aumenta foto pequena", () => {
    expect(medidasReduzidas(800, 600)).toEqual({ largura: 800, altura: 600 });
  });
});

describe("reduzirFoto", () => {
  it("recusa arquivo que não é imagem", async () => {
    await expect(reduzirFoto(new Blob(["x"], { type: "application/pdf" }))).rejects.toThrow(
      new ErroDaFoto("Escolha uma imagem."),
    );
  });
});
