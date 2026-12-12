import { useQuery } from "@tanstack/react-query";
import { useOutletContext, useParams } from "react-router";
import TelaDaConta from "@/components/conta/TelaDaConta";
import Carregando from "@/components/estado/Carregando";
import ErroComTentarDeNovo from "@/components/estado/ErroComTentarDeNovo";
import Vazio from "@/components/estado/Vazio";
import FormularioDoEvento from "@/components/eventos/FormularioDoEvento";
import { ErroApi } from "@/lib/api/erros";
import { atualizarEvento, buscarEvento, type Evento, type PedidoDeEvento } from "@/lib/api/eventos";
import type { Sessao } from "@/lib/api/tipos";
import { caminhoDoEvento, chaveDoEvento, CAMINHO_DOS_EVENTOS } from "@/lib/eventos/caminhos";
import { categoriasForaDasSecoes, rascunhoDoEvento } from "@/lib/eventos/rascunho";

function Edicao({ evento, username }: { evento: Evento; username: string }) {
  const antigas = categoriasForaDasSecoes(evento);
  const salvar = (pedido: PedidoDeEvento) =>
    atualizarEvento(evento.id, {
      ...pedido,
      categorias: [...pedido.categorias, ...antigas],
      iesIds: evento.iesIds,
    });
  return (
    <FormularioDoEvento
      username={username}
      inicial={rascunhoDoEvento(evento)}
      rotuloDoEnviar="Salvar"
      rotuloEnviando="Salvando…"
      avisoDeSucesso="Evento atualizado."
      salvar={salvar}
    />
  );
}

export default function EditarEventoPage() {
  const { username } = useOutletContext<Sessao>();
  const id = Number(useParams().id);
  const valido = Number.isInteger(id) && id > 0;
  const consulta = useQuery({
    queryKey: chaveDoEvento(username, id),
    queryFn: ({ signal }) => buscarEvento(id, signal),
    enabled: valido,
  });

  function conteudo() {
    const naoEncontrado =
      !valido || (consulta.error instanceof ErroApi && consulta.error.status === 404);
    if (naoEncontrado) return <Vazio mensagem="Evento não encontrado." />;
    if (consulta.isPending) return <Carregando mensagem="Carregando o evento…" />;
    if (consulta.isError) {
      return (
        <ErroComTentarDeNovo
          mensagem="Não foi possível carregar o evento."
          aoTentar={() => void consulta.refetch()}
        />
      );
    }
    return <Edicao evento={consulta.data} username={username} />;
  }

  return (
    <TelaDaConta
      titulo="Editar evento"
      voltarPara={valido ? caminhoDoEvento("FUNCIONARIO", id) : CAMINHO_DOS_EVENTOS}
    >
      {conteudo()}
    </TelaDaConta>
  );
}
