import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Evento } from "@/lib/api/eventos";
import { mesVizinho, nomeDoMes, semanasDoMes } from "@/lib/eventos/calendario";

const DIAS_DA_SEMANA = [
  ["D", "Domingo"],
  ["S", "Segunda"],
  ["T", "Terça"],
  ["Q", "Quarta"],
  ["Q", "Quinta"],
  ["S", "Sexta"],
  ["S", "Sábado"],
] as const;

type Props = {
  mes: string;
  hoje: string;
  porDia: ReadonlyMap<string, readonly Evento[]>;
  diaEscolhido: string | null;
  aoEscolherDia: (dia: string) => void;
  aoMudarMes: (mes: string) => void;
};

function rotuloDoDia(data: string, quantos: number): string {
  const [, mes = "", dia = ""] = data.split("-");
  const base = `${Number(dia)}/${mes}`;
  if (quantos === 0) return base;
  return `${base}, ${quantos} ${quantos === 1 ? "evento" : "eventos"}`;
}

const SETA =
  "flex size-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-tinta hover:bg-tinta/5";

export default function GradeDoMes({
  mes,
  hoje,
  porDia,
  diaEscolhido,
  aoEscolherDia,
  aoMudarMes,
}: Props) {
  const nome = nomeDoMes(mes);
  return (
    <div className="flex flex-col gap-2 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-tinta/10">
      <div className="flex items-center justify-between">
        <button
          type="button"
          aria-label="Mês anterior"
          onClick={() => aoMudarMes(mesVizinho(mes, -1))}
          className={SETA}
        >
          <ChevronLeft aria-hidden className="size-6" />
        </button>
        <h2 aria-live="polite" className="font-titulo text-xl font-bold">
          {nome}
        </h2>
        <button
          type="button"
          aria-label="Próximo mês"
          onClick={() => aoMudarMes(mesVizinho(mes, 1))}
          className={SETA}
        >
          <ChevronRight aria-hidden className="size-6" />
        </button>
      </div>
      <table aria-label={`Dias de ${nome}`} className="w-full table-fixed border-collapse">
        <thead>
          <tr>
            {DIAS_DA_SEMANA.map(([letra, nomeDoDia]) => (
              <th
                key={nomeDoDia}
                scope="col"
                abbr={nomeDoDia}
                className="pb-1 text-sm font-semibold text-tinta/70"
              >
                {letra}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {semanasDoMes(mes).map((semana) => (
            <tr key={semana[0]?.data}>
              {semana.map(({ data, doMes }) => {
                if (!doMes) {
                  return (
                    <td key={data} aria-hidden className="text-center text-tinta/30">
                      {Number(data.slice(8))}
                    </td>
                  );
                }
                const quantos = porDia.get(data)?.length ?? 0;
                const escolhido = data === diaEscolhido;
                const ehHoje = data === hoje;
                return (
                  <td key={data} className="p-0.5 text-center">
                    <button
                      type="button"
                      aria-label={rotuloDoDia(data, quantos)}
                      aria-pressed={escolhido}
                      aria-current={ehHoje ? "date" : undefined}
                      onClick={() => aoEscolherDia(data)}
                      className={`relative mx-auto flex h-11 w-full max-w-11 flex-col items-center justify-center rounded-full font-semibold focus-visible:outline-2 focus-visible:outline-tinta ${
                        escolhido
                          ? "bg-tinta text-white"
                          : ehHoje
                            ? "bg-menta text-tinta"
                            : "hover:bg-tinta/5"
                      }`}
                    >
                      {Number(data.slice(8))}
                      {quantos > 0 && (
                        <span
                          aria-hidden
                          className={`absolute bottom-1 size-1.5 rounded-full ${
                            escolhido ? "bg-white" : "bg-menta-escuro"
                          }`}
                        />
                      )}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
