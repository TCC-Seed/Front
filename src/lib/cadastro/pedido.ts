import type {
  CadastroComum,
  EstudanteCadastroRequest,
  FuncionarioCadastroRequest,
} from "@/lib/api/tipos";
import type { DadosDoCadastro } from "./dados";

function pedidoComum(dados: DadosDoCadastro, versaoDoAviso: string): CadastroComum {
  return {
    nome: dados.nome.trim(),
    email: dados.email.trim().toLowerCase(),
    username: dados.usuario.trim(),
    senha: dados.senha,
    versaoAvisoPrivacidade: versaoDoAviso,
  };
}

export function pedidoDoEstudante(
  dados: DadosDoCadastro,
  versaoDoAviso: string,
): EstudanteCadastroRequest {
  return {
    ...pedidoComum(dados, versaoDoAviso),
    matricula: dados.matricula.trim(),
    nascimento: dados.nascimento,
    paisOrigem: dados.pais,
    iesId: Number(dados.ies),
  };
}

export function pedidoDoFuncionario(
  dados: DadosDoCadastro,
  versaoDoAviso: string,
): FuncionarioCadastroRequest {
  const comum = { ...pedidoComum(dados, versaoDoAviso), formacao: dados.formacao.trim() };
  if (dados.modoDaIes === "existente") {
    return { ...comum, iesId: Number(dados.ies), chaveIes: dados.chave.trim() };
  }
  const regiao = dados.regiaoDaIes.trim();
  return {
    ...comum,
    novaIes: regiao
      ? { nome: dados.nomeDaIes.trim(), regiaoAdministrativa: regiao }
      : { nome: dados.nomeDaIes.trim() },
  };
}
