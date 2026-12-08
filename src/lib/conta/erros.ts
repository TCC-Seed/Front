import { ErroApi, ErroDeRede } from "@/lib/api/erros";

const CAMPOS_EDITAVEIS = new Set([
  "nome",
  "email",
  "username",
  "matricula",
  "nascimento",
  "genero",
  "paisOrigem",
  "formacao",
]);

export function errosDosCampos(erro: unknown): Record<string, string> {
  if (!(erro instanceof ErroApi)) return {};
  return Object.fromEntries(
    Object.entries(erro.campos).filter(([campo]) => CAMPOS_EDITAVEIS.has(campo)),
  );
}

export function mensagemGeralDoSalvamento(
  erro: unknown,
  comMatricula: boolean,
): string | undefined {
  if (erro instanceof ErroDeRede) return "Sem conexão. Conecte-se para salvar.";
  if (Object.keys(errosDosCampos(erro)).length > 0) return undefined;
  if (erro instanceof ErroApi && erro.status === 409) {
    return comMatricula
      ? "E-mail, usuário ou matrícula já usados por outra conta."
      : "E-mail ou usuário já usados por outra conta.";
  }
  return "Não foi possível salvar agora. Tente de novo.";
}
