import { useId, type Ref } from "react";
import { NOTAS } from "@/lib/registro/notas";
import type { Secao } from "@/lib/registro/secoes";
import type { Nota } from "@/lib/registro/tipos";
import CarinhaDaNota from "./CarinhaDaNota";

export const MENSAGEM_SECAO_SEM_NOTA = "Dê uma nota para esta seção.";

type PropsDaSecao = {
  secao: Secao;
  nota: Nota | undefined;
  aoEscolher: (nota: Nota) => void;
  semNota: boolean;
  ref?: Ref<HTMLInputElement>;
};

export default function SecaoDoRegistro({ secao, nota, aoEscolher, semNota, ref }: PropsDaSecao) {
  const id = useId();
  const idDoErro = `${id}-erro`;
  return (
    <fieldset
      aria-invalid={semNota || undefined}
      aria-describedby={semNota ? idDoErro : undefined}
      className="rounded-2xl border-2 border-transparent px-3 py-3 aria-invalid:border-red-700"
    >
      <legend className="px-1 font-titulo text-lg font-semibold">{secao.rotulo}</legend>
      <div className="mt-1 flex justify-between gap-1">
        {NOTAS.map((descricao, indice) => (
          <label key={descricao.valor} className="flex min-h-11 min-w-11 cursor-pointer p-0.5">
            <input
              ref={indice === 0 ? ref : undefined}
              type="radio"
              name={secao.campo}
              value={descricao.valor}
              aria-label={descricao.nome}
              checked={nota === descricao.valor}
              onChange={() => aoEscolher(descricao.valor)}
              className="peer sr-only"
            />
            <CarinhaDaNota
              nota={descricao}
              selecionada={nota === descricao.valor}
              haEscolhida={nota !== undefined}
            />
          </label>
        ))}
      </div>
      {semNota && (
        <p id={idDoErro} className="mt-2 text-sm text-red-700">
          {MENSAGEM_SECAO_SEM_NOTA}
        </p>
      )}
    </fieldset>
  );
}
