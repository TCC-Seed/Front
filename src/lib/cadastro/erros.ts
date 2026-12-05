import type { CampoDoCadastro, ErrosDoCadastro } from "./dados";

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
