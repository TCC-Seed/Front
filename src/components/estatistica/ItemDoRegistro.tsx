import { ChevronRight, CloudOff, NotebookPen } from "lucide-react";
import { Link } from "react-router";
import SeloDaNota from "@/components/registro/SeloDaNota";
import { formatarDataLonga } from "@/lib/datas/brasilia";
import { caminhoDoDetalhe, CAMINHO_DO_REGISTRO } from "@/lib/historico/caminhos";
import type { ItemDoHistorico } from "@/lib/historico/itens";
import { NOTAS } from "@/lib/registro/notas";
import { SECOES } from "@/lib/registro/secoes";

type Props = { item: ItemDoHistorico; hoje: string };

export default function ItemDoRegistro({ item, hoje }: Props) {
  const destino =
    item.pendente || item.id === undefined || item.data === hoje
      ? CAMINHO_DO_REGISTRO
      : caminhoDoDetalhe(item.id);
  const geral =
    item.geral === null
      ? "Bem-estar geral sem nota"
      : `Bem-estar geral: ${NOTAS[item.geral - 1]?.nome ?? ""}`;
  return (
    <li>
      <Link
        to={destino}
        className="flex min-h-16 items-center gap-3 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta"
      >
        {item.geral === null ? (
          <span
            aria-hidden
            className="size-10 shrink-0 rounded-full border-2 border-dashed border-tinta/30"
          />
        ) : (
          <SeloDaNota nota={item.geral} />
        )}
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="font-semibold">{formatarDataLonga(item.data)}</span>
          <span className="text-sm text-tinta/80">
            {geral} · {item.avaliadas} de {SECOES.length} seções
          </span>
          {(item.comAnotacao || item.pendente) && (
            <span className="flex flex-wrap gap-x-3 text-sm text-tinta/80">
              {item.comAnotacao && (
                <span className="flex items-center gap-1">
                  <NotebookPen aria-hidden className="size-4" />
                  Com anotação
                </span>
              )}
              {item.pendente && (
                <span className="flex items-center gap-1 font-semibold text-tinta">
                  <CloudOff aria-hidden className="size-4" />
                  Aguardando envio
                </span>
              )}
            </span>
          )}
        </span>
        <ChevronRight aria-hidden className="size-5 shrink-0 opacity-60" />
      </Link>
    </li>
  );
}
