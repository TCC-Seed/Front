import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { delay, http, HttpResponse } from "msw";
import { createMemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AppMontado, { criarApp } from "@/app/criarApp";
import { gravarPendente, lerPendentes } from "@/lib/registro/pendentes";
import { SECOES } from "@/lib/registro/secoes";
import type { NotasDoRegistro, RegistroDiario } from "@/lib/registro/tipos";
import { servidor } from "@/test/servidor";

const CAMINHO = "/api-seed/estudante/formularios-base/respostas";
const HOJE = "2026-12-07";
const ONTEM = "2026-12-06";

const notas = Object.fromEntries(SECOES.map(({ campo }) => [campo, 4])) as NotasDoRegistro;

type Chamada = { metodo: string; caminho: string; corpo: unknown };

function apiDoRegistro({
  existentes = [] as RegistroDiario[],
  respostaDoGet,
  respostaDoPost,
}: {
  existentes?: RegistroDiario[];
  respostaDoGet?: () => Response | Promise<Response>;
  respostaDoPost?: () => Response | Promise<Response>;
} = {}) {
  const chamadas: Chamada[] = [];
  servidor.use(
    http.get(CAMINHO, async ({ request }) => {
      chamadas.push({ metodo: "GET", caminho: new URL(request.url).pathname, corpo: null });
      if (respostaDoGet) return respostaDoGet();
      return HttpResponse.json({ content: existentes, totalElements: existentes.length });
    }),
    http.post(CAMINHO, async ({ request }) => {
      const corpo = await request.json();
      chamadas.push({ metodo: "POST", caminho: CAMINHO, corpo });
      if (respostaDoPost) return respostaDoPost();
      return HttpResponse.json({ ...notas, id: 200, dataPreenchimento: HOJE }, { status: 201 });
    }),
    http.put(`${CAMINHO}/:id`, async ({ request }) => {
      const corpo = await request.json();
      chamadas.push({ metodo: "PUT", caminho: new URL(request.url).pathname, corpo });
      return HttpResponse.json({ ...notas, id: 130, dataPreenchimento: HOJE });
    }),
  );
  return chamadas;
}

function abrirApp({
  papel = "estudante",
  username = "ana",
}: { papel?: "estudante" | "funcionario"; username?: string } = {}) {
  servidor.use(http.get(`/api-seed/${papel}`, () => HttpResponse.json({ username })));
  const app = criarApp({
    criarRoteador: (rotas) =>
      createMemoryRouter(rotas, {
        initialEntries: [papel === "estudante" ? "/app/estudante/feed" : "/app/funcionario/painel"],
      }),
    atrasoEntreTentativas: 0,
  });
  render(<AppMontado {...app} />);
  return app;
}

function mudarConexao(conectado: boolean) {
  vi.spyOn(navigator, "onLine", "get").mockReturnValue(conectado);
  act(() => {
    window.dispatchEvent(new Event(conectado ? "online" : "offline"));
  });
}

function mudarVisibilidade(estado: DocumentVisibilityState) {
  vi.spyOn(document, "visibilityState", "get").mockReturnValue(estado);
  act(() => {
    document.dispatchEvent(new Event("visibilitychange"));
  });
}

async function esperarUmPouco() {
  await act(async () => {
    await new Promise((resolver) => setTimeout(resolver, 50));
  });
}

async function esperarAte(condicao: () => boolean) {
  for (let tentativa = 0; tentativa < 40 && !condicao(); tentativa += 1) {
    await esperarUmPouco();
  }
  expect(condicao()).toBe(true);
}

function apiQueVoltaDepois() {
  const estado = { semRede: true };
  const registradas = apiDoRegistro({
    respostaDoGet: () =>
      estado.semRede ? HttpResponse.error() : HttpResponse.json({ content: [], totalElements: 0 }),
  });
  return { estado, chamadas: registradas };
}

function gravacoes(chamadas: Chamada[]) {
  return chamadas.filter(({ metodo }) => metodo !== "GET");
}

beforeEach(() => {
  servidor.use(http.get("/api-seed/*", () => new HttpResponse(null, { status: 401 })));
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-07T15:00:00Z") });
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("envio do registro guardado", () => {
  it("envia o pendente de hoje ao abrir o app e o tira do aparelho (RF-12)", async () => {
    gravarPendente("ana", { data: HOJE, notas, anotacao: "Guardado" });
    const chamadas = apiDoRegistro();
    abrirApp();

    expect(await screen.findByText("Registro enviado")).toBeInTheDocument();
    expect(gravacoes(chamadas)).toEqual([
      {
        metodo: "POST",
        caminho: CAMINHO,
        corpo: { ...notas, anotacao: "Guardado", dataPreenchimento: HOJE },
      },
    ]);
    expect(lerPendentes("ana")).toEqual([]);
  });

  it("envia quando a conexão volta (RF-12)", async () => {
    gravarPendente("ana", { data: HOJE, notas, anotacao: "" });
    let semRede = true;
    const chamadas = apiDoRegistro({
      respostaDoGet: () =>
        semRede ? HttpResponse.error() : HttpResponse.json({ content: [], totalElements: 0 }),
    });
    mudarConexao(false);
    abrirApp();
    await waitFor(() => expect(chamadas.length).toBeGreaterThan(0));
    expect(lerPendentes("ana")).toHaveLength(1);

    semRede = false;
    mudarConexao(true);

    expect(await screen.findByText("Registro enviado")).toBeInTheDocument();
    expect(gravacoes(chamadas)).toHaveLength(1);
    expect(lerPendentes("ana")).toEqual([]);
  });

  it("atualiza o registro que já existe no dia, sem criar outro (RF-13)", async () => {
    gravarPendente("ana", { data: HOJE, notas, anotacao: "" });
    const chamadas = apiDoRegistro({
      existentes: [{ ...notas, id: 130, dataPreenchimento: HOJE }],
    });
    abrirApp();

    expect(await screen.findByText("Registro enviado")).toBeInTheDocument();
    expect(gravacoes(chamadas).map(({ metodo, caminho }) => `${metodo} ${caminho}`)).toEqual([
      `PUT ${CAMINHO}/130`,
    ]);
  });

  it("não envia o pendente de um dia que já passou e avisa do prazo (RF-17)", async () => {
    gravarPendente("ana", { data: ONTEM, notas, anotacao: "" });
    const chamadas = apiDoRegistro();
    abrirApp();

    const aviso = await screen.findByRole("alert");
    expect(aviso).toHaveTextContent("O registro de 06/12 não pôde ser enviado: passou o prazo.");
    expect(chamadas).toEqual([]);
    expect(lerPendentes("ana")).toHaveLength(1);

    await userEvent.click(screen.getByRole("button", { name: "Entendi" }));

    expect(lerPendentes("ana")).toEqual([]);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("com o de ontem e o de hoje, avisa do de ontem e envia o de hoje (RF-13, RF-17)", async () => {
    gravarPendente("ana", { data: ONTEM, notas, anotacao: "" });
    gravarPendente("ana", { data: HOJE, notas, anotacao: "" });
    const chamadas = apiDoRegistro();
    abrirApp();

    expect(await screen.findByText("Registro enviado")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("O registro de 06/12");
    expect(gravacoes(chamadas)).toHaveLength(1);
    expect(lerPendentes("ana").map(({ data }) => data)).toEqual([ONTEM]);
  });

  it("se a API recusar a data, avisa do prazo e descarta no Entendi (RF-17)", async () => {
    gravarPendente("ana", { data: HOJE, notas, anotacao: "" });
    apiDoRegistro({
      respostaDoPost: () =>
        HttpResponse.json(
          {
            status: 400,
            errors: { dataPreenchimento: "A data do registro precisa ser hoje ou ontem." },
          },
          { status: 400 },
        ),
    });
    abrirApp();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "O registro de 07/12 não pôde ser enviado: passou o prazo.",
    );
    await userEvent.click(screen.getByRole("button", { name: "Entendi" }));
    expect(lerPendentes("ana")).toEqual([]);
  });

  it("sessão expirada leva ao login e mantém o pendente (RF-16)", async () => {
    gravarPendente("ana", { data: HOJE, notas, anotacao: "" });
    apiDoRegistro({ respostaDoGet: () => new HttpResponse(null, { status: 401 }) });
    const app = abrirApp();

    await waitFor(() => expect(app.roteador.state.location.pathname).toBe("/entrar"));
    expect(new URLSearchParams(app.roteador.state.location.search).get("motivo")).toBe("expirada");
    expect(lerPendentes("ana")).toHaveLength(1);
  });

  it("erro do servidor mantém o pendente e não avisa de envio", async () => {
    gravarPendente("ana", { data: HOJE, notas, anotacao: "" });
    const chamadas = apiDoRegistro({
      respostaDoPost: () => HttpResponse.json({ status: 500 }, { status: 500 }),
    });
    abrirApp();

    await waitFor(() => expect(gravacoes(chamadas)).toHaveLength(1));
    await screen.findByRole("navigation", { name: "Navegação do app" });
    expect(screen.queryByText("Registro enviado")).not.toBeInTheDocument();
    expect(lerPendentes("ana")).toHaveLength(1);
  });

  it("dois avisos de conexão seguidos não enviam duas vezes", async () => {
    gravarPendente("ana", { data: HOJE, notas, anotacao: "" });
    const chamadas = apiDoRegistro({
      respostaDoGet: async () => {
        await delay(50);
        return HttpResponse.json({ content: [], totalElements: 0 });
      },
    });
    abrirApp();
    await screen.findByRole("navigation", { name: "Navegação do app" });
    mudarConexao(false);
    mudarConexao(true);
    mudarConexao(false);
    mudarConexao(true);

    expect(await screen.findByText("Registro enviado")).toBeInTheDocument();
    expect(gravacoes(chamadas)).toHaveLength(1);
  });

  it("nunca envia o pendente de outra conta (RF-18)", async () => {
    gravarPendente("ana", { data: HOJE, notas, anotacao: "" });
    const chamadas = apiDoRegistro();
    abrirApp({ username: "bia" });

    await screen.findByRole("navigation", { name: "Navegação do app" });
    expect(gravacoes(chamadas)).toEqual([]);
    expect(lerPendentes("ana")).toHaveLength(1);
  });

  it("o funcionário não tem envio de registro", async () => {
    gravarPendente("rui", { data: HOJE, notas, anotacao: "" });
    const chamadas = apiDoRegistro();
    abrirApp({ papel: "funcionario", username: "rui" });

    await screen.findByRole("navigation", { name: "Navegação do app" });
    expect(chamadas).toEqual([]);
  });
});

describe("novas tentativas sem o aviso de conexão (Wi-Fi sem internet, app em segundo plano)", () => {
  it("envia quando o app volta para a tela", async () => {
    gravarPendente("ana", { data: HOJE, notas, anotacao: "" });
    const { estado, chamadas } = apiQueVoltaDepois();
    abrirApp();
    await waitFor(() => expect(chamadas.length).toBeGreaterThan(0));
    expect(lerPendentes("ana")).toHaveLength(1);

    estado.semRede = false;
    mudarVisibilidade("visible");

    expect(await screen.findByText("Registro enviado")).toBeInTheDocument();
    expect(gravacoes(chamadas)).toHaveLength(1);
    expect(lerPendentes("ana")).toEqual([]);
  });

  it("não tenta quando o app vai para o segundo plano", async () => {
    gravarPendente("ana", { data: HOJE, notas, anotacao: "" });
    const { estado, chamadas } = apiQueVoltaDepois();
    abrirApp();
    await waitFor(() => expect(chamadas.length).toBeGreaterThan(0));
    const antes = chamadas.length;

    estado.semRede = false;
    mudarVisibilidade("hidden");
    await esperarUmPouco();

    expect(chamadas).toHaveLength(antes);
    expect(lerPendentes("ana")).toHaveLength(1);
  });

  it("envia o registro guardado com o app aberto", async () => {
    const chamadas = apiDoRegistro();
    abrirApp();
    await screen.findByRole("navigation", { name: "Navegação do app" });
    expect(chamadas).toEqual([]);

    act(() => {
      gravarPendente("ana", { data: HOJE, notas, anotacao: "" });
    });

    expect(await screen.findByText("Registro enviado")).toBeInTheDocument();
    expect(gravacoes(chamadas)).toHaveLength(1);
    expect(lerPendentes("ana")).toEqual([]);
  });

  it("tenta de novo a cada minuto com o app na tela", async () => {
    vi.useFakeTimers({
      toFake: ["Date", "setInterval", "clearInterval"],
      now: new Date("2026-12-07T15:00:00Z"),
    });
    vi.spyOn(document, "visibilityState", "get").mockReturnValue("visible");
    gravarPendente("ana", { data: HOJE, notas, anotacao: "" });
    const { estado, chamadas } = apiQueVoltaDepois();
    abrirApp();
    await esperarAte(() => chamadas.length > 0);
    await esperarUmPouco();
    expect(lerPendentes("ana")).toHaveLength(1);

    estado.semRede = false;
    act(() => {
      vi.advanceTimersByTime(59_000);
    });
    await esperarUmPouco();
    expect(gravacoes(chamadas)).toEqual([]);

    act(() => {
      vi.advanceTimersByTime(1_000);
    });

    await esperarAte(() => screen.queryByText("Registro enviado") !== null);
    expect(gravacoes(chamadas)).toHaveLength(1);
  });

  it("não reenvia o que a API recusou pelo prazo antes do Entendi", async () => {
    gravarPendente("ana", { data: HOJE, notas, anotacao: "" });
    const chamadas = apiDoRegistro({
      respostaDoPost: () =>
        HttpResponse.json(
          {
            status: 400,
            errors: { dataPreenchimento: "A data do registro precisa ser hoje ou ontem." },
          },
          { status: 400 },
        ),
    });
    abrirApp();
    await screen.findByRole("alert");
    expect(gravacoes(chamadas)).toHaveLength(1);

    mudarVisibilidade("visible");
    await esperarUmPouco();

    expect(gravacoes(chamadas)).toHaveLength(1);
    expect(screen.getByRole("alert")).toHaveTextContent("O registro de 07/12");
  });
});
