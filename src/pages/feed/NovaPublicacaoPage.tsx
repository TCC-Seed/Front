import { useOutletContext } from "react-router";
import TelaDaConta from "@/components/conta/TelaDaConta";
import FormularioDaPublicacao from "@/components/feed/FormularioDaPublicacao";
import { criarPublicacao } from "@/lib/api/publicacoes";
import type { Sessao } from "@/lib/api/tipos";
import { hojeEmBrasilia } from "@/lib/datas/brasilia";
import { CAMINHO_DO_FEED_DO_FUNCIONARIO } from "@/lib/feed/caminhos";
import type { RascunhoDaPublicacao } from "@/lib/feed/publicacoes";

const VAZIO: RascunhoDaPublicacao = { titulo: "", descricao: "", secoes: [] };

function publicar({ titulo, descricao, secoes }: RascunhoDaPublicacao) {
  return criarPublicacao({
    titulo,
    descricao,
    categorias: secoes,
    dataPublicacao: hojeEmBrasilia(),
  });
}

export default function NovaPublicacaoPage() {
  const { username } = useOutletContext<Sessao>();
  return (
    <TelaDaConta titulo="Nova publicação" voltarPara={CAMINHO_DO_FEED_DO_FUNCIONARIO}>
      <FormularioDaPublicacao
        username={username}
        inicial={VAZIO}
        rotuloDoEnviar="Publicar"
        rotuloEnviando="Publicando…"
        avisoDeSucesso="Publicação criada."
        salvar={publicar}
      />
    </TelaDaConta>
  );
}
