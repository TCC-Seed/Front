export const TAMANHO_MAXIMO_DO_TITULO_DO_EVENTO = 200;

export type RascunhoDoEvento = {
  titulo: string;
  dataInicio: string;
  dataFim: string;
  horaInicio: string;
  link: string;
  descricao: string;
  secoes: string[];
};

export type ErrosDoEvento = Partial<Record<keyof RascunhoDoEvento, string>>;

const LINK_VALIDO = /^https?:\/\/\S+$/;

export function linkSeguro(link: string): boolean {
  return LINK_VALIDO.test(link.trim());
}

export function validarEvento(rascunho: RascunhoDoEvento): ErrosDoEvento {
  const erros: ErrosDoEvento = {};
  const titulo = rascunho.titulo.trim();
  const link = rascunho.link.trim();
  if (titulo === "") erros.titulo = "Informe o título.";
  else if (titulo.length > TAMANHO_MAXIMO_DO_TITULO_DO_EVENTO) {
    erros.titulo = `Use até ${TAMANHO_MAXIMO_DO_TITULO_DO_EVENTO} caracteres.`;
  }
  if (rascunho.dataInicio === "") erros.dataInicio = "Informe a data de início.";
  if (
    rascunho.dataFim !== "" &&
    rascunho.dataInicio !== "" &&
    rascunho.dataFim < rascunho.dataInicio
  ) {
    erros.dataFim = "A data de fim não pode ser antes do início.";
  }
  if (link !== "" && !linkSeguro(link)) {
    erros.link = "O link precisa começar com http:// ou https://.";
  }
  if (rascunho.secoes.length === 0) erros.secoes = "Marque ao menos uma seção.";
  return erros;
}
