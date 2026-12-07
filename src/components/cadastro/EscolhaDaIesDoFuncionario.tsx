import type { ModoDaIes } from "@/lib/cadastro/dados";

const OPCOES: { modo: ModoDaIes; rotulo: string }[] = [
  { modo: "nova", rotulo: "Cadastrar uma IES nova" },
  { modo: "existente", rotulo: "Entrar numa IES que já está no Seed" },
];

type PropsDaEscolha = {
  modo: ModoDaIes;
  aoMudar: (modo: ModoDaIes) => void;
};

export default function EscolhaDaIesDoFuncionario({ modo, aoMudar }: PropsDaEscolha) {
  return (
    <div className="flex flex-col gap-1">
      {OPCOES.map((opcao) => (
        <label key={opcao.modo} className="flex min-h-11 cursor-pointer items-center gap-3">
          <input
            type="radio"
            name="modoDaIes"
            value={opcao.modo}
            checked={modo === opcao.modo}
            onChange={() => aoMudar(opcao.modo)}
            className="size-5 shrink-0 accent-menta-escuro"
          />
          {opcao.rotulo}
        </label>
      ))}
    </div>
  );
}
