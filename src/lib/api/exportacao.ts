import { PREFIXO_API } from "../../../config/proxy-api";
import { ErroDeRede, erroDaResposta } from "./erros";

export const CAMINHO_DA_EXPORTACAO = "/funcionario/exportacao/csv";

export type ArquivoExportado = { arquivo: Blob; nome: string };

export function nomeDoArquivo(disposicao: string | null, hoje: string): string {
  const achado = disposicao?.match(/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i)?.[1];
  if (achado) {
    try {
      return decodeURIComponent(achado);
    } catch {
      return achado;
    }
  }
  return `seed-${hoje}.zip`;
}

export async function baixarExportacao(hoje: string): Promise<ArquivoExportado> {
  let resposta: Response;
  try {
    resposta = await fetch(PREFIXO_API + CAMINHO_DA_EXPORTACAO, {
      headers: { Accept: "application/zip" },
      credentials: "include",
    });
  } catch (erro) {
    if (erro instanceof TypeError) throw new ErroDeRede(erro);
    throw erro;
  }
  if (!resposta.ok) throw await erroDaResposta(resposta);
  return {
    arquivo: await resposta.blob(),
    nome: nomeDoArquivo(resposta.headers.get("Content-Disposition"), hoje),
  };
}

export function salvarNoAparelho({ arquivo, nome }: ArquivoExportado) {
  const endereco = URL.createObjectURL(arquivo);
  const link = document.createElement("a");
  link.href = endereco;
  link.download = nome;
  link.rel = "noopener";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(endereco), 60_000);
}
