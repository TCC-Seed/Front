import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eraser, Lock, Pencil, ShieldCheck, Trash2 } from "lucide-react";
import { useId, useRef, useState } from "react";
import { Link, useNavigate, useOutletContext, useParams } from "react-router";
import TelaDaConta from "@/components/conta/TelaDaConta";
import Carregando from "@/components/estado/Carregando";
import DialogoDeConfirmacao from "@/components/estado/DialogoDeConfirmacao";
import ErroComTentarDeNovo from "@/components/estado/ErroComTentarDeNovo";
import Vazio from "@/components/estado/Vazio";
import ResultadoDaEscala from "@/components/formularios/ResultadoDaEscala";
import { ErroApi, ErroDeRede } from "@/lib/api/erros";
import {
  apagarRespostas,
  encerrarFormulario,
  excluirFormulario,
  respostasDoFormulario,
} from "@/lib/api/formularios";
import type { Sessao } from "@/lib/api/tipos";
import {
  CAMINHO_DOS_FORMULARIOS_DO_FUNCIONARIO,
  caminhoDaEdicaoDoFormulario,
  chaveDasRespostas,
  chaveDoFormulario,
  chaveDosFormularios,
} from "@/lib/formularios/caminhos";
import {
  resumoAnonimo,
  type RespostasDaPergunta as RespostasDaPerguntaNoResumo,
  type ResumoAnonimo,
} from "@/lib/formularios/respostas";
import { aceitaRespostas, situacaoDoPrazo } from "@/lib/formularios/situacao";
import { MINIMO_DE_ESTUDANTES } from "@/lib/painel/resumo";

function quantosResponderam(estudantes: number) {
  if (estudantes === 0) return "Nenhum estudante respondeu ainda.";
  if (estudantes === 1) return "1 estudante respondeu.";
  return `${estudantes} estudantes responderam.`;
}

function ExcluirFormulario({ id, username }: { id: number; username: string }) {
  const navegar = useNavigate();
  const clienteDeConsultas = useQueryClient();
  const dialogo = useRef<HTMLDialogElement>(null);
  const excluindo = useRef(false);
  const exclusao = useMutation({
    mutationFn: () => excluirFormulario(id),
    onSuccess: async () => {
      await navegar(CAMINHO_DOS_FORMULARIOS_DO_FUNCIONARIO, {
        replace: true,
        state: { avisoDosFormularios: "Formulário excluído." },
      });
      clienteDeConsultas.removeQueries({ queryKey: chaveDoFormulario(username, id) });
      await clienteDeConsultas.invalidateQueries({ queryKey: chaveDosFormularios(username) });
    },
    onSettled: () => {
      excluindo.current = false;
    },
  });

  function confirmar() {
    if (excluindo.current) return;
    excluindo.current = true;
    exclusao.mutate();
  }

  return (
    <>
      <button
        type="button"
        onClick={() => dialogo.current?.showModal()}
        className="flex min-h-12 items-center gap-2 rounded-full border-2 border-red-700 px-6 font-semibold text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta"
      >
        <Trash2 aria-hidden className="size-5" />
        Excluir
      </button>
      <DialogoDeConfirmacao
        dialogo={dialogo}
        titulo="Excluir o formulário?"
        texto="As respostas dos estudantes também são apagadas. Não dá para desfazer."
        erro={
          exclusao.isError
            ? exclusao.error instanceof ErroDeRede
              ? "Sem conexão. Conecte-se para excluir."
              : "Não foi possível excluir agora. Tente de novo."
            : undefined
        }
        enviando={exclusao.isPending}
        rotuloDoConfirmar="Excluir"
        rotuloEnviando="Excluindo…"
        perigo
        aoConfirmar={confirmar}
        aoFechar={() => exclusao.reset()}
      />
    </>
  );
}

