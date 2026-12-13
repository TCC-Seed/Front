import TelaDaConta from "@/components/conta/TelaDaConta";
import ConteudoDoFaq from "@/components/faq/ConteudoDoFaq";
import { CAMINHO_DO_REGISTRO } from "@/lib/historico/caminhos";

export default function FaqPage() {
  return (
    <TelaDaConta titulo="Perguntas frequentes" voltarPara={CAMINHO_DO_REGISTRO}>
      <ConteudoDoFaq />
    </TelaDaConta>
  );
}
