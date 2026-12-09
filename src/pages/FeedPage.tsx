import { useQuery } from "@tanstack/react-query";
import { Pencil, Plus } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useOutletContext } from "react-router";
import Carregando from "@/components/estado/Carregando";
import ErroComTentarDeNovo from "@/components/estado/ErroComTentarDeNovo";
import Vazio from "@/components/estado/Vazio";
import CartaoDaPublicacao from "@/components/feed/CartaoDaPublicacao";
import ExcluirPublicacao from "@/components/feed/ExcluirPublicacao";
import FiltroDeSecao from "@/components/feed/FiltroDeSecao";
import { ErroDeRede } from "@/lib/api/erros";
import { listarPublicacoes } from "@/lib/api/publicacoes";
import type { Sessao } from "@/lib/api/tipos";
import { CAMINHO_DA_NOVA_PUBLICACAO, caminhoDaEdicao, chaveDoFeed } from "@/lib/feed/caminhos";
import { filtrarPorSecao, ordenarPublicacoes } from "@/lib/feed/publicacoes";

function avisoDoEstado(estado: unknown): string | null {
  if (typeof estado !== "object" || estado === null) return null;
  const { avisoDoFeed } = estado as { avisoDoFeed?: unknown };
  return typeof avisoDoFeed === "string" ? avisoDoFeed : null;
}

function mensagemDoErro(erro: unknown) {
  if (erro instanceof ErroDeRede) return "Sem conexão. Conecte-se para ver o feed.";
  return "Não foi possível carregar o feed.";
}

export default function FeedPage() {
  const { tipo, username } = useOutletContext<Sessao>();
  const funcionario = tipo === "FUNCIONARIO";
  const { state } = useLocation();
  const [aviso, setAviso] = useState(() => avisoDoEstado(state));
  const [secao, setSecao] = useState<string | null>(null);
  const consulta = useQuery({
    queryKey: chaveDoFeed(username),
    queryFn: ({ signal }) => listarPublicacoes(signal),
    select: ordenarPublicacoes,
  });

  function conteudo() {
    if (consulta.isPending) return <Carregando mensagem="Carregando o feed…" />;
    if (consulta.isError) {
      return (
        <ErroComTentarDeNovo
          mensagem={mensagemDoErro(consulta.error)}
          aoTentar={() => void consulta.refetch()}
        />
      );
    }
    const visiveis = filtrarPorSecao(consulta.data, secao);
    if (visiveis.length === 0) {
      return (
        <Vazio mensagem={secao ? `Nenhuma publicação de ${secao}.` : "Nenhuma publicação ainda."} />
      );
    }
    return (
      <ul aria-label="Publicações" className="flex flex-col gap-4">
        {visiveis.map((publicacao) => (
          <CartaoDaPublicacao
            key={publicacao.id}
            publicacao={publicacao}
            acoes={
              funcionario && (
                <div className="flex flex-wrap gap-3">
                  <Link
                    to={caminhoDaEdicao(publicacao.id)}
                    aria-label={`Editar ${publicacao.titulo}`}
                    className="flex min-h-11 items-center gap-2 rounded-full border-2 border-tinta px-4 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta"
                  >
                    <Pencil aria-hidden className="size-5" />
                    Editar
                  </Link>
                  <ExcluirPublicacao
                    publicacao={publicacao}
                    username={username}
                    aoExcluir={() => setAviso("Publicação excluída.")}
                  />
                </div>
              )
            }
          />
        ))}
      </ul>
    );
  }

  return (
    <section className="flex flex-col gap-6 pt-4">
      <h1 className="font-titulo text-2xl font-bold">Feed</h1>
      {aviso && <output className="rounded-xl bg-menta/40 px-4 py-3 font-semibold">{aviso}</output>}
      {funcionario && (
        <Link
          to={CAMINHO_DA_NOVA_PUBLICACAO}
          className="flex min-h-12 w-fit items-center gap-2 rounded-full bg-menta px-6 font-semibold text-tinta shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-menta-escuro"
        >
          <Plus aria-hidden className="size-5" />
          Nova publicação
        </Link>
      )}
      <FiltroDeSecao valor={secao} aoEscolher={setSecao} />
      {conteudo()}
    </section>
  );
}