function ApagarRespostas({
  id,
  username,
  aoApagar,
}: {
  id: number;
  username: string;
  aoApagar: () => void;
}) {
  const clienteDeConsultas = useQueryClient();
  const dialogo = useRef<HTMLDialogElement>(null);
  const apagando = useRef(false);
  const apagamento = useMutation({
    mutationFn: () => apagarRespostas(id),
    onSuccess: async () => {
      dialogo.current?.close();
      aoApagar();
      await clienteDeConsultas.invalidateQueries({ queryKey: chaveDosFormularios(username) });
    },
    onSettled: () => {
      apagando.current = false;
    },
  });

  function confirmar() {
    if (apagando.current) return;
    apagando.current = true;
    apagamento.mutate();
  }

  return (
    <>
      <button
        type="button"
        onClick={() => dialogo.current?.showModal()}
        className="flex min-h-12 w-fit items-center gap-2 rounded-full border-2 border-red-700 px-6 font-semibold text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta"
      >
        <Eraser aria-hidden className="size-5" />
        Apagar as respostas
      </button>
      <DialogoDeConfirmacao
        dialogo={dialogo}
        titulo="Apagar as respostas?"
        texto="As respostas de todos os estudantes são apagadas, e as perguntas voltam a poder mudar. Não dá para desfazer."
        erro={
          apagamento.isError
            ? apagamento.error instanceof ErroDeRede
              ? "Sem conexão. Conecte-se para apagar."
              : "Não foi possível apagar agora. Tente de novo."
            : undefined
        }
        enviando={apagamento.isPending}
        rotuloDoConfirmar="Apagar"
        rotuloEnviando="Apagando…"
        perigo
        aoConfirmar={confirmar}
        aoFechar={() => apagamento.reset()}
      />
    </>
  );
}

function EncerrarFormulario({ id, username }: { id: number; username: string }) {
  const clienteDeConsultas = useQueryClient();
  const dialogo = useRef<HTMLDialogElement>(null);
  const encerrando = useRef(false);
  const encerramento = useMutation({
    mutationFn: () => encerrarFormulario(id),
    onSuccess: async () => {
      dialogo.current?.close();
      await clienteDeConsultas.invalidateQueries({ queryKey: chaveDosFormularios(username) });
    },
    onSettled: () => {
      encerrando.current = false;
    },
  });

  function confirmar() {
    if (encerrando.current) return;
    encerrando.current = true;
    encerramento.mutate();
  }

  return (
    <>
      <button
        type="button"
        onClick={() => dialogo.current?.showModal()}
        className="flex min-h-12 items-center gap-2 rounded-full border-2 border-tinta px-6 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta"
      >
        <Lock aria-hidden className="size-5" />
        Encerrar agora
      </button>
      <DialogoDeConfirmacao
        dialogo={dialogo}
        titulo="Encerrar o formulário?"
        texto="Os estudantes não poderão mais responder nem mudar as respostas. Não dá para desfazer."
        erro={
          encerramento.isError
            ? encerramento.error instanceof ErroDeRede
              ? "Sem conexão. Conecte-se para encerrar."
              : "Não foi possível encerrar agora. Tente de novo."
            : undefined
        }
        enviando={encerramento.isPending}
        rotuloDoConfirmar="Encerrar"
        rotuloEnviando="Encerrando…"
        aoConfirmar={confirmar}
        aoFechar={() => encerramento.reset()}
      />
    </>
  );
}

function Resumo({ resumo }: { resumo: ResumoAnonimo }) {
  if (!resumo.liberado) {
    return (
      <p className="flex items-start gap-2 rounded-xl bg-tinta/5 px-4 py-3">
        <ShieldCheck aria-hidden className="mt-0.5 size-5 shrink-0" />
        As respostas aparecem quando {MINIMO_DE_ESTUDANTES} ou mais estudantes responderem, para
        ninguém ser identificado.
      </p>
    );
  }
  return (
    <>
      <p className="flex items-start gap-2 text-sm text-tinta/80">
        <ShieldCheck aria-hidden className="mt-0.5 size-4 shrink-0" />
        Sem nomes e fora da ordem de chegada.
      </p>
      {resumo.perguntas.map((pergunta) => (
        <RespostasDaPergunta key={pergunta.idPergunta} pergunta={pergunta} />
      ))}
    </>
  );
}

