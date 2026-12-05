const COR_HEX = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i;

function canalLinear(hex: string) {
  const proporcao = Number.parseInt(hex, 16) / 255;
  return proporcao <= 0.04045 ? proporcao / 12.92 : ((proporcao + 0.055) / 1.055) ** 2.4;
}

function luminancia(cor: string) {
  const canais = COR_HEX.exec(cor);
  if (!canais) throw new Error(`Cor inválida: ${JSON.stringify(cor)}`);
  const [, r = "", g = "", b = ""] = canais;
  return 0.2126 * canalLinear(r) + 0.7152 * canalLinear(g) + 0.0722 * canalLinear(b);
}

export function razaoDeContraste(texto: string, fundo: string) {
  const a = luminancia(texto);
  const b = luminancia(fundo);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
