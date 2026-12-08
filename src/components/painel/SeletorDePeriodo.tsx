import { OPCOES_DE_PERIODO, rotuloDoPeriodo, type DiasDoPeriodo } from "@/lib/painel/periodo";

type Props = {
  valor: DiasDoPeriodo;
  aoEscolher: (dias: DiasDoPeriodo) => void;
};

export default function SeletorDePeriodo({ valor, aoEscolher }: Props) {
  return (
    <fieldset className="flex gap-2">
      <legend className="sr-only">Período</legend>
      {OPCOES_DE_PERIODO.map((dias) => {
        const escolhido = dias === valor;
        return (
          <button
            key={dias}
            type="button"
            aria-pressed={escolhido}
            onClick={() => aoEscolher(dias)}
            className={`min-h-11 flex-1 rounded-full border-2 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-menta-escuro ${
              escolhido ? "border-menta-escuro bg-menta" : "border-tinta/20 bg-white"
            }`}
          >
            {rotuloDoPeriodo(dias)}
          </button>
        );
      })}
    </fieldset>
  );
}
