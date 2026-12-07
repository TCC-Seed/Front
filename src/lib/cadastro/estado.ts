import type { CampoDoCadastro, DadosDoCadastro, ErrosDoCadastro } from "./dados";
import { PAIS_PADRAO } from "./paises";
import { validarCampo } from "./validacao";

export const DADOS_INICIAIS: DadosDoCadastro = {
  nome: "",
  email: "",
  usuario: "",
  senha: "",
  confirmacao: "",
  aceite: false,
  matricula: "",
  nascimento: "",
  pais: PAIS_PADRAO,
  ies: "",
  formacao: "",
  modoDaIes: "nova",
  nomeDaIes: "",
  regiaoDaIes: "",
  chave: "",
};

export type EstadoDoCadastro = {
  dados: DadosDoCadastro;
  erros: ErrosDoCadastro;
  tocados: Partial<Record<CampoDoCadastro, true>>;
};

export const ESTADO_INICIAL: EstadoDoCadastro = {
  dados: DADOS_INICIAIS,
  erros: {},
  tocados: {},
};

export type AcaoDoCadastro =
  | { tipo: "alterar"; alteracoes: Partial<DadosDoCadastro>; hoje: string }
  | { tipo: "sair"; campo: CampoDoCadastro; hoje: string }
  | { tipo: "mostrarErros"; campos: readonly CampoDoCadastro[]; erros: ErrosDoCadastro }
  | { tipo: "falhouOEnvio"; erros: ErrosDoCadastro; limpar: readonly CampoDoCadastro[] }
  | { tipo: "limpar" };

const DEPENDENTES: Partial<Record<CampoDoCadastro, CampoDoCadastro[]>> = {
  senha: ["confirmacao"],
};

function comErro(
  erros: ErrosDoCadastro,
  campo: CampoDoCadastro,
  erro: string | undefined,
): ErrosDoCadastro {
  const novos = { ...erros };
  if (erro) novos[campo] = erro;
  else delete novos[campo];
  return novos;
}

export function reduzirCadastro(estado: EstadoDoCadastro, acao: AcaoDoCadastro): EstadoDoCadastro {
  switch (acao.tipo) {
    case "alterar": {
      const dados = { ...estado.dados, ...acao.alteracoes };
      const alterados = Object.keys(acao.alteracoes) as (keyof DadosDoCadastro)[];
      const afetados = new Set(
        alterados.flatMap((chave) =>
          chave === "modoDaIes" ? [] : [chave, ...(DEPENDENTES[chave] ?? [])],
        ),
      );
      let erros = estado.erros;
      for (const campo of afetados) {
        if (estado.tocados[campo])
          erros = comErro(erros, campo, validarCampo(campo, dados, acao.hoje));
      }
      return { ...estado, dados, erros };
    }
    case "sair":
      return {
        ...estado,
        tocados: { ...estado.tocados, [acao.campo]: true },
        erros: comErro(estado.erros, acao.campo, validarCampo(acao.campo, estado.dados, acao.hoje)),
      };
    case "limpar":
      return ESTADO_INICIAL;
    case "mostrarErros": {
      const erros = { ...estado.erros };
      delete erros.geral;
      const tocados = { ...estado.tocados };
      for (const campo of acao.campos) {
        delete erros[campo];
        tocados[campo] = true;
      }
      return { ...estado, erros: { ...erros, ...acao.erros }, tocados };
    }
    case "falhouOEnvio": {
      const limpos = Object.fromEntries(acao.limpar.map((campo) => [campo, DADOS_INICIAIS[campo]]));
      const tocados = { ...estado.tocados };
      for (const campo of Object.keys(acao.erros)) {
        if (campo !== "geral") tocados[campo as CampoDoCadastro] = true;
      }
      return {
        dados: { ...estado.dados, ...limpos },
        erros: { ...estado.erros, ...acao.erros },
        tocados,
      };
    }
  }
}
