import { Annoyed, Frown, Laugh, Meh, Smile, type LucideIcon } from "lucide-react";
import type { DescricaoDaNota } from "@/lib/registro/notas";
import type { Nota } from "@/lib/registro/tipos";

const ICONES: Record<Nota, LucideIcon> = {
  1: Frown,
  2: Annoyed,
  3: Meh,
  4: Smile,
  5: Laugh,
};

type PropsDaCarinha = {
  nota: DescricaoDaNota;
  selecionada: boolean;
  haEscolhida: boolean;
};

export default function CarinhaDaNota({ nota, selecionada, haEscolhida }: PropsDaCarinha) {
  const Icone = ICONES[nota.valor];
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
