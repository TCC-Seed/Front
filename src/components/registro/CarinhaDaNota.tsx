import type { DescricaoDaNota } from "@/lib/registro/notas";
import { ICONES_DAS_NOTAS } from "./iconesDasNotas";

type PropsDaCarinha = {
  nota: DescricaoDaNota;
  selecionada: boolean;
  haEscolhida: boolean;
};

export default function CarinhaDaNota({ nota, selecionada, haEscolhida }: PropsDaCarinha) {
  const Icone = ICONES_DAS_NOTAS[nota.valor];
  const destaque = selecionada
    ? "ring-4 ring-tinta ring-offset-2"
    : haEscolhida
      ? "opacity-50"
      : "";
  return (
    <span
      data-testid="carinha"
      className={`flex size-11 items-center justify-center rounded-full transition peer-focus-visible:outline-3 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-menta-escuro ${nota.cor} ${destaque}`}
    >
      <Icone aria-hidden className="size-7 text-tinta" strokeWidth={2} />
    </span>
  );
}
