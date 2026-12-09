import { useState } from "react";
import PerguntaDoFaq from "@/components/faq/PerguntaDoFaq";
import CampoDeTexto from "@/components/formulario/CampoDeTexto";
import { filtrarPerguntas, PERGUNTAS } from "@/lib/faq/perguntas";

export default function FaqPage() {
  const [busca, setBusca] = useState("");
  const encontradas = filtrarPerguntas(PERGUNTAS, busca);
  return (
    <section className="flex flex-col gap-6 pt-4">
      <h1 className="font-titulo text-2xl font-bold">Perguntas frequentes</h1>
      <CampoDeTexto
        rotulo="Buscar"
        name="busca"
        type="search"
        autoComplete="off"
        value={busca}
        onChange={(evento) => setBusca(evento.target.value)}
      />
      {encontradas.length > 0 ? (
        <ul aria-label="Perguntas" className="flex flex-col divide-y divide-tinta/15">
          {encontradas.map((pergunta) => (
            <PerguntaDoFaq key={pergunta.pergunta} {...pergunta} />
          ))}
        </ul>
      ) : (
        <output>Nenhuma pergunta com “{busca.trim()}”.</output>
      )}
    </section>
  );
}
