import { render } from "@testing-library/react";
import { http, HttpResponse, type RequestHandler } from "msw";
import { createMemoryRouter } from "react-router";
import AppMontado, { criarApp } from "@/app/criarApp";
import { iesDoPerfil, perfilDe, servidor } from "./servidor";

export type Papel = "estudante" | "funcionario";

export function abrirNaConta(endereco: string, papel: Papel, ...extras: RequestHandler[]) {
  servidor.use(
    ...extras,
    perfilDe(papel),
    iesDoPerfil,
    http.get("/api-seed/*", () => new HttpResponse(null, { status: 401 })),
  );
  const app = criarApp({
    criarRoteador: (rotas) => createMemoryRouter(rotas, { initialEntries: [endereco] }),
    atrasoEntreTentativas: 0,
  });
  render(<AppMontado {...app} />);
  return app;
}

export function gravarEscritas(
  metodo: "patch" | "delete",
  caminho: string,
  resposta: (corpo: Record<string, unknown>) => Response | Promise<Response>,
) {
  const corpos: Array<Record<string, unknown>> = [];
  const manipulador = http[metodo](`/api-seed${caminho}`, async ({ request }) => {
    const corpo = (await request.json()) as Record<string, unknown>;
    corpos.push(corpo);
    return resposta(corpo);
  });
  return { corpos, manipulador };
}
