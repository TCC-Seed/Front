import { useInfiniteQuery } from "@tanstack/react-query";
import { useId, useState } from "react";
import { Link } from "react-router";
import Carregando from "@/components/estado/Carregando";
import ErroComTentarDeNovo from "@/components/estado/ErroComTentarDeNovo";
import Vazio from "@/components/estado/Vazio";
import { buscarPaginaDeRegistros } from "@/lib/api/historico";
import { hojeEmBrasilia } from "@/lib/datas/brasilia";
import { CAMINHO_DO_REGISTRO } from "@/lib/historico/caminhos";
import { chaveDosMeusRegistros } from "@/lib/historico/chaves";
import { itensDoHistorico, type ItemDoHistorico } from "@/lib/historico/itens";
import { usePendentes } from "@/lib/registro/usePendentes";
import ItemDoRegistro from "./ItemDoRegistro";

export default function MeusRegistros({ username }: { username: string }) {
  const idDoTitulo = useId();
  const [hoje] = useState(hojeEmBrasilia);
  const pendentes = usePendentes(username);
  const consulta = useInfiniteQuery({
    queryKey: chaveDosMeusRegistros(username),
    queryFn: ({ pageParam, signal }) => buscarPaginaDeRegistros(pageParam, signal),
    initialPageParam: 0,
    getNextPageParam: ({ page, totalPages }) => (page + 1 < totalPages ? page + 1 : undefined),
  });

  function lista(itens: ItemDoHistorico[]) {
    return (
      <ul aria-labelledby={idDoTitulo} className="flex flex-col divide-y divide-tinta/15">
        {itens.map((item) => (
          <ItemDoRegistro key={item.chave} item={item} hoje={hoje} />
        ))}
      </ul>
    );
  }

  function conteudo() {
    if (consulta.isPending) return <Carregando mensagem="Carregando seus registros…" />;
    if (consulta.isError) {
      return (
        <>
          {pendentes.length > 0 && lista(itensDoHistorico([], pendentes))}
          <ErroComTentarDeNovo
            mensagem="Não foi possível carregar seus registros."
            aoTentar={() => void consulta.refetch()}
          />
        </>
      );
    }
    const itens = itensDoHistorico(
      consulta.data.pages.flatMap(({ content }) => content),
      pendentes,
    );
    if (itens.length === 0) {
      return (
        <Vazio
          mensagem="Você ainda não tem registros."
          acao={
            <Link
              to={CAMINHO_DO_REGISTRO}
              className="min-h-11 rounded-full bg-menta px-6 py-2.5 font-semibold text-tinta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-menta-escuro"
            >
              Registrar hoje
            </Link>
          }
        />
      );
    }
    return (
      <>
        {lista(itens)}
        {consulta.hasNextPage && (
          <button
            type="button"
            onClick={() => void consulta.fetchNextPage()}
            disabled={consulta.isFetchingNextPage}
            className="mx-auto min-h-11 rounded-full border-2 border-tinta px-6 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta disabled:opacity-60"
          >
            {consulta.isFetchingNextPage ? "Carregando…" : "Carregar mais"}
          </button>
        )}
      </>
    );
  }

  return (
    <section aria-labelledby={idDoTitulo} className="flex flex-col gap-3">
      <h2 id={idDoTitulo} className="font-titulo text-xl font-bold">
        Meus registros
      </h2>
      {conteudo()}
    </section>
  );
}
