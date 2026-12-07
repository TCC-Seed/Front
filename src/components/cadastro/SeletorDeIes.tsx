import { useId, useState } from "react";
import CampoDeSelecao from "@/components/formulario/CampoDeSelecao";
import CampoDeTexto from "@/components/formulario/CampoDeTexto";
import { filtrarIes, rotuloDaIes } from "@/lib/cadastro/ies";
import { useIes } from "@/lib/cadastro/useIes";

const LIMITE_SEM_BUSCA = 8;

export const MENSAGEM_SEM_IES =
  "Nenhuma IES no Seed ainda. Peça à equipe da sua instituição para cadastrá-la.";

type PropsDoSeletor = {
  valor: string;
  mensagemSemIes?: string;
  erro?: string;
  ref?: (elemento: HTMLElement | null) => void;
  aoMudar: (valor: string) => void;
  aoSair: () => void;
};

export default function SeletorDeIes({
  valor,
  mensagemSemIes = MENSAGEM_SEM_IES,
  erro,
  ref,
  aoMudar,
  aoSair,
}: PropsDoSeletor) {
  const consulta = useIes();
  const [busca, setBusca] = useState("");
  const idDoErro = useId();

  if (consulta.isError) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-sm font-semibold text-gray-700">IES</p>
        <p role="alert">Não foi possível carregar as IES.</p>
        <button
          ref={ref}
          type="button"
          onClick={() => void consulta.refetch()}
          aria-describedby={erro ? idDoErro : undefined}
          className="min-h-11 rounded-full bg-menta px-6 font-semibold text-tinta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-menta-escuro"
        >
          Tentar de novo
        </button>
        {erro && (
          <p id={idDoErro} className="text-sm text-red-700">
            {erro}
          </p>
        )}
      </div>
    );
  }

  const todas = consulta.data;
  if (todas?.length === 0) {
    return <p className="rounded-xl bg-menta/25 px-4 py-3">{mensagemSemIes}</p>;
  }

  const encontradas = new Set(filtrarIes(todas ?? [], busca).map((ies) => ies.id));
  const visiveis = (todas ?? []).filter(
    (ies) => encontradas.has(ies.id) || String(ies.id) === valor,
  );

  return (
    <>
      {todas && todas.length > LIMITE_SEM_BUSCA && (
        <CampoDeTexto
          rotulo="Buscar IES"
          type="search"
          value={busca}
          onChange={(evento) => setBusca(evento.target.value)}
          onKeyDown={(evento) => {
            if (evento.key === "Enter") evento.preventDefault();
          }}
          autoComplete="off"
          enterKeyHint="search"
        />
      )}
      <CampoDeSelecao
        ref={ref}
        rotulo="IES"
        erro={erro}
        disabled={!todas}
        value={todas ? valor : ""}
        onChange={(evento) => aoMudar(evento.target.value)}
        onBlur={aoSair}
      >
        <option value="">{todas ? "Escolha a IES" : "Carregando IES…"}</option>
        {visiveis.map((ies) => (
          <option key={ies.id} value={String(ies.id)}>
            {rotuloDaIes(ies)}
          </option>
        ))}
      </CampoDeSelecao>
      {todas && encontradas.size === 0 && (
        <p className="-mt-3 text-sm">Nenhuma IES com esse nome.</p>
      )}
    </>
  );
}
