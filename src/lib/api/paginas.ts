import { api } from "./cliente";

const PAGINAS_AO_MESMO_TEMPO = 4;

export const LIMITE_DE_PAGINAS = 50;

export type Pagina<T> = { content: T[]; totalPages: number; page: number };

type Parametros = Readonly<Record<string, string>>;

function buscarPagina<T>(
  caminho: string,
  parametros: Parametros,
  page: number,
  sinal?: AbortSignal,
) {
  const consulta = new URLSearchParams({ ...parametros, page: String(page) });
  return api<Pagina<T>>(`${caminho}?${consulta}`, { sinal });
}

export async function buscarTodasAsPaginas<T>(
  caminho: string,
  parametros: Parametros,
  sinal?: AbortSignal,
) {
  const primeira = await buscarPagina<T>(caminho, parametros, 0, sinal);
  const total = Math.min(primeira.totalPages, LIMITE_DE_PAGINAS);
  const itens = [...primeira.content];
  for (let inicio = 1; inicio < total; inicio += PAGINAS_AO_MESMO_TEMPO) {
    const fim = Math.min(inicio + PAGINAS_AO_MESMO_TEMPO, total);
    const lote = Array.from({ length: fim - inicio }, (_, deslocamento) =>
      buscarPagina<T>(caminho, parametros, inicio + deslocamento, sinal),
    );
    for (const pagina of await Promise.all(lote)) itens.push(...pagina.content);
  }
  return { itens, cortado: primeira.totalPages > LIMITE_DE_PAGINAS };
}
