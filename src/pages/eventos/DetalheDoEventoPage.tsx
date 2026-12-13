import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, Clock, ExternalLink, Pencil, Trash2 } from "lucide-react";
import { useRef } from "react";
import { Link, useNavigate, useOutletContext, useParams } from "react-router";
import TelaDaConta from "@/components/conta/TelaDaConta";
import Carregando from "@/components/estado/Carregando";
import DialogoDeConfirmacao from "@/components/estado/DialogoDeConfirmacao";
import ErroComTentarDeNovo from "@/components/estado/ErroComTentarDeNovo";
import Vazio from "@/components/estado/Vazio";
import DescricaoComLinks from "@/components/feed/DescricaoComLinks";
import { ErroApi, ErroDeRede } from "@/lib/api/erros";
import { buscarEvento, excluirEvento, type Evento } from "@/lib/api/eventos";
import type { Sessao } from "@/lib/api/tipos";
import { formatarDataLonga } from "@/lib/datas/brasilia";
import { mesDe, ultimoDiaDoEvento } from "@/lib/eventos/calendario";
import {
  caminhoDaEdicaoDoEvento,
  caminhoDoCalendario,
  chaveDoEvento,
  chaveDosEventos,
} from "@/lib/eventos/caminhos";
import { linkSeguro } from "@/lib/eventos/validacao";
import { etiquetasDaPublicacao } from "@/lib/feed/publicacoes";

function mensagemDaExclusao(erro: unknown) {
  if (erro instanceof ErroDeRede) return "Sem conexão. Conecte-se para excluir o evento.";
  return "Não foi possível excluir agora. Tente de novo.";
}

function ExcluirEvento({ evento, username }: { evento: Evento; username: string }) {
  const navegar = useNavigate();
  const clienteDeConsultas = useQueryClient();
  const dialogo = useRef<HTMLDialogElement>(null);
  const excluindo = useRef(false);

  const exclusao = useMutation({
    mutationFn: () => excluirEvento(evento.id),
    onSuccess: async () => {
      await navegar(caminhoDoCalendario("FUNCIONARIO", mesDe(evento.dataInicio)), {
        replace: true,
        state: { avisoDoCalendario: "Evento excluído." },
      });
      clienteDeConsultas.removeQueries({ queryKey: chaveDoEvento(username, evento.id) });
      await clienteDeConsultas.invalidateQueries({ queryKey: chaveDosEventos(username) });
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
        titulo="Excluir o evento?"
        texto="Ele some do calendário dos estudantes. Não dá para desfazer."
        erro={exclusao.isError ? mensagemDaExclusao(exclusao.error) : undefined}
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

function Datas({ evento }: { evento: Evento }) {
  const fim = ultimoDiaDoEvento(evento);
  return (
    <ul aria-label="Quando" className="flex flex-col gap-2">
      <li className="flex items-center gap-2">
        <CalendarDays aria-hidden className="size-5 shrink-0" />
        {fim === evento.dataInicio
          ? formatarDataLonga(evento.dataInicio)
          : `${formatarDataLonga(evento.dataInicio)} até ${formatarDataLonga(fim)}`}
      </li>
      {evento.horaInicio && (
        <li className="flex items-center gap-2">
          <Clock aria-hidden className="size-5 shrink-0" />
          Às {evento.horaInicio.slice(0, 5)}
        </li>
      )}
    </ul>
  );
}

function Detalhe({ evento, sessao }: { evento: Evento; sessao: Sessao }) {
  const link = evento.link && linkSeguro(evento.link) ? evento.link.trim() : null;
  const descricao = evento.descricao?.trim();
  return (
    <>
      <Datas evento={evento} />
      {evento.categorias.length > 0 && (
        <ul aria-label="Seções" className="flex flex-wrap gap-2">
          {etiquetasDaPublicacao(evento.categorias).map((categoria) => (
            <li
              key={categoria}
              className="rounded-full bg-menta/40 px-3 py-1 text-sm font-semibold"
            >
              {categoria}
            </li>
          ))}
        </ul>
      )}
      {descricao && <DescricaoComLinks texto={descricao} />}
      {link && (
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-12 w-fit items-center gap-2 rounded-full bg-menta px-6 font-semibold text-tinta shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-menta-escuro"
        >
          <ExternalLink aria-hidden className="size-5" />
          Abrir link
        </a>
      )}
      {sessao.tipo === "FUNCIONARIO" && (
        <div className="flex flex-wrap gap-3 border-t border-tinta/15 pt-4">
          <Link
            to={caminhoDaEdicaoDoEvento(evento.id)}
            className="flex min-h-12 items-center gap-2 rounded-full border-2 border-tinta px-6 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta"
          >
            <Pencil aria-hidden className="size-5" />
            Editar
          </Link>
          <ExcluirEvento evento={evento} username={sessao.username} />
        </div>
      )}
    </>
  );
}

export default function DetalheDoEventoPage() {
  const sessao = useOutletContext<Sessao>();
  const id = Number(useParams().id);
  const valido = Number.isInteger(id) && id > 0;
  const consulta = useQuery({
    queryKey: chaveDoEvento(sessao.username, id),
    queryFn: ({ signal }) => buscarEvento(id, signal),
    enabled: valido,
  });
  const naoEncontrado =
    !valido || (consulta.error instanceof ErroApi && consulta.error.status === 404);
  const evento = naoEncontrado ? undefined : consulta.data;
  const voltarPara = caminhoDoCalendario(sessao.tipo, evento && mesDe(evento.dataInicio));

  function conteudo() {
    if (naoEncontrado) return <Vazio mensagem="Evento não encontrado." />;
    if (consulta.isPending) return <Carregando mensagem="Carregando o evento…" />;
    if (consulta.isError) {
      return (
        <ErroComTentarDeNovo
          mensagem={
            consulta.error instanceof ErroDeRede
              ? "Sem conexão. Conecte-se para ver o evento."
              : "Não foi possível carregar o evento."
          }
          aoTentar={() => void consulta.refetch()}
        />
      );
    }
    return <Detalhe evento={consulta.data} sessao={sessao} />;
  }

  return (
    <TelaDaConta titulo={evento?.titulo ?? "Evento"} voltarPara={voltarPara}>
      {conteudo()}
    </TelaDaConta>
  );
}
