import type { Evento, PedidoDeEvento } from "@/lib/api/eventos";
import { SECOES } from "@/lib/registro/secoes";
import type { RascunhoDoEvento } from "./validacao";

const ROTULOS: readonly string[] = SECOES.map(({ rotulo }) => rotulo);

export const RASCUNHO_VAZIO: RascunhoDoEvento = {
  titulo: "",
  dataInicio: "",
  dataFim: "",
  horaInicio: "",
  link: "",
  descricao: "",
  secoes: [],
};

export function rascunhoDoEvento(evento: Evento): RascunhoDoEvento {
  return {
    titulo: evento.titulo,
    dataInicio: evento.dataInicio,
    dataFim: evento.dataFim ?? "",
    horaInicio: evento.horaInicio?.slice(0, 5) ?? "",
    link: evento.link ?? "",
    descricao: evento.descricao ?? "",
    secoes: evento.categorias.filter((categoria) => ROTULOS.includes(categoria)),
  };
}

export function categoriasForaDasSecoes(evento: Evento): string[] {
  return evento.categorias.filter((categoria) => !ROTULOS.includes(categoria));
}

function ouNulo(texto: string): string | null {
  const limpo = texto.trim();
  return limpo === "" ? null : limpo;
}

export function pedidoDoRascunho(rascunho: RascunhoDoEvento): PedidoDeEvento {
  return {
    titulo: rascunho.titulo.trim(),
    dataInicio: rascunho.dataInicio,
    dataFim: ouNulo(rascunho.dataFim),
    horaInicio: ouNulo(rascunho.horaInicio),
    link: ouNulo(rascunho.link),
    descricao: ouNulo(rascunho.descricao),
    categorias: ROTULOS.filter((rotulo) => rascunho.secoes.includes(rotulo)),
  };
}
