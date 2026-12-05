import { Navigate } from "react-router";
import { telaInicial } from "@/lib/sessao/destino";
import ComSessao from "./ComSessao";

export default function EntradaDoApp() {
  return (
    <ComSessao>
      {(sessao) => <Navigate to={sessao ? telaInicial(sessao.tipo) : "/entrar"} replace />}
    </ComSessao>
  );
}
