import { descricaoDaMedia, formatarMedia } from "@/lib/painel/resumo";

type Props = {
  media: number | null;
  comNota: number;
  grande?: boolean;
};

const NOTA_MAXIMA = 5;

function registrosComNota(quantos: number) {
  return quantos === 1 ? "em 1 registro" : `em ${quantos.toLocaleString("pt-BR")} registros`;
}

export default function BarraDaMedia({ media, comNota, grande = false }: Props) {
  if (media === null) return <p className="text-sm text-tinta/70">Sem notas no período</p>;
  const { nome, cor } = descricaoDaMedia(media);
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between gap-2">
        <span className={grande ? "font-titulo text-2xl font-bold" : "font-semibold"}>
          {`${formatarMedia(media)} · ${nome}`}
        </span>
        <span className="text-sm text-tinta/70">{registrosComNota(comNota)}</span>
      </div>
      <div aria-hidden className={`w-full rounded-full bg-tinta/10 ${grande ? "h-3" : "h-2"}`}>
        <div
          data-testid="barra-da-media"
          className={`h-full rounded-full ${cor}`}
          style={{ width: `${(media / NOTA_MAXIMA) * 100}%` }}
        />
      </div>
    </div>
  );
}
