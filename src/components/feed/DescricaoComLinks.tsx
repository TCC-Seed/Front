import { useState } from "react";
import { cortarDescricao, partesComLinks } from "@/lib/feed/texto";

export default function DescricaoComLinks({ texto }: { texto: string }) {
  const [inteira, setInteira] = useState(false);
  const corte = cortarDescricao(texto);
  const mostrado = inteira ? texto : corte.texto;
  return (
    <div className="flex flex-col items-start gap-1">
      <p className="whitespace-pre-line break-words">
        {partesComLinks(mostrado).map((parte, posicao) =>
          parte.tipo === "link" ? (
            <a
              key={`${posicao}-${parte.conteudo}`}
              href={parte.conteudo}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-tinta"
            >
              {parte.conteudo}
            </a>
          ) : (
            <span key={`${posicao}-${parte.conteudo}`}>{parte.conteudo}</span>
          ),
        )}
      </p>
      {corte.cortada && (
        <button
          type="button"
          aria-expanded={inteira}
          onClick={() => setInteira((atual) => !atual)}
          className="min-h-11 font-semibold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-tinta"
        >
          {inteira ? "Ver menos" : "Ver mais"}
        </button>
      )}
    </div>
  );
}
