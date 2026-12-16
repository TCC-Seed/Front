import SeloDaNota from "@/components/registro/SeloDaNota";
import type { ContagemPorNota } from "@/lib/estatistica/resumo";
import { NOTAS } from "@/lib/registro/notas";

type Props = { contagem: ContagemPorNota; total: number; idDoTitulo: string };

const DA_MELHOR_PARA_A_PIOR = NOTAS.toReversed();

export default function BarrasPorCarinha({ contagem, total, idDoTitulo }: Props) {
  return (
    <ul aria-labelledby={idDoTitulo} className="flex flex-col gap-2">
      {DA_MELHOR_PARA_A_PIOR.map(({ valor, nome, cor }) => {
        const quantos = contagem[valor];
        const largura = total === 0 ? 0 : (quantos / total) * 100;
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
  );
}
