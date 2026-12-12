import { useOutletContext } from "react-router";
import TelaDaConta from "@/components/conta/TelaDaConta";
import FormularioDoEvento from "@/components/eventos/FormularioDoEvento";
import { criarEvento } from "@/lib/api/eventos";
import type { Sessao } from "@/lib/api/tipos";
import { CAMINHO_DOS_EVENTOS } from "@/lib/eventos/caminhos";
import { RASCUNHO_VAZIO } from "@/lib/eventos/rascunho";

export default function NovoEventoPage() {
  const { username } = useOutletContext<Sessao>();
  return (
    <TelaDaConta titulo="Novo evento" voltarPara={CAMINHO_DOS_EVENTOS}>
      <FormularioDoEvento
        username={username}
        inicial={RASCUNHO_VAZIO}
        rotuloDoEnviar="Salvar evento"
        rotuloEnviando="Salvando…"
        avisoDeSucesso="Evento criado."
        salvar={criarEvento}
      />
    </TelaDaConta>
  );
}
