import type { TipoDaPergunta } from "./escala";

export const TAMANHO_MAXIMO_DO_TITULO_DO_FORMULARIO = 100;

export type RascunhoDoFormulario = {
  titulo: string;
  perguntas: string[];
  tipos?: readonly TipoDaPergunta[];
  prazo?: string;
};

export type ErrosDoFormulario = {
  titulo?: string;
  prazo?: string;
  perguntas?: string;
  porPergunta?: Readonly<Record<number, string>>;
};

export function chaveDaPergunta(enunciado: string): string {
  return enunciado.trim().toLocaleLowerCase("pt-BR");
}

export function validarFormulario({ titulo, perguntas }: RascunhoDoFormulario): ErrosDoFormulario {
  const erros: ErrosDoFormulario = {};
  const tituloLimpo = titulo.trim();
  if (tituloLimpo === "") erros.titulo = "Informe o título.";
  else if (tituloLimpo.length > TAMANHO_MAXIMO_DO_TITULO_DO_FORMULARIO) {
    erros.titulo = `Use até ${TAMANHO_MAXIMO_DO_TITULO_DO_FORMULARIO} caracteres.`;
  }
  const porPergunta: Record<number, string> = {};
  const vistas = new Set<string>();
  perguntas.forEach((enunciado, posicao) => {
    const chave = chaveDaPergunta(enunciado);
    if (chave === "") porPergunta[posicao] = "Escreva a pergunta ou remova.";
    else if (vistas.has(chave)) porPergunta[posicao] = "Essa pergunta já está no formulário.";
    vistas.add(chave);
  });
  if (perguntas.length === 0) erros.perguntas = "Adicione ao menos uma pergunta.";
  if (Object.keys(porPergunta).length > 0) erros.porPergunta = porPergunta;
  return erros;
}

export function temErros({ titulo, prazo, perguntas, porPergunta }: ErrosDoFormulario): boolean {
  return Boolean(
    titulo ?? prazo ?? perguntas ?? (porPergunta && Object.keys(porPergunta).length > 0),
  );
}
