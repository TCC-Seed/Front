export const LADO_MAXIMO_DA_FOTO = 1080;
const QUALIDADE_DO_JPEG = 0.8;

export class ErroDaFoto extends Error {}

export function medidasReduzidas(largura: number, altura: number) {
  const escala = Math.min(1, LADO_MAXIMO_DA_FOTO / Math.max(largura, altura));
  return {
    largura: Math.max(1, Math.round(largura * escala)),
    altura: Math.max(1, Math.round(altura * escala)),
  };
}

async function abrir(arquivo: Blob): Promise<HTMLImageElement> {
  const endereco = URL.createObjectURL(arquivo);
  try {
    const imagem = new Image();
    imagem.src = endereco;
    await imagem.decode();
    return imagem;
  } finally {
    URL.revokeObjectURL(endereco);
  }
}

export async function reduzirFoto(arquivo: Blob): Promise<Blob> {
  if (!arquivo.type.startsWith("image/")) throw new ErroDaFoto("Escolha uma imagem.");
  let imagem: HTMLImageElement;
  try {
    imagem = await abrir(arquivo);
  } catch {
    throw new ErroDaFoto("Não foi possível abrir essa foto. Escolha outra.");
  }
  const { largura, altura } = medidasReduzidas(imagem.naturalWidth, imagem.naturalHeight);
  const tela = document.createElement("canvas");
  tela.width = largura;
  tela.height = altura;
  const contexto = tela.getContext("2d");
  if (!contexto) throw new ErroDaFoto("Não foi possível preparar a foto. Tente de novo.");
  contexto.fillStyle = "#ffffff";
  contexto.fillRect(0, 0, largura, altura);
  contexto.drawImage(imagem, 0, 0, largura, altura);
  const reduzida = await new Promise<Blob | null>((resolver) =>
    tela.toBlob(resolver, "image/jpeg", QUALIDADE_DO_JPEG),
  );
  if (!reduzida) throw new ErroDaFoto("Não foi possível preparar a foto. Tente de novo.");
  return reduzida;
}
