import { ErroApi, ErroDeRede } from "@/lib/api/erros";
import type { CampoDoCadastro, ErrosDoCadastro, ModoDaIes, Perfil } from "./dados";

export const MENSAGEM_DADO_REPETIDO = "Usuário, e-mail ou matrícula já cadastrados.";
export const MENSAGEM_IES_INDISPONIVEL = "Esta IES não está mais disponível. Escolha de novo.";
export const MENSAGEM_CHAVE_INCORRETA = "Chave de vínculo incorreta para esta IES.";
export const MENSAGEM_SEM_CONEXAO = "Sem conexão. Conecte-se para criar a conta.";
export const MENSAGEM_ERRO_INESPERADO = "Não foi possível criar a conta agora. Tente de novo.";

export type FalhaDoEnvio = {
  erros: ErrosDoCadastro;
  limpar: CampoDoCadastro[];
  iesIndisponivel: boolean;
};

type ContextoDoEnvio = { perfil: Perfil; modoDaIes: ModoDaIes };

function falha(erros: ErrosDoCadastro, limpar: CampoDoCadastro[] = []): FalhaDoEnvio {
  return { erros, limpar, iesIndisponivel: false };
}

export function falhaDoEnvio(erro: unknown, { perfil, modoDaIes }: ContextoDoEnvio): FalhaDoEnvio {
  if (erro instanceof ErroDeRede) return falha({ geral: MENSAGEM_SEM_CONEXAO });
  if (!(erro instanceof ErroApi)) return falha({ geral: MENSAGEM_ERRO_INESPERADO });

  const temCampos = Object.keys(erro.campos).length > 0;
  switch (erro.status) {
    case 400:
      return falha(
        temCampos ? errosDaApiNosCampos(erro.campos) : { geral: MENSAGEM_ERRO_INESPERADO },
      );
    case 409:
      return falha(
        temCampos ? errosDaApiNosCampos(erro.campos) : { geral: MENSAGEM_DADO_REPETIDO },
      );
    case 404:
      return { erros: { ies: MENSAGEM_IES_INDISPONIVEL }, limpar: ["ies"], iesIndisponivel: true };
    case 403:
      if (perfil === "funcionario" && modoDaIes === "existente" && erro.respondidaPelaApi) {
        const erros = temCampos ? errosDaApiNosCampos(erro.campos) : {};
        return falha({ chave: MENSAGEM_CHAVE_INCORRETA, ...erros }, ["chave"]);
      }
      return falha({ geral: MENSAGEM_ERRO_INESPERADO });
    default:
      return falha({ geral: MENSAGEM_ERRO_INESPERADO });
  }
}

const CAMPO_DA_CHAVE_DA_API: Readonly<Record<string, CampoDoCadastro>> = {
  email: "email",
  username: "usuario",
  senha: "senha",
  nome: "nome",
  matricula: "matricula",
  nascimento: "nascimento",
  paisOrigem: "pais",
  iesId: "ies",
  chaveIes: "chave",
  formacao: "formacao",
  "novaIes.nome": "nomeDaIes",
  "novaIes.regiaoAdministrativa": "regiaoDaIes",
  versaoAvisoPrivacidade: "aceite",
};

export function errosDaApiNosCampos(campos: Readonly<Record<string, string>>): ErrosDoCadastro {
  const erros: ErrosDoCadastro = {};
  for (const [chave, mensagem] of Object.entries(campos)) {
    const campo = Object.hasOwn(CAMPO_DA_CHAVE_DA_API, chave)
      ? CAMPO_DA_CHAVE_DA_API[chave]
      : "geral";
    erros[campo] ??= mensagem;
  }
  return erros;
}
