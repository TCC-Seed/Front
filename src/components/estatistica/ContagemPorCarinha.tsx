import { useId } from "react";
import SeloDaNota from "@/components/registro/SeloDaNota";
import type { ContagemPorNota } from "@/lib/estatistica/resumo";
import { NOTAS } from "@/lib/registro/notas";

type Props = { contagem: ContagemPorNota; avaliados: number };

const DA_MELHOR_PARA_A_PIOR = NOTAS.toReversed();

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
      <ul aria-labelledby={idDoTitulo} className="flex flex-col gap-2">
        {DA_MELHOR_PARA_A_PIOR.map(({ valor, nome, cor }) => {
          const quantos = contagem[valor];
          const largura = avaliados === 0 ? 0 : (quantos / avaliados) * 100;
          return (
            <li key={valor} className="flex items-center gap-3">
              <SeloDaNota nota={valor} tamanho="pequeno" />
              <span className="w-24 shrink-0 text-sm">{nome}</span>
              <span aria-hidden className="h-3 flex-1 overflow-hidden rounded-full bg-tinta/10">
                <span
                  className={`block h-full rounded-full ${cor}`}
                  style={{ width: `${largura}%` }}
                />
              </span>
              <span className="w-6 text-right font-semibold tabular-nums">{quantos}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
