import type { Genero, PerfilDoEstudante, PerfilDoFuncionario } from "@/lib/api/tipos";

export const GENEROS: ReadonlyArray<{ valor: Genero; rotulo: string }> = [
  { valor: "FEMININO", rotulo: "Feminino" },
  { valor: "MASCULINO", rotulo: "Masculino" },
  { valor: "OUTRO", rotulo: "Outro" },
  { valor: "NAO_INFORMAR", rotulo: "Prefiro não informar" },
];

export type CamposDoEstudante = Record<
  "nome" | "email" | "username" | "matricula" | "nascimento" | "paisOrigem",
  string
> & { genero: Genero | "" };

export type CamposDoFuncionario = Record<"nome" | "email" | "username" | "formacao", string>;

export function camposDoEstudante(perfil: PerfilDoEstudante): CamposDoEstudante {
  return {
    nome: perfil.nome,
    email: perfil.email,
    username: perfil.username,
    matricula: perfil.matricula,
    nascimento: perfil.nascimento,
    genero: perfil.genero ?? "",
    paisOrigem: perfil.paisOrigem,
  };
}

export function camposDoFuncionario(perfil: PerfilDoFuncionario): CamposDoFuncionario {
  return {
    nome: perfil.nome,
    email: perfil.email,
    username: perfil.username,
    formacao: perfil.formacao,
  };
}

export function rotuloDoGenero(genero: Genero | null): string {
  return GENEROS.find(({ valor }) => valor === genero)?.rotulo ?? "Não informado";
}
