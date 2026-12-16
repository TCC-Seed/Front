import CarinhaDaNota from "@/components/registro/CarinhaDaNota";
import { notaDaResposta } from "@/lib/formularios/escala";
import { NOTAS } from "@/lib/registro/notas";

type Props = {
  enunciado: string;
  nome: string;
  valor: string;
  somenteLeitura: boolean;
  aoMudar: (valor: string) => void;
};

export default function PerguntaDeEscala({
  enunciado,
  nome,
  valor,
  somenteLeitura,
  aoMudar,
}: Props) {
  const nota = notaDaResposta(valor);
  return (
    <fieldset className="flex flex-col">
      <legend className="text-sm font-semibold text-gray-700">{enunciado}</legend>
      <div className="mt-2 flex justify-between gap-1">
        {NOTAS.map((descricao) => (
          <label
            key={descricao.valor}
            className="flex min-w-11 cursor-pointer flex-col items-center gap-1 p-0.5 has-disabled:cursor-default"
          >
            <input
              type="radio"
              name={nome}
              value={descricao.valor}
              aria-label={`${descricao.valor}, ${descricao.nome}`}
              checked={nota === descricao.valor}
              disabled={somenteLeitura}
              onChange={() => aoMudar(String(descricao.valor))}
              onClick={() => {
                if (nota === descricao.valor) aoMudar("");
              }}
              className="peer sr-only"
            />
            <CarinhaDaNota
              nota={descricao}
              selecionada={nota === descricao.valor}
              haEscolhida={nota !== null}
            />
            <span aria-hidden className="text-sm font-semibold">
              {descricao.valor}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
