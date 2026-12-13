import { useOutletContext } from "react-router";
import TelaDaConta from "@/components/conta/TelaDaConta";
import FormularioDoFuncionario from "@/components/formularios/FormularioDoFuncionario";
import { criarFormulario } from "@/lib/api/formularios";
import type { Sessao } from "@/lib/api/tipos";
import { CAMINHO_DOS_FORMULARIOS_DO_FUNCIONARIO } from "@/lib/formularios/caminhos";

const VAZIO = { titulo: "", perguntas: [""], prazo: "" };

export default function NovoFormularioPage() {
  const { username } = useOutletContext<Sessao>();
  return (
    <TelaDaConta titulo="Novo formulário" voltarPara={CAMINHO_DOS_FORMULARIOS_DO_FUNCIONARIO}>
      <FormularioDoFuncionario
        username={username}
        inicial={VAZIO}
        rotuloDoEnviar="Salvar formulário"
        avisoDeSucesso="Formulário criado."
        salvar={criarFormulario}
      />
    </TelaDaConta>
  );
}
