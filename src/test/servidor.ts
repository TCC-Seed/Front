import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";

const buscaDoTokenDeCsrf = http.get("/api-seed/IES", ({ request }) => {
  if (new URL(request.url).searchParams.get("tamanho") !== "1") return;
  return HttpResponse.json({ content: [], last: true });
});

export const registroDoDiaVazio = http.get("/api-seed/estudante/formularios-base/respostas", () =>
  HttpResponse.json({ content: [], totalElements: 0 }),
);

const paginaVazia = () =>
  HttpResponse.json({ content: [], page: 0, size: 100, totalElements: 0, totalPages: 0 });

export const painelVazio = [
  http.get("/api-seed/funcionario/formularios-base/respostas", paginaVazia),
  http.get("/api-seed/funcionario/formularios-base/respostas/anotacoes", paginaVazia),
];

export const PERFIL_DO_ESTUDANTE = {
  id: 10,
  email: "ana@ies.br",
  username: "ana.silva",
  nome: "Ana Silva",
  matricula: "2026001",
  nascimento: "2000-05-10",
  genero: null,
  paisOrigem: "Brasil",
  iesId: 5,
};

export const PERFIL_DO_FUNCIONARIO = {
  id: 20,
  email: "bia@ies.br",
  username: "bia",
  nome: "Bia Souza",
  formacao: "Psicologia",
  iesId: 5,
};

export const iesDoPerfil = http.get("/api-seed/IES/:id", () =>
  HttpResponse.json({ id: 5, nome: "Faculdade do Cerrado", regiaoAdministrativa: "Gama" }),
);

export function perfilDe(papel: "estudante" | "funcionario", username?: string) {
  const perfil = papel === "estudante" ? PERFIL_DO_ESTUDANTE : PERFIL_DO_FUNCIONARIO;
  return http.get(`/api-seed/${papel}`, () =>
    HttpResponse.json({ ...perfil, username: username ?? perfil.username }),
  );
}

export const servidor = setupServer(buscaDoTokenDeCsrf, registroDoDiaVazio);
