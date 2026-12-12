import { ChevronRight, Clock } from "lucide-react";
import { Link } from "react-router";
import type { Evento } from "@/lib/api/eventos";
import { periodoDoEvento } from "@/lib/eventos/formatar";
import { etiquetasDaPublicacao } from "@/lib/feed/publicacoes";

type Props = {
  rotulo: string;
  eventos: readonly Evento[];
  caminhoDe: (evento: Evento) => string;
};

export default function ListaDeEventos({ rotulo, eventos, caminhoDe }: Props) {
  return (
    <ul aria-label={rotulo} className="flex flex-col gap-3">
      {eventos.map((evento) => (
        <li key={evento.id}>
          <Link
            to={caminhoDe(evento)}
            className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-tinta/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta"
          >
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="font-titulo text-lg font-bold break-words">{evento.titulo}</span>
              <span className="flex items-center gap-1 text-sm text-tinta/80">
                <Clock aria-hidden className="size-4" />
                {periodoDoEvento(evento)}
              </span>
              {evento.categorias.length > 0 && (
                <span className="text-sm font-semibold text-menta-escuro">
                  {etiquetasDaPublicacao(evento.categorias).join(" · ")}
                </span>
              )}
            </span>
            <ChevronRight aria-hidden className="size-5 shrink-0" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
