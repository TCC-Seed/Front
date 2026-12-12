import { useState } from "react";
import TelaDaConta from "@/components/conta/TelaDaConta";
import PerguntaDoFaq from "@/components/faq/PerguntaDoFaq";
import CampoDeTexto from "@/components/formulario/CampoDeTexto";
import { filtrarPerguntas, PERGUNTAS } from "@/lib/faq/perguntas";
import { CAMINHO_DO_REGISTRO } from "@/lib/historico/caminhos";

export default function FaqPage() {
  const [busca, setBusca] = useState("");
  const encontradas = filtrarPerguntas(PERGUNTAS, busca);
  return (
    <TelaDaConta titulo="Perguntas frequentes" voltarPara={CAMINHO_DO_REGISTRO}>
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
    </TelaDaConta>
  );
}
