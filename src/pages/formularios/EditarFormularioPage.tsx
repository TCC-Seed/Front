import { useQuery } from "@tanstack/react-query";
import { useOutletContext, useParams } from "react-router";
import TelaDaConta from "@/components/conta/TelaDaConta";
import Carregando from "@/components/estado/Carregando";
import ErroComTentarDeNovo from "@/components/estado/ErroComTentarDeNovo";
import Vazio from "@/components/estado/Vazio";
import FormularioDoFuncionario from "@/components/formularios/FormularioDoFuncionario";
import { ErroApi } from "@/lib/api/erros";
import { atualizarFormulario, buscarFormularioDaIes, haRespostas } from "@/lib/api/formularios";
import type { Sessao } from "@/lib/api/tipos";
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
  const travadas = useQuery({
    queryKey: [...chaveDoFormulario(username, id), "ha-respostas"],
    queryFn: ({ signal }) => haRespostas(id, signal),
    enabled: valido,
  });

  function conteudo() {
    const naoEncontrado =
      !valido || (formulario.error instanceof ErroApi && formulario.error.status === 404);
    if (naoEncontrado) return <Vazio mensagem="Formulário não encontrado." />;
    if (formulario.isPending || travadas.isPending) {
      return <Carregando mensagem="Carregando o formulário…" />;
    }
    if (formulario.isError || travadas.isError) {
      return (
        <ErroComTentarDeNovo
          mensagem="Não foi possível carregar o formulário."
          aoTentar={() => {
            void formulario.refetch();
            void travadas.refetch();
          }}
        />
      );
    }
    const { titulo, perguntas } = formulario.data;
    return (
      <FormularioDoFuncionario
        username={username}
        inicial={{ titulo, perguntas: perguntas.map(({ enunciado }) => enunciado) }}
        travadas={travadas.data}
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
