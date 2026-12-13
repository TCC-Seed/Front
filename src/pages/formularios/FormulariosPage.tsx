import { useQuery } from "@tanstack/react-query";
import { ChevronRight, Plus } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useOutletContext } from "react-router";
import Carregando from "@/components/estado/Carregando";
import ErroComTentarDeNovo from "@/components/estado/ErroComTentarDeNovo";
import Vazio from "@/components/estado/Vazio";
import { ErroDeRede } from "@/lib/api/erros";
import {
  listarFormulariosDaIes,
  listarFormulariosDoEstudante,
  type ResumoDoFormulario,
  type SituacaoDaResposta,
} from "@/lib/api/formularios";
import type { Sessao } from "@/lib/api/tipos";
import {
  CAMINHO_DO_NOVO_FORMULARIO,
  caminhoDaResposta,
  caminhoDasRespostas,
  chaveDosFormularios,
} from "@/lib/formularios/caminhos";
import { ordenarParaOEstudante } from "@/lib/formularios/respostas";
import { aceitaRespostas, situacaoDoPrazo } from "@/lib/formularios/situacao";

const SITUACAO: Readonly<Record<SituacaoDaResposta, { rotulo: string; classes: string }>> = {
  nao_respondido: { rotulo: "Responder", classes: "bg-menta text-tinta" },
  incompleto: { rotulo: "Incompleto", classes: "bg-amber-100 text-tinta" },
  preenchido: { rotulo: "Respondido", classes: "bg-tinta/10 text-tinta" },
};

const ENCERRADO = { rotulo: "Encerrado", classes: "bg-tinta/10 text-tinta" };

export function avisoDosFormularios(estado: unknown): string | null {
  if (typeof estado !== "object" || estado === null) return null;
  const { avisoDosFormularios: aviso } = estado as { avisoDosFormularios?: unknown };
  return typeof aviso === "string" ? aviso : null;
}

function quantasPerguntas(quantidade: number) {
  return `${quantidade} ${quantidade === 1 ? "pergunta" : "perguntas"}`;
}

type PropsDaLista = {
  formularios: readonly ResumoDoFormulario[];
  funcionario: boolean;
};

function ListaDeFormularios({ formularios, funcionario }: PropsDaLista) {
  return (
    <ul aria-label="Formulários" className="flex flex-col gap-3">
      {formularios.map((formulario) => {
        const respondido = SITUACAO[formulario.statusResposta] ?? SITUACAO.nao_respondido;
        const situacao =
          !aceitaRespostas(formulario) && formulario.statusResposta !== "preenchido"
            ? ENCERRADO
            : respondido;
        const prazo = situacaoDoPrazo(formulario);
        return (
          <li key={formulario.id}>
            <Link
              to={
                funcionario ? caminhoDasRespostas(formulario.id) : caminhoDaResposta(formulario.id)
              }
              className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-tinta/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta"
            >
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="font-titulo text-lg font-bold break-words">
                  {formulario.titulo}
                </span>
                <span className="text-sm text-tinta/80">
                  {quantasPerguntas(formulario.quantidadePerguntas)}
                </span>
                {prazo && <span className="text-sm font-semibold text-tinta/80">{prazo}</span>}
              </span>
              {!funcionario && (
                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-sm font-semibold ${situacao.classes}`}
                >
                  {situacao.rotulo}
                </span>
              )}
              <ChevronRight aria-hidden className="size-5 shrink-0" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default function FormulariosPage() {
  const { tipo, username } = useOutletContext<Sessao>();
  const funcionario = tipo === "FUNCIONARIO";
  const { state } = useLocation();
  const [aviso] = useState(() => avisoDosFormularios(state));
  const consulta = useQuery({
    queryKey: chaveDosFormularios(username),
    queryFn: ({ signal }) =>
      funcionario ? listarFormulariosDaIes(signal) : listarFormulariosDoEstudante(signal),
    select: (formularios: ResumoDoFormulario[]) =>
      funcionario
        ? formularios.toSorted((a, b) => b.id - a.id)
        : ordenarParaOEstudante(formularios),
  });

  function conteudo() {
    if (consulta.isPending) return <Carregando mensagem="Carregando os formulários…" />;
    if (consulta.isError) {
      return (
        <ErroComTentarDeNovo
          mensagem={
            consulta.error instanceof ErroDeRede
              ? "Sem conexão. Conecte-se para ver os formulários."
              : "Não foi possível carregar os formulários."
          }
          aoTentar={() => void consulta.refetch()}
        />
      );
    }
    if (consulta.data.length === 0) {
      return (
        <Vazio
          mensagem={
            funcionario ? "Nenhum formulário ainda." : "Sua IES ainda não publicou formulários."
          }
        />
      );
    }
    return <ListaDeFormularios formularios={consulta.data} funcionario={funcionario} />;
  }

  return (
    <section className="flex flex-col gap-6 pt-4">
      <h1 className="font-titulo text-2xl font-bold">Formulários</h1>
      {aviso && <output className="rounded-xl bg-menta/40 px-4 py-3 font-semibold">{aviso}</output>}
      {funcionario ? (
        <Link
          to={CAMINHO_DO_NOVO_FORMULARIO}
          className="flex min-h-12 w-fit items-center gap-2 rounded-full bg-menta px-6 font-semibold text-tinta shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-menta-escuro"
        >
          <Plus aria-hidden className="size-5" />
          Novo formulário
        </Link>
      ) : (
        <p className="text-tinta/80">Perguntas da sua IES. Responda quando puder.</p>
      )}
      {conteudo()}
    </section>
  );
}
