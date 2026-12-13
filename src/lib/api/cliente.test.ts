import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";
import { servidor } from "@/test/servidor";
import { api } from "./cliente";
import { ErroApi, ErroDeRede } from "./erros";

type Capturada = { url: URL; metodo: string; cabecalhos: Headers; corpo: string };

function capturar(
  metodo: "get" | "post" | "put" | "patch" | "delete",
  caminho: string,
  resposta: () => Response,
) {
  const capturadas: Capturada[] = [];
  servidor.use(
    http[metodo](caminho, async ({ request }) => {
      capturadas.push({
        url: new URL(request.url),
        metodo: request.method,
        cabecalhos: request.headers,
        corpo: await request.text(),
      });
      return resposta();
    }),
  );
  return capturadas;
}

describe("cliente HTTP", () => {
  it("chama a própria origem com o prefixo /api-seed", async () => {
    const capturadas = capturar("get", "/api-seed/IES", () => HttpResponse.json([{ id: 1 }]));
    await expect(api("/IES")).resolves.toEqual([{ id: 1 }]);
    expect(capturadas).toHaveLength(1);
    expect(capturadas[0].url.origin).toBe(location.origin);
    expect(capturadas[0].url.pathname).toBe("/api-seed/IES");
  });

  it("mantém a consulta do caminho", async () => {
    const capturadas = capturar("get", "/api-seed/feed", () => HttpResponse.json([]));
    await api("/feed?page=0&size=10");
    expect(capturadas[0].url.search).toBe("?page=0&size=10");
  });

  it("recusa caminho que não começa com /", async () => {
    await expect(api("IES")).rejects.toThrow(TypeError);
    await expect(api("https://api.exemplo.com/IES")).rejects.toThrow(TypeError);
  });

  it.each(["GET", "POST", "PUT", "PATCH", "DELETE"] as const)(
    "manda o cookie da sessão num %s",
    async (metodo) => {
      document.cookie = "XSRF-TOKEN=abc; path=/";
      servidor.use(http.all("/api-seed/estudante", () => new HttpResponse(null, { status: 204 })));
      const espiao = vi.spyOn(globalThis, "fetch");
      try {
        await api("/estudante", { metodo });
        expect(espiao).toHaveBeenCalledOnce();
        expect(espiao.mock.calls[0][1]).toMatchObject({ credentials: "include", method: metodo });
      } finally {
        espiao.mockRestore();
      }
    },
  );

  it("copia o XSRF-TOKEN para o cabeçalho num PATCH", async () => {
    document.cookie = "XSRF-TOKEN=abc; path=/";
    const capturadas = capturar("patch", "/api-seed/estudante", () => HttpResponse.json({}));
    await api("/estudante", { metodo: "PATCH", corpo: { nome: "Ana" } });
    expect(capturadas[0].cabecalhos.get("X-XSRF-TOKEN")).toBe("abc");
  });

  it.each(["POST", "PUT", "DELETE"] as const)("copia o XSRF-TOKEN num %s", async (metodo) => {
    document.cookie = "XSRF-TOKEN=abc; path=/";
    const capturadas = capturar(
      metodo.toLowerCase() as "post" | "put" | "delete",
      "/api-seed/funcionario",
      () => new HttpResponse(null, { status: 204 }),
    );
    await api("/funcionario", { metodo });
    expect(capturadas[0].cabecalhos.get("X-XSRF-TOKEN")).toBe("abc");
  });

  it("decodifica o XSRF-TOKEN", async () => {
    document.cookie = "XSRF-TOKEN=a%2Bb; path=/";
    const capturadas = capturar("post", "/api-seed/IES", () => HttpResponse.json({}));
    await api("/IES", { metodo: "POST", corpo: {} });
    expect(capturadas[0].cabecalhos.get("X-XSRF-TOKEN")).toBe("a+b");
  });

  it("usa o valor cru se o XSRF-TOKEN não decodifica", async () => {
    document.cookie = "XSRF-TOKEN=a%E0b; path=/";
    const capturadas = capturar("post", "/api-seed/IES", () => HttpResponse.json({}));
    await api("/IES", { metodo: "POST", corpo: {} });
    expect(capturadas[0].cabecalhos.get("X-XSRF-TOKEN")).toBe("a%E0b");
  });

  it("acha o XSRF-TOKEN entre outros cookies, sem confundir nomes parecidos", async () => {
    document.cookie = "OUTRO-XSRF-TOKEN=errado; path=/";
    document.cookie = "XSRF-TOKEN=certo; path=/";
    document.cookie = "tema=claro; path=/";
    const capturadas = capturar("post", "/api-seed/IES", () => HttpResponse.json({}));
    await api("/IES", { metodo: "POST", corpo: {} });
    expect(capturadas[0].cabecalhos.get("X-XSRF-TOKEN")).toBe("certo");
  });

  it("não confunde o XSRF-TOKEN com um cookie de nome parecido", async () => {
    document.cookie = "OUTRO-XSRF-TOKEN=errado; path=/";
    const capturadas = capturar("post", "/api-seed/IES", () => HttpResponse.json({}));
    await api("/IES", { metodo: "POST", corpo: {} });
    expect(capturadas[0].cabecalhos.has("X-XSRF-TOKEN")).toBe(false);
  });

  it("XSRF-TOKEN vazio não vira cabeçalho", async () => {
    document.cookie = "XSRF-TOKEN=; path=/";
    const capturadas = capturar("post", "/api-seed/IES", () => HttpResponse.json({}));
    await api("/IES", { metodo: "POST", corpo: {} });
    expect(capturadas[0].cabecalhos.has("X-XSRF-TOKEN")).toBe(false);
  });

  it("não manda o CSRF num GET", async () => {
    document.cookie = "XSRF-TOKEN=abc; path=/";
    const capturadas = capturar("get", "/api-seed/estudante", () => HttpResponse.json({}));
    await api("/estudante");
    expect(capturadas[0].cabecalhos.has("X-XSRF-TOKEN")).toBe(false);
  });

  it("se nem a busca do token traz o cookie, faz o POST sem o cabeçalho e sem erro", async () => {
    const capturadas = capturar("post", "/api-seed/auth/login", () => HttpResponse.json({ id: 1 }));
    await expect(
      api("/auth/login", { metodo: "POST", corpo: { username: "a", senha: "b" } }),
    ).resolves.toEqual({
      id: 1,
    });
    expect(capturadas[0].cabecalhos.has("X-XSRF-TOKEN")).toBe(false);
  });

  it("manda o corpo em JSON com Content-Type", async () => {
    const capturadas = capturar("post", "/api-seed/auth/login", () => HttpResponse.json({}));
    await api("/auth/login", { metodo: "POST", corpo: { username: "ana", senha: "x" } });
    expect(capturadas[0].cabecalhos.get("Content-Type")).toBe("application/json");
    expect(JSON.parse(capturadas[0].corpo)).toEqual({ username: "ana", senha: "x" });
  });

  it("manda o corpo binário como está, com o tipo do arquivo", async () => {
    const capturadas = capturar(
      "put",
      "/api-seed/x",
      () => new HttpResponse(null, { status: 204 }),
    );
    await api("/x", { metodo: "PUT", corpo: new Blob(["bytes"], { type: "image/jpeg" }) });
    expect(capturadas[0].cabecalhos.get("Content-Type")).toBe("image/jpeg");
    expect(capturadas[0].corpo).toBe("bytes");
  });

  it("sem corpo, não manda Content-Type", async () => {
    const capturadas = capturar(
      "post",
      "/api-seed/auth/logout",
      () => new HttpResponse(null, { status: 204 }),
    );
    await api("/auth/logout", { metodo: "POST" });
    expect(capturadas[0].cabecalhos.has("Content-Type")).toBe(false);
    expect(capturadas[0].corpo).toBe("");
  });

  it("pede JSON na resposta", async () => {
    const capturadas = capturar("get", "/api-seed/IES", () => HttpResponse.json([]));
    await api("/IES");
    expect(capturadas[0].cabecalhos.get("Accept")).toBe("application/json");
  });

  it("204 devolve undefined", async () => {
    capturar("post", "/api-seed/auth/logout", () => new HttpResponse(null, { status: 204 }));
    await expect(api("/auth/logout", { metodo: "POST" })).resolves.toBeUndefined();
  });

  it("200 sem corpo devolve undefined", async () => {
    capturar("delete", "/api-seed/estudante", () => new HttpResponse(null, { status: 200 }));
    await expect(api("/estudante", { metodo: "DELETE" })).resolves.toBeUndefined();
  });

  it("erro com corpo vira ErroApi com o status", async () => {
    capturar("get", "/api-seed/IES/99", () =>
      HttpResponse.json(
        { timestamp: "2026-12-03T10:00:00Z", status: 404, error: "Not Found", path: "/IES/99" },
        { status: 404 },
      ),
    );
    const erro = await api("/IES/99").catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(ErroApi);
    expect(erro).toMatchObject({ status: 404, campos: {} });
  });

  it("erro sem corpo vira ErroApi sem campos", async () => {
    capturar("get", "/api-seed/estudante", () => new HttpResponse(null, { status: 401 }));
    const erro = await api("/estudante").catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(ErroApi);
    expect(erro).toMatchObject({ status: 401, campos: {} });
  });

  it("erro com corpo que não é JSON vira ErroApi sem campos", async () => {
    capturar(
      "get",
      "/api-seed/IES",
      () => new HttpResponse("<html>Bad Gateway</html>", { status: 502 }),
    );
    const erro = await api("/IES").catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(ErroApi);
    expect(erro).toMatchObject({ status: 502, campos: {} });
  });

  it("erro de validação traz os campos em português", async () => {
    capturar("post", "/api-seed/auth/login", () =>
      HttpResponse.json(
        { status: 400, errors: { username: "must not be blank", senha: "não deve ser nulo" } },
        { status: 400 },
      ),
    );
    const erro = await api("/auth/login", { metodo: "POST", corpo: {} }).catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(ErroApi);
    expect(erro).toMatchObject({
      status: 400,
      campos: { username: "Preencha este campo.", senha: "Preencha este campo." },
    });
  });

  it("falha de rede vira ErroDeRede", async () => {
    servidor.use(http.get("/api-seed/IES", () => HttpResponse.error()));
    const erro = await api("/IES").catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(ErroDeRede);
  });

  it("cancelamento não vira ErroDeRede", async () => {
    servidor.use(http.get("/api-seed/IES", () => new Promise<Response>(() => {})));
    const controle = new AbortController();
    const chamada = api("/IES", { sinal: controle.signal }).catch((e: unknown) => e);
    controle.abort();
    const erro = await chamada;
    expect(erro).not.toBeInstanceOf(ErroDeRede);
    expect(erro).toMatchObject({ name: "AbortError" });
  });
});

