import { QueryClientProvider, type QueryClient } from "@tanstack/react-query";
import { RouterProvider, createBrowserRouter, type RouteObject } from "react-router";
import AvisoSemConexao from "@/components/app/AvisoSemConexao";
import { rotas } from "@/rotas";
import { criarClienteDeConsultas } from "@/lib/sessao/clienteDeConsultas";
import { destinoSeguro } from "@/lib/sessao/destino";
import { apagarPista } from "@/lib/sessao/pista";
import { CHAVE_DA_SESSAO } from "@/lib/sessao/useSessao";

type Roteador = ReturnType<typeof createBrowserRouter>;

type Opcoes = {
  criarRoteador?: (rotas: RouteObject[]) => Roteador;
  atrasoEntreTentativas?: number;
};

export type App = {
  roteador: Roteador;
  clienteDeConsultas: QueryClient;
};

function enderecoDoLogin(local: Roteador["state"]["location"]) {
  const consulta = new URLSearchParams({ motivo: "expirada" });
  const voltar = destinoSeguro(local.pathname + local.search + local.hash);
  if (voltar) consulta.set("voltar", voltar);
  return `/entrar?${consulta}`;
}

export function criarApp({
  criarRoteador = createBrowserRouter,
  atrasoEntreTentativas,
}: Opcoes = {}): App {
  const roteador = criarRoteador(rotas);
  const clienteDeConsultas = criarClienteDeConsultas({
    aoExpirarSessao: () => void expirarSessao(),
    atrasoEntreTentativas,
  });

  async function expirarSessao() {
    const local = roteador.state.location;
    if (local.pathname !== "/entrar") {
      await roteador.navigate(enderecoDoLogin(local), { replace: true });
    }
    clienteDeConsultas.removeQueries();
    clienteDeConsultas.setQueryData(CHAVE_DA_SESSAO, null);
    apagarPista();
  }

  return { roteador, clienteDeConsultas };
}

export default function AppMontado({ roteador, clienteDeConsultas }: App) {
  return (
    <QueryClientProvider client={clienteDeConsultas}>
      <AvisoSemConexao />
      <RouterProvider router={roteador} />
    </QueryClientProvider>
  );
}
