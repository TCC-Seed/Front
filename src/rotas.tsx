import { Navigate, type RouteObject } from "react-router";
import EmConstrucao from "@/components/estado/EmConstrucao";
import {
  TELA_DA_CONTA,
  TELAS_DO_ESTUDANTE,
  TELAS_DO_FUNCIONARIO,
  type Tela,
} from "@/lib/navegacao/telas";
import { telaInicial } from "@/lib/sessao/destino";
import LandingPage from "@/pages/LandingPage";
import NaoEncontradaPage from "@/pages/NaoEncontradaPage";

function rotaDaTela({ caminho, titulo, historia }: Tela): RouteObject {
  return { path: caminho, element: <EmConstrucao titulo={titulo} historia={historia} /> };
}

export const rotas: RouteObject[] = [
  { path: "/", element: <LandingPage /> },
  { path: "/entrar", element: <EmConstrucao titulo="Entrar" /> },
  { path: "/cadastro", element: <EmConstrucao titulo="Cadastro" historia="US1/US2" /> },
  {
    path: "/app",
    children: [
      { index: true, element: <EmConstrucao titulo="Seed" /> },
      {
        path: "estudante",
        children: [
          { index: true, element: <Navigate to={telaInicial("ESTUDANTE")} replace /> },
          ...TELAS_DO_ESTUDANTE.map(rotaDaTela),
        ],
      },
      {
        path: "funcionario",
        children: [
          { index: true, element: <Navigate to={telaInicial("FUNCIONARIO")} replace /> },
          ...TELAS_DO_FUNCIONARIO.map(rotaDaTela),
        ],
      },
      rotaDaTela(TELA_DA_CONTA),
    ],
  },
  { path: "*", element: <NaoEncontradaPage /> },
];
