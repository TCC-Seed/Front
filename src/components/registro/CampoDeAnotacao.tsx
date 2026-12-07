import { useId } from "react";

export const LIMITE_DA_ANOTACAO = 5000;
const CONTADOR_A_PARTIR_DE = 4500;
const AVISO_DE_PRIVACIDADE =
  "A equipe da sua IES pode ler suas anotações, sem saber que são suas. Não escreva seu nome nem dados que identifiquem você.";

type PropsDaAnotacao = {
  valor: string;
  aoMudar: (valor: string) => void;
};

export default function CampoDeAnotacao({ valor, aoMudar }: PropsDaAnotacao) {
  const id = useId();
  const idDoAviso = `${id}-aviso`;
  return (
    <div className="flex flex-col">
      <label htmlFor={id} className="text-sm font-semibold text-gray-700">
        Anotação (opcional)
      </label>
      <textarea
        id={id}
        value={valor}
        maxLength={LIMITE_DA_ANOTACAO}
        aria-describedby={idDoAviso}
        onChange={(evento) => aoMudar(evento.target.value)}
        rows={4}
        className="mt-1 w-full rounded-lg border-2 border-tinta bg-transparent p-2 font-texto text-lg outline-none focus-visible:border-menta-escuro"
      />
      <p id={idDoAviso} className="mt-1 text-sm text-gray-700">
        {AVISO_DE_PRIVACIDADE}
      </p>
      <p aria-live="polite" className="mt-1 self-end text-sm text-gray-700">
        {valor.length >= CONTADOR_A_PARTIR_DE ? `${valor.length} de ${LIMITE_DA_ANOTACAO}` : ""}
      </p>
    </div>
  );
}
