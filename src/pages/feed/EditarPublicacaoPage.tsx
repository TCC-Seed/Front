import { useQuery } from "@tanstack/react-query";
import { useOutletContext, useParams } from "react-router";
import TelaDaConta from "@/components/conta/TelaDaConta";
import Carregando from "@/components/estado/Carregando";
import ErroComTentarDeNovo from "@/components/estado/ErroComTentarDeNovo";
import Vazio from "@/components/estado/Vazio";
import FormularioDaPublicacao from "@/components/feed/FormularioDaPublicacao";
import { ErroApi } from "@/lib/api/erros";
import {
  atualizarPublicacao,
  buscarPublicacao,
  enderecoDaImagem,
  type Publicacao,
} from "@/lib/api/publicacoes";
import type { Sessao } from "@/lib/api/tipos";
import { CAMINHO_DO_FEED_DO_FUNCIONARIO, chaveDaPublicacao } from "@/lib/feed/caminhos";
import type { RascunhoDaPublicacao } from "@/lib/feed/publicacoes";
import { SECOES } from "@/lib/registro/secoes";

const ROTULOS: readonly string[] = SECOES.map(({ rotulo }) => rotulo);

function rascunhoDe({ titulo, descricao, categorias }: Publicacao): RascunhoDaPublicacao {
  return {
    titulo,
    descricao: descricao ?? "",
    secoes: categorias.filter((categoria) => ROTULOS.includes(categoria)),
  };
}

function Edicao({ publicacao, username }: { publicacao: Publicacao; username: string }) {
  const antigas = publicacao.categorias.filter((categoria) => !ROTULOS.includes(categoria));
  const salvar = ({ titulo, descricao, secoes }: RascunhoDaPublicacao) =>
    atualizarPublicacao(publicacao.id, {
      titulo,
      descricao,
      categorias: [...secoes, ...antigas],
      dataPublicacao: publicacao.dataPublicacao,
    });
  return (
    <FormularioDaPublicacao
      username={username}
      inicial={rascunhoDe(publicacao)}
      rotuloDoEnviar="Salvar"
      rotuloEnviando="Salvando…"
      avisoDeSucesso="Publicação atualizada."
      imagemAtual={enderecoDaImagem(publicacao)}
      salvar={salvar}
    />
  );
}

export default function EditarPublicacaoPage() {
  const { username } = useOutletContext<Sessao>();
  const id = Number(useParams().id);
  const valido = Number.isInteger(id) && id > 0;
  const consulta = useQuery({
    queryKey: chaveDaPublicacao(username, id),
    queryFn: ({ signal }) => buscarPublicacao(id, signal),
    enabled: valido,
  });

  function conteudo() {
    const naoEncontrada =
      !valido || (consulta.error instanceof ErroApi && consulta.error.status === 404);
    if (naoEncontrada) return <Vazio mensagem="Publicação não encontrada." />;
    if (consulta.isPending) return <Carregando mensagem="Carregando a publicação…" />;
    if (consulta.isError) {
      return (
        <ErroComTentarDeNovo
          mensagem="Não foi possível carregar a publicação."
          aoTentar={() => void consulta.refetch()}
        />
      );
    }
    return <Edicao publicacao={consulta.data} username={username} />;
  }

  return (
    <TelaDaConta titulo="Editar publicação" voltarPara={CAMINHO_DO_FEED_DO_FUNCIONARIO}>
      {conteudo()}
    </TelaDaConta>
  );
}
