import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { servidor } from "./servidor";

describe("servidor de teste", () => {
  it("responde pela própria origem no prefixo da API", async () => {
    servidor.use(
      http.get("/api-seed/IES", () =>
        HttpResponse.json({ content: [{ id: 1, nome: "Universidade de Brasília" }] }),
      ),
    );

    const resposta = await fetch("/api-seed/IES");

    expect(resposta.status).toBe(200);
    expect(await resposta.json()).toEqual({
      content: [{ id: 1, nome: "Universidade de Brasília" }],
    });
  });

  it("recusa chamada sem resposta combinada no teste", async () => {
    await expect(fetch("/api-seed/sem-handler")).rejects.toThrow(TypeError);
  });
});
