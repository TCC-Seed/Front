import { useId } from "react";
import type { MediaDaSecao } from "@/lib/painel/resumo";
import BarraDaMedia from "./BarraDaMedia";

type Props = {
  secoes: readonly MediaDaSecao[];
};

export default function MediasPorSecao({ secoes }: Props) {
  const idDoTitulo = useId();
  const idDoDestaque = useId();
  const [destaque, ...outras] = secoes;
  return (
    <section aria-labelledby={idDoTitulo} className="flex flex-col gap-4">
      <h2 id={idDoTitulo} className="font-titulo text-xl font-bold">
        Média por seção
      </h2>
      {destaque && (
        <section
          aria-labelledby={idDoDestaque}
          className="flex flex-col gap-2 rounded-2xl border-2 border-menta px-4 py-3"
        >
          <h3 id={idDoDestaque} className="font-semibold">
            {destaque.rotulo}
          </h3>
          <BarraDaMedia media={destaque.media} comNota={destaque.comNota} grande />
        </section>
      )}
      <ul className="flex flex-col gap-4">
        {outras.map(({ campo, rotulo, media, comNota }) => (
          <li key={campo} aria-label={rotulo} className="flex flex-col gap-1">
            <span>{rotulo}</span>
            <BarraDaMedia media={media} comNota={comNota} />
          </li>
        ))}
      </ul>
    </section>
  );
}
