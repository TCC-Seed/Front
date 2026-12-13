import { useId } from "react";
import { SECOES } from "@/lib/registro/secoes";

type Props = {
  selecionadas: readonly string[];
  erro?: string;
  aoAlternar: (rotulo: string, marcada: boolean) => void;
};

export default function CaixasDasSecoes({ selecionadas, erro, aoAlternar }: Props) {
  const id = useId();
  return (
    <fieldset
      aria-invalid={erro ? true : undefined}
      aria-describedby={erro ? `${id}-erro` : undefined}
      tabIndex={erro ? -1 : undefined}
      className="flex flex-col gap-1"
    >
      <legend className="text-sm font-semibold text-gray-700">Seções</legend>
      {SECOES.map(({ campo, rotulo }) => (
        <label key={campo} className="flex min-h-11 items-center gap-3">
          <input
            type="checkbox"
            name="secoes"
            value={rotulo}
            checked={selecionadas.includes(rotulo)}
            onChange={(evento) => aoAlternar(rotulo, evento.target.checked)}
            className="size-5 accent-menta-escuro"
          />
          {rotulo}
        </label>
      ))}
      {erro && (
        <p id={`${id}-erro`} className="mt-1 text-sm text-red-700">
          {erro}
        </p>
      )}
    </fieldset>
  );
}
