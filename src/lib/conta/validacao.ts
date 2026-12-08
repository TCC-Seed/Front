import {
  erroDaMatricula,
  erroDaFormacao,
  erroDoNascimento,
  erroDoNome,
  erroDoPais,
  erroDoUsuario,
} from "@/lib/cadastro/validacao";
import { erroDaConfirmacao, erroDaNovaSenha, erroDoEmail } from "@/lib/senha/validacao";
import type { CamposDoEstudante, CamposDoFuncionario } from "./perfil";

export type Erros<T> = Partial<Record<keyof T, string>>;

export type DadosDaTrocaDeSenha = Record<"senhaAtual" | "novaSenha" | "confirmacao", string>;

function semVazios<T>(erros: Record<keyof T, string | undefined>): Erros<T> {
  return Object.fromEntries(
    Object.entries(erros).filter(([, erro]) => erro !== undefined),
  ) as Erros<T>;
}

function errosComuns(campos: CamposDoEstudante | CamposDoFuncionario) {
  return {
    nome: erroDoNome(campos.nome),
    email: erroDoEmail(campos.email),
    username: erroDoUsuario(campos.username),
  };
}

export function validarEstudante(
  campos: CamposDoEstudante,
  hoje: string,
): Erros<CamposDoEstudante> {
  return semVazios<CamposDoEstudante>({
    ...errosComuns(campos),
    matricula: erroDaMatricula(campos.matricula),
    nascimento: erroDoNascimento(campos.nascimento, hoje),
    genero: undefined,
    paisOrigem: erroDoPais(campos.paisOrigem),
  });
}

export function validarFuncionario(campos: CamposDoFuncionario): Erros<CamposDoFuncionario> {
  return semVazios<CamposDoFuncionario>({
    ...errosComuns(campos),
    formacao: erroDaFormacao(campos.formacao),
  });
}

export function validarTrocaDeSenha(dados: DadosDaTrocaDeSenha): Erros<DadosDaTrocaDeSenha> {
  return semVazios<DadosDaTrocaDeSenha>({
    senhaAtual: dados.senhaAtual === "" ? "Informe a senha atual." : undefined,
    novaSenha: erroDaNovaSenha(dados.novaSenha),
    confirmacao: erroDaConfirmacao(dados.novaSenha, dados.confirmacao),
  });
}
