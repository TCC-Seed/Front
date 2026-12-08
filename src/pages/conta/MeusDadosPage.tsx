import { useOutletContext } from "react-router";
import ComPerfil from "@/components/conta/ComPerfil";
import FormularioDosDados from "@/components/conta/FormularioDosDados";
import TelaDaConta from "@/components/conta/TelaDaConta";
import type { Sessao } from "@/lib/api/tipos";

export default function MeusDadosPage() {
  const { tipo } = useOutletContext<Sessao>();
  return (
    <TelaDaConta titulo="Meus dados">
      <ComPerfil tipo={tipo}>
        {(perfil) => <FormularioDosDados tipo={tipo} perfil={perfil} />}
      </ComPerfil>
    </TelaDaConta>
  );
}
