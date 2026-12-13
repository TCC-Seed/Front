import type { ReactElement } from "react";
import { Navigate, type RouteObject } from "react-router";
import LayoutApp from "@/components/app/LayoutApp";
import EmConstrucao from "@/components/estado/EmConstrucao";
import EntradaDoApp from "@/components/sessao/EntradaDoApp";
import RotaProtegida from "@/components/sessao/RotaProtegida";
import {
  TELA_DA_CONTA,
  TELAS_DO_ESTUDANTE,
  TELAS_DO_FUNCIONARIO,
  type Tela,
} from "@/lib/navegacao/telas";
import { telaInicial } from "@/lib/sessao/destino";
import CadastroPage from "@/pages/CadastroPage";
import ContaPage from "@/pages/ContaPage";
import EntrarPage from "@/pages/EntrarPage";
import EsqueciASenhaPage from "@/pages/EsqueciASenhaPage";
import LandingPage from "@/pages/LandingPage";
import FeedPage from "@/pages/FeedPage";
import EditarPublicacaoPage from "@/pages/feed/EditarPublicacaoPage";
import NovaPublicacaoPage from "@/pages/feed/NovaPublicacaoPage";
import NaoEncontradaPage from "@/pages/NaoEncontradaPage";
import PainelPage from "@/pages/PainelPage";
import PrivacidadePage from "@/pages/PrivacidadePage";
import RedefinirSenhaPage from "@/pages/RedefinirSenhaPage";
import RegistroPage from "@/pages/RegistroPage";
import MeusDadosPage from "@/pages/conta/MeusDadosPage";
import TrocarSenhaPage from "@/pages/conta/TrocarSenhaPage";
import ExcluirContaPage from "@/pages/conta/ExcluirContaPage";
import DetalheDoRegistroPage from "@/pages/DetalheDoRegistroPage";
import EstatisticaPage from "@/pages/EstatisticaPage";
import FaqPage from "@/pages/FaqPage";
import ChaveDaIesPage from "@/pages/ferramentas/ChaveDaIesPage";
import ComunicadoPage from "@/pages/ferramentas/ComunicadoPage";
import { ROTA_DO_COMUNICADO } from "@/lib/ferramentas/caminhos";
import FormulariosPage from "@/pages/formularios/FormulariosPage";
import EditarFormularioPage from "@/pages/formularios/EditarFormularioPage";
import NovoFormularioPage from "@/pages/formularios/NovoFormularioPage";
import ResponderFormularioPage from "@/pages/formularios/ResponderFormularioPage";
import RespostasDoFormularioPage from "@/pages/formularios/RespostasDoFormularioPage";
import {
  ROTA_DA_EDICAO_DO_FORMULARIO,
  ROTA_DA_FAQ,
  ROTA_DA_RESPOSTA,
  ROTA_DAS_RESPOSTAS,
  ROTA_DO_NOVO_FORMULARIO,
} from "@/lib/formularios/caminhos";
import CalendarioPage from "@/pages/CalendarioPage";
import DetalheDoEventoPage from "@/pages/eventos/DetalheDoEventoPage";
import EditarEventoPage from "@/pages/eventos/EditarEventoPage";
import NovoEventoPage from "@/pages/eventos/NovoEventoPage";
import {
  ROTA_DA_EDICAO_DO_EVENTO,
  ROTA_DO_EVENTO_DO_ESTUDANTE,
  ROTA_DO_EVENTO_DO_FUNCIONARIO,
  ROTA_DO_NOVO_EVENTO,
} from "@/lib/eventos/caminhos";
import { ROTA_DO_DETALHE } from "@/lib/historico/caminhos";
import { ROTA_DA_EDICAO_DA_PUBLICACAO, ROTA_DA_NOVA_PUBLICACAO } from "@/lib/feed/caminhos";

