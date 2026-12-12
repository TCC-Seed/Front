import { describe, expect, it } from "vitest";
import { nomeDoArquivo } from "./exportacao";

describe("nomeDoArquivo", () => {
  it("usa o nome que o servidor manda", () => {
    expect(nomeDoArquivo('attachment; filename="seed-ies-5-2026-12-12.zip"', "2026-12-12")).toBe(
      "seed-ies-5-2026-12-12.zip",
    );
    expect(nomeDoArquivo("attachment; filename*=UTF-8''seed%20ies.zip", "2026-12-12")).toBe(
      "seed ies.zip",
    );
  });

  it("sem cabeçalho, usa seed e a data", () => {
    expect(nomeDoArquivo(null, "2026-12-12")).toBe("seed-2026-12-12.zip");
  });
});
