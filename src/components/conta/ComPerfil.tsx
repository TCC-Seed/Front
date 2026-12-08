import type { ReactNode } from "react";
import Carregando from "@/components/estado/Carregando";
import ErroComTentarDeNovo from "@/components/estado/ErroComTentarDeNovo";
import type { PerfilDo, TipoUsuario } from "@/lib/api/tipos";
import { usePerfil } from "@/lib/conta/usePerfil";

type PropsDoComPerfil = {
  tipo: TipoUsuario;
  children: (perfil: PerfilDo<TipoUsuario>) => ReactNode;
};

export default function ComPerfil({ tipo, children }: PropsDoComPerfil) {
  const perfil = usePerfil(tipo);
  if (perfil.isPending) return <Carregando mensagem="Carregando seus dados…" />;
  if (perfil.isError) {
    return (
      <ErroComTentarDeNovo
        mensagem="Não foi possível carregar seus dados."
        aoTentar={() => void perfil.refetch()}
      />
    );
  }
  return children(perfil.data);
}