const TELAS_PRONTAS: Readonly<Record<string, ReactElement>> = {
  feed: <FeedPage />,
  registro: <RegistroPage />,
  painel: <PainelPage />,
  estatistica: <EstatisticaPage />,
  formularios: <FormulariosPage />,
  calendario: <CalendarioPage />,
  eventos: <CalendarioPage />,
};

function rotaDaTela({ caminho, titulo, historia }: Tela): RouteObject {
  return {
    path: caminho,
    element: TELAS_PRONTAS[caminho] ?? <EmConstrucao titulo={titulo} historia={historia} />,
  };
}

function comLayout(telas: readonly Tela[], extras: RouteObject[] = []): RouteObject {
  return { element: <LayoutApp />, children: [...telas.map(rotaDaTela), ...extras] };
}

export const rotas: RouteObject[] = [
  { path: "/", element: <LandingPage /> },
  { path: "/entrar", element: <EntrarPage /> },
  { path: "/privacidade", element: <PrivacidadePage /> },
  { path: "/cadastro", element: <CadastroPage /> },
  { path: "/esqueci-a-senha", element: <EsqueciASenhaPage /> },
  { path: "/redefinir-senha", element: <RedefinirSenhaPage /> },
  {
    path: "/app",
    children: [
      { index: true, element: <EntradaDoApp /> },
      {
        path: "estudante",
        element: <RotaProtegida papel="ESTUDANTE" />,
        children: [
          { index: true, element: <Navigate to={telaInicial("ESTUDANTE")} replace /> },
          comLayout(TELAS_DO_ESTUDANTE, [
            { path: ROTA_DO_DETALHE, element: <DetalheDoRegistroPage /> },
            { path: ROTA_DA_FAQ, element: <FaqPage /> },
            { path: ROTA_DA_RESPOSTA, element: <ResponderFormularioPage /> },
            { path: ROTA_DO_EVENTO_DO_ESTUDANTE, element: <DetalheDoEventoPage /> },
          ]),
        ],
      },
      {
        path: "funcionario",
        element: <RotaProtegida papel="FUNCIONARIO" />,
        children: [
          { index: true, element: <Navigate to={telaInicial("FUNCIONARIO")} replace /> },
          comLayout(TELAS_DO_FUNCIONARIO, [
            { path: ROTA_DA_NOVA_PUBLICACAO, element: <NovaPublicacaoPage /> },
            { path: ROTA_DA_EDICAO_DA_PUBLICACAO, element: <EditarPublicacaoPage /> },
            { path: ROTA_DO_COMUNICADO, element: <ComunicadoPage /> },
            { path: ROTA_DO_NOVO_FORMULARIO, element: <NovoFormularioPage /> },
            { path: ROTA_DAS_RESPOSTAS, element: <RespostasDoFormularioPage /> },
            { path: ROTA_DA_EDICAO_DO_FORMULARIO, element: <EditarFormularioPage /> },
            { path: ROTA_DO_NOVO_EVENTO, element: <NovoEventoPage /> },
            { path: ROTA_DO_EVENTO_DO_FUNCIONARIO, element: <DetalheDoEventoPage /> },
            { path: ROTA_DA_EDICAO_DO_EVENTO, element: <EditarEventoPage /> },
          ]),
        ],
      },
      {
        element: <RotaProtegida />,
        children: [
          {
            element: <LayoutApp />,
            children: [
              { path: TELA_DA_CONTA.caminho, element: <ContaPage /> },
              { path: `${TELA_DA_CONTA.caminho}/dados`, element: <MeusDadosPage /> },
              { path: `${TELA_DA_CONTA.caminho}/senha`, element: <TrocarSenhaPage /> },
              { path: `${TELA_DA_CONTA.caminho}/excluir`, element: <ExcluirContaPage /> },
              { path: `${TELA_DA_CONTA.caminho}/chave`, element: <ChaveDaIesPage /> },
            ],
          },
        ],
      },
    ],
  },
  { path: "*", element: <NaoEncontradaPage /> },
];
