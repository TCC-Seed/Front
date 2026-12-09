import { ChevronDown } from "lucide-react";
import { Link } from "react-router";
import type { Pergunta } from "@/lib/faq/perguntas";

export default function PerguntaDoFaq({ pergunta, paragrafos, lista, links }: Pergunta) {
  return (
    <li>
      <details className="group">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 py-3 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta [&::-webkit-details-marker]:hidden">
          {pergunta}
          <ChevronDown
            aria-hidden
            className="size-5 shrink-0 opacity-60 transition-transform group-open:rotate-180"
          />
        </summary>
        <div className="flex flex-col gap-3 pb-4 text-tinta/90">
          {paragrafos.map((paragrafo) => (
            <p key={paragrafo}>{paragrafo}</p>
          ))}
          {lista && (
            <ul className="flex flex-col gap-2">
              {lista.map(({ titulo, texto }) => (
                <li key={titulo}>
                  <span className="font-semibold text-tinta">{titulo}</span> — {texto}
                </li>
              ))}
            </ul>
          )}
          {links && (
            <p className="flex flex-wrap gap-x-4 gap-y-2">
              {links.map(({ texto, para }) => (
                <Link
                  key={para}
                  to={para}
                  className="font-semibold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta"
                >
                  {texto}
                </Link>
              ))}
            </p>
          )}
        </div>
      </details>
    </li>
  );
}
