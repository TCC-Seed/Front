import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { delay, http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Publicacao } from "@/lib/api/publicacoes";
import { AVISO_SEM_FOTO } from "@/components/feed/FormularioDaPublicacao";
import { ErroDaFoto, reduzirFoto } from "@/lib/feed/foto";
import { abrirNaConta } from "@/test/conta";

vi.mock("@/lib/feed/foto", async (original) => ({
  ...(await original<typeof import("@/lib/feed/foto")>()),
  reduzirFoto: vi.fn<(arquivo: Blob) => Promise<Blob>>(
    async () => new Blob(["foto-reduzida"], { type: "image/jpeg" }),
  ),
}));

const FEED_DO_ESTUDANTE = "/app/estudante/feed";
const FEED_DO_FUNCIONARIO = "/app/funcionario/feed";

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-09T15:00:00Z") });
});

afterEach(() => {
  vi.useRealTimers();
});

function publicacao(
  id: number,
  titulo: string,
  dataPublicacao: string,
  categorias: string[],
  descricao = "Texto curto.",
): Publicacao {
  return { id, titulo, descricao, dataPublicacao, categorias };
}

const SONO = publicacao(1, "Dormir melhor", "2026-12-01", ["Sono e descanso"]);
const AGUA = publicacao(2, "Beba água", "2026-12-08", ["Hidratação"], "Veja https://unb.br/agua.");
const ANTIGA = publicacao(3, "Aviso antigo", "2026-11-20", ["bem-estar"]);

type Resposta = () => Response | Promise<Response>;

function feedNaApi(inicial: Publicacao[], respostaDaEscrita?: Resposta) {
  const lista = [...inicial];
  const corpos: Array<Record<string, unknown>> = [];
  const excluidas: number[] = [];
  let proximoId = 100;
  const manipuladores = [
    http.get("/api-seed/publicacoes", () => HttpResponse.json(lista)),
    http.get("/api-seed/publicacoes/:id", ({ params }) => {
      const achada = lista.find(({ id }) => id === Number(params.id));
      return achada ? HttpResponse.json(achada) : new HttpResponse(null, { status: 404 });
    }),
    http.post("/api-seed/publicacoes", async ({ request }) => {
      const corpo = (await request.json()) as Omit<Publicacao, "id">;
      corpos.push(corpo);
      if (respostaDaEscrita) return respostaDaEscrita();
      const criada = { ...corpo, id: proximoId++ };
      lista.push(criada);
      return HttpResponse.json(criada, { status: 201 });
    }),
    http.put("/api-seed/publicacoes/:id", async ({ params, request }) => {
      const corpo = (await request.json()) as Omit<Publicacao, "id">;
      corpos.push(corpo);
      if (respostaDaEscrita) return respostaDaEscrita();
      const posicao = lista.findIndex(({ id }) => id === Number(params.id));
      lista[posicao] = { ...corpo, id: Number(params.id) };
      return HttpResponse.json(lista[posicao]);
    }),
    http.delete("/api-seed/publicacoes/:id", async ({ params }) => {
      excluidas.push(Number(params.id));
      if (respostaDaEscrita) return respostaDaEscrita();
      lista.splice(
        lista.findIndex(({ id }) => id === Number(params.id)),
        1,
      );
      return new HttpResponse(null, { status: 204 });
    }),
  ];
  return { corpos, excluidas, manipuladores };
}

async function titulosDoFeed() {
  const lista = await screen.findByRole("list", { name: "Publicações" });
  return within(lista)
    .getAllByRole("heading", { level: 2 })
    .map(({ textContent }) => textContent);
}

