import type { CampoDoCadastro, DadosDoCadastro, ErrosDoCadastro, ModoDaIes, Perfil } from "./dados";

const IDADE_MINIMA = 18;
const FORMATO_DE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const FORMATO_DE_DATA = /^(\d{4})-(\d{2})-(\d{2})$/;

type Regra = (dados: DadosDoCadastro, hoje: string) => string | undefined;

function texto(
  campo: Exclude<CampoDoCadastro, "aceite">,
  obrigatorio: string | undefined,
  maximo: number,
): Regra {
  return (dados) => {
    const valor = dados[campo].trim();
    if (obrigatorio && valor === "") return obrigatorio;
    if (valor.length > maximo) return `Use até ${maximo} caracteres.`;
    return undefined;
  };
}

const REGRAS: Record<CampoDoCadastro, Regra> = {
  nome: texto("nome", "Informe o nome.", 200),
  email: ({ email }) => {
    const valor = email.trim();
    if (valor.length > 254 || !FORMATO_DE_EMAIL.test(valor)) return "Informe um e-mail válido.";
    return undefined;
  },
  usuario: ({ usuario }) => {
    const valor = usuario.trim();
    if (valor === "") return "Informe o usuário.";
    if (/\s/.test(valor)) return "O usuário não pode ter espaços.";
    if (valor.length > 50) return "Use até 50 caracteres.";
    return undefined;
  },
  senha: ({ senha }) => (senha.length < 8 ? "Use no mínimo 8 caracteres." : undefined),
  confirmacao: ({ senha, confirmacao }) =>
    confirmacao !== senha ? "As senhas não conferem." : undefined,
  aceite: ({ aceite }) =>
    aceite ? undefined : "Para criar a conta, aceite o aviso de privacidade.",
  matricula: texto("matricula", "Informe a matrícula.", 30),
  nascimento: ({ nascimento }, hoje) => {
    if (!ehDataValida(nascimento)) return "Informe a data de nascimento.";
    if (dataEmQueCompletaAnos(nascimento, IDADE_MINIMA) > hoje) {
      return "É preciso ter 18 anos ou mais para usar o Seed.";
    }
    return undefined;
  },
  pais: ({ pais }) => (pais.trim() === "" ? "Escolha o país de origem." : undefined),
  ies: ({ ies }) => (ies === "" ? "Escolha a IES." : undefined),
  formacao: texto("formacao", "Informe a formação.", 200),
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

export function hojeEmBrasilia(agora: Date = new Date()): string {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(agora);
  const parte = (tipo: Intl.DateTimeFormatPartTypes) =>
    partes.find((item) => item.type === tipo)?.value ?? "";
  return `${parte("year")}-${parte("month")}-${parte("day")}`;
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
