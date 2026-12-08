export { hojeEmBrasilia } from "@/lib/datas/brasilia";
import { erroDoEmail } from "@/lib/senha/validacao";
import type { CampoDoCadastro, DadosDoCadastro, ErrosDoCadastro, ModoDaIes, Perfil } from "./dados";

const IDADE_MINIMA = 18;
const FORMATO_DE_DATA = /^(\d{4})-(\d{2})-(\d{2})$/;

type Regra = (dados: DadosDoCadastro, hoje: string) => string | undefined;

function erroDoTexto(
  conteudo: string,
  obrigatorio: string | undefined,
  maximo: number,
): string | undefined {
  const valor = conteudo.trim();
  if (obrigatorio && valor === "") return obrigatorio;
  if (valor.length > maximo) return `Use até ${maximo} caracteres.`;
  return undefined;
}

function texto(
  campo: Exclude<CampoDoCadastro, "aceite">,
  obrigatorio: string | undefined,
  maximo: number,
): Regra {
  return (dados) => erroDoTexto(dados[campo], obrigatorio, maximo);
}

export function erroDoNome(nome: string): string | undefined {
  return erroDoTexto(nome, "Informe o nome.", 200);
}

export function erroDaMatricula(matricula: string): string | undefined {
  return erroDoTexto(matricula, "Informe a matrícula.", 30);
}

export function erroDaFormacao(formacao: string): string | undefined {
  return erroDoTexto(formacao, "Informe a formação.", 200);
}

export function erroDoUsuario(usuario: string): string | undefined {
  const valor = usuario.trim();
  if (valor === "") return "Informe o usuário.";
  if (/\s/.test(valor)) return "O usuário não pode ter espaços.";
  if (valor.length > 50) return "Use até 50 caracteres.";
  return undefined;
}

export function erroDoNascimento(nascimento: string, hoje: string): string | undefined {
  if (!ehDataValida(nascimento)) return "Informe a data de nascimento.";
  if (dataEmQueCompletaAnos(nascimento, IDADE_MINIMA) > hoje) {
    return "É preciso ter 18 anos ou mais para usar o Seed.";
  }
  return undefined;
}

export function erroDoPais(pais: string): string | undefined {
  return pais.trim() === "" ? "Escolha o país de origem." : undefined;
}

const REGRAS: Record<CampoDoCadastro, Regra> = {
  nome: ({ nome }) => erroDoNome(nome),
  email: ({ email }) => erroDoEmail(email),
  usuario: ({ usuario }) => erroDoUsuario(usuario),
  senha: ({ senha }) => (senha.length < 8 ? "Use no mínimo 8 caracteres." : undefined),
  confirmacao: ({ senha, confirmacao }) =>
    confirmacao !== senha ? "As senhas não conferem." : undefined,
  aceite: ({ aceite }) =>
    aceite ? undefined : "Para criar a conta, aceite o aviso de privacidade.",
  matricula: ({ matricula }) => erroDaMatricula(matricula),
  nascimento: ({ nascimento }, hoje) => erroDoNascimento(nascimento, hoje),
  pais: ({ pais }) => erroDoPais(pais),
  ies: ({ ies }) => (ies === "" ? "Escolha a IES." : undefined),
  formacao: ({ formacao }) => erroDaFormacao(formacao),
  nomeDaIes: texto("nomeDaIes", "Informe o nome da IES.", 200),
  regiaoDaIes: texto("regiaoDaIes", undefined, 100),
  chave: texto("chave", "Informe a chave de vínculo.", 128),
};

const CAMPOS_DO_ESTUDANTE: CampoDoCadastro[] = ["matricula", "nascimento", "pais", "ies"];

const CAMPOS_DA_IES_DO_FUNCIONARIO: Record<ModoDaIes, CampoDoCadastro[]> = {
  nova: ["nomeDaIes", "regiaoDaIes"],
  existente: ["ies", "chave"],
};

export function camposDoFormulario(perfil: Perfil, modoDaIes: ModoDaIes): CampoDoCadastro[] {
  const proprios =
    perfil === "estudante"
      ? CAMPOS_DO_ESTUDANTE
      : ["formacao" as const, ...CAMPOS_DA_IES_DO_FUNCIONARIO[modoDaIes]];
  return ["nome", "email", ...proprios, "usuario", "senha", "confirmacao", "aceite"];
}

export function validarCampo(
  campo: CampoDoCadastro,
  dados: DadosDoCadastro,
  hoje: string,
): string | undefined {
  return REGRAS[campo](dados, hoje);
}

export function validarCampos(
  campos: readonly CampoDoCadastro[],
  dados: DadosDoCadastro,
  hoje: string,
): ErrosDoCadastro {
  const erros: ErrosDoCadastro = {};
  for (const campo of campos) {
    const erro = validarCampo(campo, dados, hoje);
    if (erro) erros[campo] = erro;
  }
  return erros;
}

export function validarTudo(perfil: Perfil, dados: DadosDoCadastro, hoje: string): ErrosDoCadastro {
  return validarCampos(camposDoFormulario(perfil, dados.modoDaIes), dados, hoje);
}

export function nascimentoMaisRecente(hoje: string): string {
  const [ano, mes, dia] = hoje.split("-").map(Number);
  const candidato = `${String(ano - IDADE_MINIMA).padStart(4, "0")}-${hoje.slice(5)}`;
  if (ehDataValida(candidato)) return candidato;
  return new Date(Date.UTC(ano - IDADE_MINIMA, mes - 1, dia - 1)).toISOString().slice(0, 10);
}

function ehDataValida(data: string): boolean {
  const partes = FORMATO_DE_DATA.exec(data);
  if (!partes) return false;
  const [, ano, mes, dia] = partes.map(Number);
  const instante = new Date(Date.UTC(ano, mes - 1, dia));
  return (
    instante.getUTCFullYear() === ano &&
    instante.getUTCMonth() === mes - 1 &&
    instante.getUTCDate() === dia
  );
}

function dataEmQueCompletaAnos(nascimento: string, anos: number): string {
  const [ano, mes, dia] = nascimento.split("-").map(Number);
  const aniversario = new Date(Date.UTC(ano + anos, mes - 1, dia));
  return aniversario.toISOString().slice(0, 10);
}