describe("feed do estudante (RF-1 a RF-5)", () => {
  it("mostra as publicações da mais recente à mais antiga, sem Nova publicação", async () => {
    abrirNaConta(FEED_DO_ESTUDANTE, "estudante", ...feedNaApi([SONO, ANTIGA, AGUA]).manipuladores);
    expect(await titulosDoFeed()).toEqual(["Beba água", "Dormir melhor", "Aviso antigo"]);
    expect(screen.queryByRole("link", { name: "Nova publicação" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Editar/ })).not.toBeInTheDocument();
  });

  it("mostra seções, data e links que abrem fora do app", async () => {
    abrirNaConta(FEED_DO_ESTUDANTE, "estudante", ...feedNaApi([AGUA]).manipuladores);
    const cartao = (await screen.findByRole("heading", { name: "Beba água" })).closest("article");
    if (!cartao) throw new Error("cartão");
    expect(within(cartao).getByRole("list", { name: "Seções" })).toHaveTextContent("Hidratação");
    expect(cartao).toHaveTextContent("Terça-feira, 08/12/2026");
    const link = within(cartao).getByRole("link", { name: "https://unb.br/agua" });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("filtra por seção, e a categoria antiga só aparece em Todas", async () => {
    abrirNaConta(FEED_DO_ESTUDANTE, "estudante", ...feedNaApi([SONO, ANTIGA, AGUA]).manipuladores);
    await titulosDoFeed();
    await userEvent.selectOptions(screen.getByLabelText("Seção"), "Sono e descanso");
    expect(await titulosDoFeed()).toEqual(["Dormir melhor"]);
    await userEvent.selectOptions(screen.getByLabelText("Seção"), "Alimentação");
    expect(screen.getByText("Nenhuma publicação de Alimentação.")).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText("Seção"), "Todas");
    expect(await titulosDoFeed()).toHaveLength(3);
  });

  it("corta a descrição longa com Ver mais", async () => {
    const longa = publicacao(4, "Longa", "2026-12-09", ["Sono e descanso"], "palavra ".repeat(60));
    abrirNaConta(FEED_DO_ESTUDANTE, "estudante", ...feedNaApi([longa]).manipuladores);
    const botao = await screen.findByRole("button", { name: "Ver mais" });
    await userEvent.click(botao);
    expect(screen.getByRole("button", { name: "Ver menos" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  it("sem publicações, avisa", async () => {
    abrirNaConta(FEED_DO_ESTUDANTE, "estudante", ...feedNaApi([]).manipuladores);
    expect(await screen.findByText("Nenhuma publicação ainda.")).toBeInTheDocument();
  });

  it("com erro, oferece Tentar de novo", async () => {
    let falhar = true;
    abrirNaConta(
      FEED_DO_ESTUDANTE,
      "estudante",
      http.get("/api-seed/publicacoes", () =>
        falhar
          ? HttpResponse.json({ message: "Erro" }, { status: 500 })
          : HttpResponse.json([SONO]),
      ),
    );
    const tentar = await screen.findByRole("button", { name: "Tentar de novo" }, { timeout: 3000 });
    falhar = false;
    await userEvent.click(tentar);
    expect(await titulosDoFeed()).toEqual(["Dormir melhor"]);
  });
});

async function preencher(titulo: string, descricao: string, secoes: string[]) {
  const usuario = userEvent.setup();
  if (titulo) await usuario.type(screen.getByLabelText("Título"), titulo);
  if (descricao) await usuario.type(screen.getByLabelText("Descrição"), descricao);
  if (secoes.length > 0) {
    await usuario.click(screen.getByRole("button", { name: "Escolher seções" }));
    for (const secao of secoes) await usuario.click(screen.getByRole("checkbox", { name: secao }));
  }
  return usuario;
}

describe("publicar (RF-6 a RF-8, RF-11)", () => {
  it("cria com a data de hoje e as seções na ordem do Registro, e volta ao feed", async () => {
    const api = feedNaApi([SONO]);
    const app = abrirNaConta(FEED_DO_FUNCIONARIO, "funcionario", ...api.manipuladores);
    await userEvent.click(await screen.findByRole("link", { name: "Nova publicação" }));
    const usuario = await preencher("  Semana do sono  ", "Palestra na quinta.", [
      "Sono e descanso",
      "Bem-estar geral",
    ]);
    await usuario.click(screen.getByRole("button", { name: "Publicar" }));

    expect(await screen.findByText("Publicação criada.")).toBeInTheDocument();
    expect(app.roteador.state.location.pathname).toBe(FEED_DO_FUNCIONARIO);
    expect(api.corpos).toEqual([
      {
        titulo: "Semana do sono",
        descricao: "Palestra na quinta.",
        categorias: ["Bem-estar geral", "Sono e descanso"],
        dataPublicacao: "2026-12-09",
      },
    ]);
    await waitFor(async () => expect((await titulosDoFeed())[0]).toBe("Semana do sono"));
  });

  it("aponta os campos vazios sem chamar a API", async () => {
    const api = feedNaApi([]);
    abrirNaConta(`${FEED_DO_FUNCIONARIO}/nova`, "funcionario", ...api.manipuladores);
    await screen.findByRole("heading", { level: 1, name: "Nova publicação" });
    await userEvent.click(screen.getByRole("button", { name: "Publicar" }));
    expect(screen.getByText("Informe o título.")).toBeInTheDocument();
    expect(screen.getByText("Escreva a descrição.")).toBeInTheDocument();
    expect(screen.getByText("Marque ao menos uma seção.")).toBeInTheDocument();
    expect(screen.getByLabelText("Título")).toHaveFocus();
    expect(api.corpos).toEqual([]);
  });

  it("sem conexão, avisa e não sai do formulário", async () => {
    const api = feedNaApi([], () => HttpResponse.error());
    abrirNaConta(`${FEED_DO_FUNCIONARIO}/nova`, "funcionario", ...api.manipuladores);
    await screen.findByRole("heading", { level: 1, name: "Nova publicação" });
    const usuario = await preencher("Título", "Texto", ["Hidratação"]);
    await usuario.click(screen.getByRole("button", { name: "Publicar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Sem conexão. Conecte-se para publicar.",
    );
  });

  it("outro erro pede para tentar de novo, e dois toques fazem uma chamada só", async () => {
    const api = feedNaApi([], async () => {
      await delay(50);
      return HttpResponse.json({ message: "Erro" }, { status: 500 });
    });
    abrirNaConta(`${FEED_DO_FUNCIONARIO}/nova`, "funcionario", ...api.manipuladores);
    await screen.findByRole("heading", { level: 1, name: "Nova publicação" });
    const usuario = await preencher("Título", "Texto", ["Hidratação"]);
    const publicar = screen.getByRole("button", { name: "Publicar" });
    await usuario.dblClick(publicar);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Não foi possível salvar agora. Tente de novo.",
    );
    expect(api.corpos).toHaveLength(1);
  });
});

describe("editar e excluir (RF-9, RF-10)", () => {
  it("edita com o formulário preenchido, mantendo a data e a categoria antiga", async () => {
    const mista = publicacao(5, "Misto", "2026-11-02", ["bem-estar", "Hidratação"]);
    const api = feedNaApi([mista]);
    abrirNaConta(FEED_DO_FUNCIONARIO, "funcionario", ...api.manipuladores);
    await userEvent.click(await screen.findByRole("link", { name: "Editar Misto" }));
    const titulo = await screen.findByLabelText("Título");
    expect(titulo).toHaveValue("Misto");
    expect(screen.getByRole("button", { name: "Tirar Hidratação" })).toBeInTheDocument();
    await userEvent.clear(titulo);
    await userEvent.type(titulo, "Misto novo");
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(await screen.findByText("Publicação atualizada.")).toBeInTheDocument();
    expect(api.corpos).toEqual([
      {
        titulo: "Misto novo",
        descricao: "Texto curto.",
        categorias: ["Hidratação", "bem-estar"],
        dataPublicacao: "2026-11-02",
      },
    ]);
  });

  it("publicação que não existe mostra que não foi encontrada", async () => {
    abrirNaConta(`${FEED_DO_FUNCIONARIO}/99/editar`, "funcionario", ...feedNaApi([]).manipuladores);
    expect(await screen.findByText("Publicação não encontrada.")).toBeInTheDocument();
  });

  it("exclui depois de confirmar, e ela some do feed", async () => {
    const api = feedNaApi([SONO, AGUA]);
    abrirNaConta(FEED_DO_FUNCIONARIO, "funcionario", ...api.manipuladores);
    const usuario = userEvent.setup();
    await usuario.click(await screen.findByRole("button", { name: "Excluir Dormir melhor" }));
    const dialogo = screen.getByRole("dialog", { name: "Excluir a publicação?" });
    expect(dialogo).toHaveTextContent("Os estudantes deixam de vê-la. Não dá para desfazer.");
    await usuario.click(within(dialogo).getByRole("button", { name: "Excluir" }));

    expect(await screen.findByText("Publicação excluída.")).toBeInTheDocument();
    expect(api.excluidas).toEqual([1]);
    await waitFor(async () => expect(await titulosDoFeed()).toEqual(["Beba água"]));
  });

  it("sem conexão, a exclusão avisa no diálogo", async () => {
    const api = feedNaApi([SONO], () => HttpResponse.error());
    abrirNaConta(FEED_DO_FUNCIONARIO, "funcionario", ...api.manipuladores);
    const usuario = userEvent.setup();
    await usuario.click(await screen.findByRole("button", { name: "Excluir Dormir melhor" }));
    const dialogo = screen.getByRole("dialog", { name: "Excluir a publicação?" });
    await usuario.click(within(dialogo).getByRole("button", { name: "Excluir" }));
    expect(await within(dialogo).findByRole("alert")).toHaveTextContent(
      "Sem conexão. Conecte-se para excluir.",
    );
  });
});

function imagensNaApi(falhar = false) {
  const enviadas: Array<{ id: number; tipo: string | null; tamanho: number }> = [];
  const removidas: number[] = [];
  const manipuladores = [
    http.put("/api-seed/publicacoes/:id/imagem", async ({ params, request }) => {
      if (falhar) return HttpResponse.json({ message: "Erro" }, { status: 500 });
      enviadas.push({
        id: Number(params.id),
        tipo: request.headers.get("Content-Type"),
        tamanho: (await request.arrayBuffer()).byteLength,
      });
      return new HttpResponse(null, { status: 204 });
    }),
    http.delete("/api-seed/publicacoes/:id/imagem", ({ params }) => {
      removidas.push(Number(params.id));
      return new HttpResponse(null, { status: 204 });
    }),
  ];
  return { enviadas, removidas, manipuladores };
}

describe("foto da publicação (RF-5)", () => {
  beforeEach(() => {
    Object.assign(URL, {
      createObjectURL: vi.fn<() => string>(() => "blob:previa"),
      revokeObjectURL: vi.fn<() => void>(),
    });
  });

  const FOTO = new File(["original"], "foto.jpg", { type: "image/jpeg" });

  it("o feed mostra a foto pela versão", async () => {
    const comFoto = {
      ...publicacao(7, "Com foto", "2026-12-09", ["Hidratação"]),
      imagemVersao: 123,
    };
    abrirNaConta(FEED_DO_ESTUDANTE, "estudante", ...feedNaApi([comFoto, SONO]).manipuladores);
    const imagem = await screen.findByRole("img", { name: "Foto da publicação" });
    expect(imagem).toHaveAttribute("src", "/api-seed/publicacoes/7/imagem?v=123");
    expect(screen.getAllByRole("img", { name: "Foto da publicação" })).toHaveLength(1);
  });

  it("cria com foto: mostra a prévia e envia a foto reduzida depois da publicação", async () => {
    const api = feedNaApi([]);
    const imagens = imagensNaApi();
    abrirNaConta(
      FEED_DO_FUNCIONARIO,
      "funcionario",
      ...imagens.manipuladores,
      ...api.manipuladores,
    );
    await userEvent.click(await screen.findByRole("link", { name: "Nova publicação" }));
    const usuario = await preencher("Com foto", "Texto.", ["Hidratação"]);
    await usuario.upload(screen.getByLabelText("Adicionar foto"), FOTO);

    expect(await screen.findByRole("img", { name: "Prévia da foto" })).toHaveAttribute(
      "src",
      "blob:previa",
    );
    expect(reduzirFoto).toHaveBeenCalledWith(FOTO);
    await usuario.click(screen.getByRole("button", { name: "Publicar" }));

    expect(await screen.findByText("Publicação criada.")).toBeInTheDocument();
    expect(imagens.enviadas).toEqual([{ id: 100, tipo: "image/jpeg", tamanho: 13 }]);
  });

  it("na edição, Remover foto apaga a foto ao salvar", async () => {
    const comFoto = { ...publicacao(8, "Tem foto", "2026-12-09", ["Hidratação"]), imagemVersao: 5 };
    const imagens = imagensNaApi();
    abrirNaConta(
      FEED_DO_FUNCIONARIO,
      "funcionario",
      ...imagens.manipuladores,
      ...feedNaApi([comFoto]).manipuladores,
    );
    await userEvent.click(await screen.findByRole("link", { name: "Editar Tem foto" }));
    expect(await screen.findByRole("img", { name: "Prévia da foto" })).toHaveAttribute(
      "src",
      "/api-seed/publicacoes/8/imagem?v=5",
    );
    await userEvent.click(screen.getByRole("button", { name: "Remover foto" }));
    expect(screen.queryByRole("img", { name: "Prévia da foto" })).not.toBeInTheDocument();
    expect(screen.getByLabelText("Adicionar foto")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(await screen.findByText("Publicação atualizada.")).toBeInTheDocument();
    expect(imagens.removidas).toEqual([8]);
    expect(imagens.enviadas).toEqual([]);
  });

  it("se a foto falhar, a publicação fica salva e o aviso diz que a foto não foi", async () => {
    abrirNaConta(
      FEED_DO_FUNCIONARIO,
      "funcionario",
      ...imagensNaApi(true).manipuladores,
      ...feedNaApi([]).manipuladores,
    );
    await userEvent.click(await screen.findByRole("link", { name: "Nova publicação" }));
    const usuario = await preencher("Foto falha", "Texto.", ["Hidratação"]);
    await usuario.upload(screen.getByLabelText("Adicionar foto"), FOTO);
    await screen.findByRole("img", { name: "Prévia da foto" });
    await usuario.click(screen.getByRole("button", { name: "Publicar" }));

    expect(await screen.findByText(AVISO_SEM_FOTO)).toBeInTheDocument();
    await waitFor(async () => expect((await titulosDoFeed())[0]).toBe("Foto falha"));
  });

  it("foto que não abre mostra o aviso e não entra na prévia", async () => {
    vi.mocked(reduzirFoto).mockRejectedValueOnce(
      new ErroDaFoto("Não foi possível abrir essa foto. Escolha outra."),
    );
    abrirNaConta(FEED_DO_FUNCIONARIO, "funcionario", ...feedNaApi([]).manipuladores);
    await userEvent.click(await screen.findByRole("link", { name: "Nova publicação" }));
    await userEvent.upload(await screen.findByLabelText("Adicionar foto"), FOTO);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Não foi possível abrir essa foto. Escolha outra.",
    );
    expect(screen.queryByRole("img", { name: "Prévia da foto" })).not.toBeInTheDocument();
  });
});