function servidorEntregaOToken(valor = "do-servidor") {
  let buscas = 0;
  servidor.use(
    http.get("/api-seed/IES", ({ request }) => {
      if (new URL(request.url).searchParams.get("tamanho") !== "1") return;
      buscas++;
      document.cookie = `XSRF-TOKEN=${valor}; path=/`;
      return HttpResponse.json({ content: [], last: true });
    }),
  );
  return { buscas: () => buscas };
}

describe("token de CSRF antes da primeira escrita", () => {
  it("sem o cookie, busca o token num GET /IES e manda o token no POST", async () => {
    const token = servidorEntregaOToken();
    const capturadas = capturar("post", "/api-seed/auth/login", () => HttpResponse.json({}));
    await api("/auth/login", { metodo: "POST", corpo: { username: "a", senha: "b" } });
    expect(token.buscas()).toBe(1);
    expect(capturadas[0].cabecalhos.get("X-XSRF-TOKEN")).toBe("do-servidor");
  });

  it.each(["PUT", "PATCH", "DELETE"] as const)("vale também num %s", async (metodo) => {
    const token = servidorEntregaOToken();
    const capturadas = capturar(
      metodo.toLowerCase() as "put" | "patch" | "delete",
      "/api-seed/estudante",
      () => new HttpResponse(null, { status: 204 }),
    );
    await api("/estudante", { metodo });
    expect(token.buscas()).toBe(1);
    expect(capturadas[0].cabecalhos.get("X-XSRF-TOKEN")).toBe("do-servidor");
  });

  it("com o cookie, não busca de novo", async () => {
    document.cookie = "XSRF-TOKEN=ja-tinha; path=/";
    const token = servidorEntregaOToken();
    const capturadas = capturar("post", "/api-seed/auth/login", () => HttpResponse.json({}));
    await api("/auth/login", { metodo: "POST", corpo: {} });
    expect(token.buscas()).toBe(0);
    expect(capturadas[0].cabecalhos.get("X-XSRF-TOKEN")).toBe("ja-tinha");
  });

  it("num GET, não busca o token", async () => {
    const token = servidorEntregaOToken();
    capturar("get", "/api-seed/estudante", () => HttpResponse.json({}));
    await api("/estudante");
    expect(token.buscas()).toBe(0);
  });

  it("duas escritas ao mesmo tempo fazem uma busca só", async () => {
    const token = servidorEntregaOToken();
    const capturadas = capturar("post", "/api-seed/auth/login", () => HttpResponse.json({}));
    await Promise.all([
      api("/auth/login", { metodo: "POST", corpo: {} }),
      api("/auth/login", { metodo: "POST", corpo: {} }),
    ]);
    expect(token.buscas()).toBe(1);
    expect(capturadas.map((c) => c.cabecalhos.get("X-XSRF-TOKEN"))).toEqual([
      "do-servidor",
      "do-servidor",
    ]);
  });

  it("se a busca do token dá erro no servidor, o POST sai assim mesmo", async () => {
    servidor.use(http.get("/api-seed/IES", () => new HttpResponse(null, { status: 500 })));
    const capturadas = capturar("post", "/api-seed/auth/login", () => HttpResponse.json({ id: 1 }));
    await expect(api("/auth/login", { metodo: "POST", corpo: {} })).resolves.toEqual({ id: 1 });
    expect(capturadas).toHaveLength(1);
  });

  it("se a rede cai na busca do token, o POST não sai e vira ErroDeRede", async () => {
    servidor.use(http.get("/api-seed/IES", () => HttpResponse.error()));
    const capturadas = capturar("post", "/api-seed/auth/login", () => HttpResponse.json({}));
    const erro = await api("/auth/login", { metodo: "POST", corpo: {} }).catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(ErroDeRede);
    expect(capturadas).toHaveLength(0);
  });

  it("depois de uma busca que falhou, a próxima escrita tenta de novo", async () => {
    let falhar = true;
    let buscas = 0;
    servidor.use(
      http.get("/api-seed/IES", () => {
        buscas++;
        if (falhar) return new HttpResponse(null, { status: 500 });
        document.cookie = "XSRF-TOKEN=segunda; path=/";
        return HttpResponse.json({ content: [], last: true });
      }),
    );
    const capturadas = capturar("post", "/api-seed/auth/login", () => HttpResponse.json({}));
    await api("/auth/login", { metodo: "POST", corpo: {} });
    falhar = false;
    await api("/auth/login", { metodo: "POST", corpo: {} });
    expect(buscas).toBe(2);
    expect(capturadas[1].cabecalhos.get("X-XSRF-TOKEN")).toBe("segunda");
  });
});

describe("regra de origem", () => {
  it("nenhum arquivo do src chama a API de produção direto", () => {
    const arquivos = import.meta.glob<string>("/src/**/*.{ts,tsx,css,html}", {
      query: "?raw",
      import: "default",
      eager: true,
    });
    const dominio = ["api", "seeds", "software"].join(".");
    const comDominio = Object.entries(arquivos)
      .filter(([, conteudo]) => conteudo.includes(dominio))
      .map(([caminho]) => caminho);
    expect(Object.keys(arquivos).length).toBeGreaterThan(5);
    expect(comDominio).toEqual([]);
  });
});
