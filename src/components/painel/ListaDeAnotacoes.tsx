import { useId, useState } from "react";
import { formatarDiaEMes } from "@/lib/datas/brasilia";
import type { AnotacaoDoPainel } from "@/lib/painel/resumo";

export const ANOTACOES_POR_VEZ = 20;

type Props = {
  anotacoes: readonly AnotacaoDoPainel[];
};

export default function ListaDeAnotacoes({ anotacoes }: Props) {
  const idDoTitulo = useId();
  const [mostrando, setMostrando] = useState(ANOTACOES_POR_VEZ);
  const visiveis = anotacoes.slice(0, mostrando);
  return (
    <section aria-labelledby={idDoTitulo} className="flex flex-col gap-3">
      <h2 id={idDoTitulo} className="font-titulo text-xl font-bold">
        Anotações
      </h2>
      {anotacoes.length === 0 ? (
        <p className="text-tinta/70">Nenhuma anotação neste período.</p>
      ) : (
        <ul aria-labelledby={idDoTitulo} className="flex flex-col gap-3">
          {visiveis.map(({ id, data, codigo, texto }) => (
            <li key={id} className="flex flex-col gap-1 rounded-2xl bg-tinta/5 px-4 py-3">
              <span className="text-sm text-tinta/70">
                {formatarDiaEMes(data)} · Estudante {codigo}
              </span>
              <p className="break-words whitespace-pre-line">{texto}</p>
            </li>
          ))}
        </ul>
      )}
      {mostrando < anotacoes.length && (
        <button
          type="button"
          onClick={() => setMostrando((atual) => atual + ANOTACOES_POR_VEZ)}
          className="min-h-11 self-center rounded-full border-2 border-menta-escuro px-6 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-menta-escuro"
        >
          Ver mais
        </button>
      )}
    </section>
  );
}
