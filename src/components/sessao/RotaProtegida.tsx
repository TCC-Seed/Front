import { Navigate, Outlet, useLocation } from "react-router";
import type { TipoUsuario } from "@/lib/api/tipos";
import { telaInicial } from "@/lib/sessao/destino";
import ComSessao from "./ComSessao";

type Props = {
  papel?: TipoUsuario;
};

export default function RotaProtegida({ papel }: Props) {
  const { pathname, search, hash } = useLocation();
  return (
    <ComSessao>
      {(sessao) => {
        if (!sessao) {
          const consulta = new URLSearchParams({ voltar: pathname + search + hash });
          return <Navigate to={`/entrar?${consulta}`} replace />;
        }
        if (papel && sessao.tipo !== papel)
          return <Navigate to={telaInicial(sessao.tipo)} replace />;
        return <Outlet context={sessao} />;
      }}
    </ComSessao>
  );
}
