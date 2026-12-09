import { http, HttpResponse } from "msw";
import { SECOES } from "@/lib/registro/secoes";
import type { NotasDoRegistro, RegistroDiario } from "@/lib/registro/tipos";

export const CAMINHO_DOS_REGISTROS = "/api-seed/estudante/formularios-base/respostas";

const VAZIAS = Object.fromEntries(SECOES.map(({ campo }) => [campo, null])) as NotasDoRegistro;

export function registroDe(
  id: number,
  data: string,
  notas: Partial<NotasDoRegistro> = {},
  anotacao?: string,
): RegistroDiario {
  return { id, dataPreenchimento: data, ...VAZIAS, ...notas, anotacao };
}

type Falhas = { periodo?: boolean; lista?: boolean };

export function historicoNaApi(registros: RegistroDiario[], falhas: Falhas = {}) {
  return http.get(CAMINHO_DOS_REGISTROS, ({ request }) => {
    const consulta = new URL(request.url).searchParams;
    const page = Number(consulta.get("page") ?? 0);
    const size = Number(consulta.get("size") ?? 20);
    const inicio = consulta.get("dataInicio");
    const fim = consulta.get("dataFim");
    if (inicio && fim && consulta.get("ordem") !== "asc") {
      const doDia = registros.filter(({ dataPreenchimento }) => dataPreenchimento === inicio);
      return HttpResponse.json({
        content: doDia,
        page: 0,
        size,
        totalElements: doDia.length,
        totalPages: 1,
      });
    }
    if ((inicio && falhas.periodo) || (!inicio && falhas.lista)) return HttpResponse.error();
    const filtrados = registros
      .filter(
        ({ dataPreenchimento }) =>
          !inicio || (dataPreenchimento >= inicio && dataPreenchimento <= (fim ?? "")),
      )
      .toSorted((a, b) =>
        consulta.get("ordem") === "asc"
          ? a.dataPreenchimento.localeCompare(b.dataPreenchimento)
          : b.dataPreenchimento.localeCompare(a.dataPreenchimento),
      );
    const totalPages = Math.ceil(filtrados.length / size);
    return HttpResponse.json({
      content: filtrados.slice(page * size, (page + 1) * size),
      page,
      size,
      totalElements: filtrados.length,
      totalPages,
    });
  });
}
