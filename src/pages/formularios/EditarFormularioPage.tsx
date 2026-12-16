import { useQuery } from "@tanstack/react-query";
import { useOutletContext, useParams } from "react-router";
import TelaDaConta from "@/components/conta/TelaDaConta";
import Carregando from "@/components/estado/Carregando";
import ErroComTentarDeNovo from "@/components/estado/ErroComTentarDeNovo";
import Vazio from "@/components/estado/Vazio";
import FormularioDoFuncionario from "@/components/formularios/FormularioDoFuncionario";
import { ErroApi } from "@/lib/api/erros";
import { atualizarFormulario, buscarFormularioDaIes } from "@/lib/api/formularios";
import type { Sessao } from "@/lib/api/tipos";
import { tipoDaPergunta } from "@/lib/formularios/escala";
import {
  CAMINHO_DOS_FORMULARIOS_DO_FUNCIONARIO,
  caminhoDasRespostas,
  chaveDoFormulario,
} from "@/lib/formularios/caminhos";

export default function EditarFormularioPage() {
  const { username } = useOutletContext<Sessao>();
  const id = Number(useParams().id);
  const valido = Number.isInteger(id) && id > 0;
  const formulario = useQuery({
    queryKey: chaveDoFormulario(username, id),
    queryFn: ({ signal }) => buscarFormularioDaIes(id, signal),
    enabled: valido,
  });

  function conteudo() {
    const naoEncontrado =
      !valido || (formulario.error instanceof ErroApi && formulario.error.status === 404);
    if (naoEncontrado) return <Vazio mensagem="Formulário não encontrado." />;
    if (formulario.isPending) return <Carregando mensagem="Carregando o formulário…" />;
    if (formulario.isError) {
      return (
        <ErroComTentarDeNovo
          mensagem="Não foi possível carregar o formulário."
          aoTentar={() => void formulario.refetch()}
        />
      );
    }
    const { titulo, perguntas, prazo } = formulario.data;
    return (
      <FormularioDoFuncionario
        username={username}
        inicial={{
          titulo,
          perguntas: perguntas.map(({ enunciado }) => enunciado),
          tipos: perguntas.map(tipoDaPergunta),
          prazo: prazo ?? "",
        }}
        travadas
        rotuloDoEnviar="Salvar"
        avisoDeSucesso="Formulário atualizado."
        salvar={(pedido) => atualizarFormulario(id, pedido)}
      />
    );
  }

  return (
    <TelaDaConta
      titulo="Editar formulário"
      voltarPara={valido ? caminhoDasRespostas(id) : CAMINHO_DOS_FORMULARIOS_DO_FUNCIONARIO}
    >
      {conteudo()}
    </TelaDaConta>
  );
}
