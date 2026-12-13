import { useId, type ReactNode } from "react";
import { enderecoDaImagem, type Publicacao } from "@/lib/api/publicacoes";
import { formatarDataLonga } from "@/lib/datas/brasilia";
import { etiquetasDaPublicacao } from "@/lib/feed/publicacoes";
import DescricaoComLinks from "./DescricaoComLinks";

type Props = { publicacao: Publicacao; acoes?: ReactNode };

export default function CartaoDaPublicacao({ publicacao, acoes }: Props) {
  const idDoTitulo = useId();
  const { titulo, descricao, dataPublicacao, categorias } = publicacao;
  const imagem = enderecoDaImagem(publicacao);
  return (
    <li>
      <article
        aria-labelledby={idDoTitulo}
        className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-tinta/10"
      >
        {imagem && (
          <img
            src={imagem}
            alt="Foto da publicação"
            loading="lazy"
            className="max-h-80 w-full rounded-xl object-cover"
          />
        )}
        <header className="flex flex-col gap-1">
          <h2 id={idDoTitulo} className="font-titulo text-xl font-bold break-words">
            {titulo}
          </h2>
          <p className="text-sm text-tinta/80">{formatarDataLonga(dataPublicacao)}</p>
        </header>
        {categorias.length > 0 && (
          <ul aria-label="Seções" className="flex flex-wrap gap-2">
            {etiquetasDaPublicacao(categorias).map((categoria) => (
              <li
                key={categoria}
                className="rounded-full bg-menta/40 px-3 py-1 text-sm font-semibold"
              >
                {categoria}
              </li>
            ))}
          </ul>
        )}
        {descricao && <DescricaoComLinks texto={descricao} />}
        {acoes}
      </article>
    </li>
  );
}
