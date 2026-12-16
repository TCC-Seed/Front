import BarrasPorCarinha from "@/components/estatistica/BarrasPorCarinha";
import { resumoDaEscala } from "@/lib/formularios/escala";
import { formatarMedia, nomeDaMedia } from "@/lib/painel/resumo";

type Props = { respostas: readonly string[]; idDoTitulo: string };

export default function ResultadoDaEscala({ respostas, idDoTitulo }: Props) {
  const { contagem, avaliadas, media } = resumoDaEscala(respostas);
  if (media === null) return <p className="text-tinta/70">Ninguém respondeu esta pergunta.</p>;
  return (
    <div className="flex flex-col gap-3">
      <p>
        <span className="text-2xl font-bold tabular-nums">{formatarMedia(media)}</span>
        <span className="text-tinta/80"> de 5 · {nomeDaMedia(media)}</span>
        <span className="block text-sm text-tinta/80">
          {avaliadas === 1 ? "1 estudante respondeu" : `${avaliadas} estudantes responderam`}
        </span>
      </p>
      <BarrasPorCarinha contagem={contagem} total={avaliadas} idDoTitulo={idDoTitulo} />
    </div>
  );
}
