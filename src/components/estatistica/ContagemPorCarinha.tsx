import { useId } from "react";
import type { ContagemPorNota } from "@/lib/estatistica/resumo";
import BarrasPorCarinha from "./BarrasPorCarinha";

type Props = { contagem: ContagemPorNota; avaliados: number };

export default function ContagemPorCarinha({ contagem, avaliados }: Props) {
  const idDoTitulo = useId();
  return (
    <section aria-labelledby={idDoTitulo} className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id={idDoTitulo} className="font-titulo text-xl font-bold">
          Dias em cada carinha
        </h2>
        <p className="text-sm text-tinta/80">
          {avaliados === 1 ? "1 dia avaliado" : `${avaliados} dias avaliados`}
        </p>
      </div>
      <BarrasPorCarinha contagem={contagem} total={avaliados} idDoTitulo={idDoTitulo} />
    </section>
  );
}
