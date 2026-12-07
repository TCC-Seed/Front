import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";

const buscaDoTokenDeCsrf = http.get("/api-seed/IES", ({ request }) => {
  if (new URL(request.url).searchParams.get("tamanho") !== "1") return;
  return HttpResponse.json({ content: [], last: true });
});

export const registroDoDiaVazio = http.get("/api-seed/estudante/formularios-base/respostas", () =>
  HttpResponse.json({ content: [], totalElements: 0 }),
);

export const servidor = setupServer(buscaDoTokenDeCsrf, registroDoDiaVazio);
