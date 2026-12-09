import { NOTAS } from "@/lib/registro/notas";
import type { Nota } from "@/lib/registro/tipos";
import { ICONES_DAS_NOTAS } from "./iconesDasNotas";

type Props = { nota: Nota; tamanho?: "pequeno" | "medio" };

const TAMANHOS = {
  pequeno: { selo: "size-8", icone: "size-5" },
  medio: { selo: "size-10", icone: "size-6" },
} as const;

export default function SeloDaNota({ nota, tamanho = "medio" }: Props) {
  const Icone = ICONES_DAS_NOTAS[nota];
  const cor = NOTAS[nota - 1]?.cor ?? "";
  const classes = TAMANHOS[tamanho];
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-full ${classes.selo} ${cor}`}
    >
      <Icone className={`${classes.icone} text-tinta`} strokeWidth={2} />
    </span>
  );
}