function RespostasDaPergunta({ pergunta }: { pergunta: RespostasDaPerguntaNoResumo }) {
  const idDoTitulo = useId();
  const { enunciado, tipo, textos } = pergunta;
  return (
    <section aria-labelledby={idDoTitulo} className="flex flex-col gap-2">
      <h2 id={idDoTitulo} className="font-titulo text-lg font-bold">
        {enunciado}
      </h2>
      {tipo === "ESCALA" ? (
        <ResultadoDaEscala respostas={textos} idDoTitulo={idDoTitulo} />
      ) : textos.length === 0 ? (
        <p className="text-tinta/70">Ninguém respondeu esta pergunta.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {textos.map((texto, posicao) => (
            <li
              key={`${posicao}-${texto}`}
              className="rounded-xl bg-white px-4 py-3 whitespace-pre-wrap break-words shadow-sm ring-1 ring-tinta/10"
            >
              {texto}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function RespostasDoFormularioPage() {
  const { username } = useOutletContext<Sessao>();
  const id = Number(useParams().id);
  const valido = Number.isInteger(id) && id > 0;
  const consulta = useQuery({
    queryKey: chaveDasRespostas(username, id),
    queryFn: ({ signal }) => respostasDoFormulario(id, signal),
    enabled: valido,
    select: ({ formulario, respostas }) => ({
      formulario,
      resumo: resumoAnonimo(formulario, respostas),
    }),
  });
  const [aviso, setAviso] = useState<string>();
  const naoEncontrado =
    !valido || (consulta.error instanceof ErroApi && consulta.error.status === 404);

  function conteudo() {
    if (naoEncontrado) return <Vazio mensagem="Formulário não encontrado." />;
    if (consulta.isPending) return <Carregando mensagem="Carregando as respostas…" />;
    if (consulta.isError) {
      return (
        <ErroComTentarDeNovo
          mensagem={
            consulta.error instanceof ErroDeRede
              ? "Sem conexão. Conecte-se para ver as respostas."
              : "Não foi possível carregar as respostas."
          }
          aoTentar={() => void consulta.refetch()}
        />
      );
    }
    const { formulario, resumo } = consulta.data;
    const prazo = situacaoDoPrazo(formulario);
    const aberto = aceitaRespostas(formulario);
    return (
      <>
        <div className="flex flex-wrap gap-3">
          <Link
            to={caminhoDaEdicaoDoFormulario(id)}
            className="flex min-h-12 items-center gap-2 rounded-full border-2 border-tinta px-6 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta"
          >
            <Pencil aria-hidden className="size-5" />
            Editar
          </Link>
          {aberto && <EncerrarFormulario id={id} username={username} />}
          <ExcluirFormulario id={id} username={username} />
        </div>
        {prazo && (
          <p className="flex items-start gap-2 rounded-xl bg-tinta/5 px-4 py-3 font-semibold">
            <Lock aria-hidden className="mt-0.5 size-5 shrink-0" />
            {aberto ? prazo : `${prazo}. Os estudantes não respondem mais.`}
          </p>
        )}
        <output className={aviso ? "block font-semibold text-menta-escuro" : "sr-only"}>
          {aviso}
        </output>
        <p className="text-lg font-semibold">{quantosResponderam(resumo.estudantes)}</p>
        <Resumo resumo={resumo} />
        {resumo.estudantes > 0 && (
          <ApagarRespostas
            id={id}
            username={username}
            aoApagar={() => setAviso("Respostas apagadas. Agora as perguntas podem mudar.")}
          />
        )}
      </>
    );
  }

  return (
    <TelaDaConta
      titulo={(!naoEncontrado && consulta.data?.formulario.titulo) || "Formulário"}
      voltarPara={CAMINHO_DOS_FORMULARIOS_DO_FUNCIONARIO}
    >
      {conteudo()}
    </TelaDaConta>
  );
}
