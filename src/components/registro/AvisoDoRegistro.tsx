import { formatarDiaEMes } from "@/lib/datas/brasilia";

type PropsDoAviso = {
  enviado: boolean;
  recusado: string | null;
  aoEntender: () => void;
};

export default function AvisoDoRegistro({ enviado, recusado, aoEntender }: PropsDoAviso) {
  if (!enviado && recusado === null) return null;
  return (
    <div className="mx-auto flex w-full max-w-(--breakpoint-sm) flex-col gap-2 px-4 pt-3">
      {enviado && (
        <output className="rounded-xl bg-menta/25 px-4 py-3 font-semibold">Registro enviado</output>
      )}
      {recusado !== null && (
        <div
          role="alert"
          className="flex flex-col gap-2 rounded-xl border-2 border-red-700 px-4 py-3"
        >
          <p>{`O registro de ${formatarDiaEMes(recusado)} não pôde ser enviado: passou o prazo.`}</p>
          <button
            type="button"
            onClick={aoEntender}
            className="min-h-11 self-end rounded-full bg-menta px-6 font-semibold text-tinta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-menta-escuro"
          >
            Entendi
          </button>
        </div>
      )}
    </div>
  );
}
