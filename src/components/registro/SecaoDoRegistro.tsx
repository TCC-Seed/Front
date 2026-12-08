import { useId, type Ref } from "react";
import { NOTAS } from "@/lib/registro/notas";
import { ehObrigatoria, type Secao } from "@/lib/registro/secoes";
import type { Nota } from "@/lib/registro/tipos";
import CarinhaDaNota from "./CarinhaDaNota";
import ExplicacaoDaSecao from "./ExplicacaoDaSecao";

export const MENSAGEM_SECAO_SEM_NOTA = "Dê uma nota para esta seção.";

type PropsDaSecao = {
  secao: Secao;
  nota: Nota | null | undefined;
  aoEscolher: (nota: Nota) => void;
  aoDesmarcar?: () => void;
  aoPular?: () => void;
  semNota: boolean;
  ref?: Ref<HTMLInputElement>;
};

export default function SecaoDoRegistro({
  secao,
  nota,
  aoEscolher,
  aoDesmarcar,
  aoPular,
  semNota,
  ref,
}: PropsDaSecao) {
  const id = useId();
  const idDoErro = `${id}-erro`;
  const idDoNome = `${id}-nome`;
  const pulada = nota === null;
  return (
    <fieldset
      aria-labelledby={idDoNome}
      aria-invalid={semNota || undefined}
      aria-describedby={semNota ? idDoErro : undefined}
      className="relative rounded-2xl border-2 border-transparent px-3 py-3 aria-invalid:border-red-700"
    >
      <legend className="px-1 font-titulo text-lg font-semibold">
        <span id={idDoNome}>
          {secao.rotulo}
          {ehObrigatoria(secao) && " "}
          {ehObrigatoria(secao) && (
            <span className="font-texto text-sm font-normal text-gray-700">(obrigatória)</span>
          )}
        </span>
        {secao.descricao && <ExplicacaoDaSecao rotulo={secao.rotulo} descricao={secao.descricao} />}
      </legend>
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
              onClick={() => {
                if (nota === descricao.valor) aoDesmarcar?.();
              }}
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
      {aoPular && (
        <div className="mt-1 flex justify-end">
          <button
            type="button"
            aria-pressed={pulada}
            onClick={aoPular}
            className="min-h-11 min-w-20 rounded-full border-2 border-gray-400 px-4 text-sm font-semibold text-gray-700 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-menta-escuro aria-pressed:border-tinta aria-pressed:bg-gray-200 aria-pressed:text-tinta"
          >
            Pular
          </button>
        </div>
      )}
      {semNota && (
        <p id={idDoErro} className="mt-2 text-sm text-red-700">
          {MENSAGEM_SECAO_SEM_NOTA}
        </p>
      )}
    </fieldset>
  );
}
