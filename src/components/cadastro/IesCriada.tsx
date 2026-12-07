import { useEffect, useRef, useState } from "react";

type Situacao = "parada" | "copiada" | "falhou";

const MENSAGEM: Record<Situacao, string> = {
  parada: "",
  copiada: "Copiada!",
  falhou: "Selecione e copie a chave.",
};

type PropsDaIesCriada = {
  chave: string;
  aoIrParaOLogin: () => void;
};

export default function IesCriada({ chave, aoIrParaOLogin }: PropsDaIesCriada) {
  const [situacao, setSituacao] = useState<Situacao>("parada");
  const titulo = useRef<HTMLHeadingElement>(null);
  const textoDaChave = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    titulo.current?.focus();
  }, []);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(chave);
      setSituacao("copiada");
    } catch {
      if (textoDaChave.current) document.getSelection()?.selectAllChildren(textoDaChave.current);
      setSituacao("falhou");
    }
  }

  return (
    <section className="flex flex-col">
      <h1
        ref={titulo}
        tabIndex={-1}
        className="text-center font-titulo text-3xl font-bold outline-none"
      >
        IES criada
      </h1>
      <p className="mt-2 text-center font-titulo text-xl">Sua conta já foi criada.</p>

      <p className="mt-8 text-sm font-semibold text-gray-700">Chave de vínculo da sua IES</p>
      <p
        ref={textoDaChave}
        className="mt-1 rounded-xl border-2 border-tinta px-4 py-3 font-mono text-lg break-all select-all"
      >
        {chave}
      </p>

      <button
        type="button"
        onClick={() => void copiar()}
        className="mt-4 min-h-11 self-center rounded-full border-2 border-tinta px-6 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta"
      >
        Copiar chave
      </button>
      <output className="mt-2 block min-h-6 text-center font-semibold text-menta-escuro">
        {MENSAGEM[situacao]}
      </output>

      <p className="mt-4 rounded-xl bg-menta/25 px-4 py-3">
        Esta chave dá acesso de funcionário à sua IES. Envie só para colegas da equipe e nunca para
        estudantes.
      </p>

      <button
        type="button"
        onClick={aoIrParaOLogin}
        className="mx-auto mt-8 min-h-12 w-full max-w-60 rounded-full bg-menta font-titulo text-xl font-bold shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta"
      >
        Ir para o login
      </button>
    </section>
  );
}
