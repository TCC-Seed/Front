import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useOutletContext, useSearchParams } from "react-router";
import Carregando from "@/components/estado/Carregando";
import ErroComTentarDeNovo from "@/components/estado/ErroComTentarDeNovo";
import Vazio from "@/components/estado/Vazio";
import GradeDoMes from "@/components/eventos/GradeDoMes";
import ListaDeEventos from "@/components/eventos/ListaDeEventos";
import FiltroDeSecao from "@/components/feed/FiltroDeSecao";
import { ErroDeRede } from "@/lib/api/erros";
import { listarEventos, type Evento } from "@/lib/api/eventos";
import type { Sessao } from "@/lib/api/tipos";
import { formatarDataLonga, hojeEmBrasilia } from "@/lib/datas/brasilia";
import {
  eventosPorDia,
  filtrarEventosPorSecao,
  mesDe,
  mesDoEndereco,
  proximosEventos,
} from "@/lib/eventos/calendario";
import { CAMINHO_DO_NOVO_EVENTO, caminhoDoEvento, chaveDosEventos } from "@/lib/eventos/caminhos";

export const EVENTOS_POR_VEZ = 10;

function avisoDoEstado(estado: unknown): string | null {
  if (typeof estado !== "object" || estado === null) return null;
  const { avisoDoCalendario } = estado as { avisoDoCalendario?: unknown };
  return typeof avisoDoCalendario === "string" ? avisoDoCalendario : null;
}

function mensagemDoErro(erro: unknown) {
  if (erro instanceof ErroDeRede) return "Sem conexão. Conecte-se para ver os eventos.";
  return "Não foi possível carregar os eventos.";
}

type PropsDoConteudo = {
  eventos: readonly Evento[];
  secao: string | null;
  mes: string;
  hoje: string;
  caminhoDe: (evento: Evento) => string;
  aoMudarMes: (mes: string) => void;
};

function ConteudoDoCalendario({
  eventos,
  secao,
  mes,
  hoje,
  caminhoDe,
  aoMudarMes,
}: PropsDoConteudo) {
  const [diaEscolhido, setDiaEscolhido] = useState<string | null>(null);
  const [quantos, setQuantos] = useState(EVENTOS_POR_VEZ);
  const filtrados = filtrarEventosPorSecao(eventos, secao);
  const porDia = eventosPorDia(filtrados);
  const dia = diaEscolhido ?? (mesDe(hoje) === mes ? hoje : null);
  const doDia = dia === null ? [] : (porDia.get(dia) ?? []);
  const proximos = proximosEventos(filtrados, hoje);

  function mudarMes(novo: string) {
    setDiaEscolhido(null);
    aoMudarMes(novo);
  }

  function vazioDosProximos() {
    if (secao !== null && filtrados.length === 0) return `Nenhum evento de ${secao}.`;
    if (eventos.length === 0) return "Nenhum evento marcado.";
    return "Nenhum evento daqui para a frente.";
  }

  return (
    <>
      <GradeDoMes
        mes={mes}
        hoje={hoje}
        porDia={porDia}
        diaEscolhido={dia}
        aoEscolherDia={setDiaEscolhido}
        aoMudarMes={mudarMes}
      />
      {dia !== null && (
        <section aria-labelledby="eventos-do-dia" className="flex flex-col gap-3">
          <h2 id="eventos-do-dia" className="font-titulo text-xl font-bold">
            {dia === hoje ? "Hoje" : formatarDataLonga(dia)}
          </h2>
          {doDia.length === 0 ? (
            <p className="text-tinta/80">Nenhum evento neste dia.</p>
          ) : (
            <ListaDeEventos rotulo="Eventos do dia" eventos={doDia} caminhoDe={caminhoDe} />
          )}
        </section>
      )}
      <section aria-labelledby="proximos-eventos" className="flex flex-col gap-3">
        <h2 id="proximos-eventos" className="font-titulo text-xl font-bold">
          Próximos eventos
        </h2>
        {proximos.length === 0 ? (
          <Vazio mensagem={vazioDosProximos()} />
        ) : (
          <>
            <ListaDeEventos
              rotulo="Próximos eventos"
              eventos={proximos.slice(0, quantos)}
              caminhoDe={caminhoDe}
            />
            {proximos.length > quantos && (
              <button
                type="button"
                onClick={() => setQuantos((atual) => atual + EVENTOS_POR_VEZ)}
                className="mx-auto min-h-11 rounded-full border-2 border-tinta px-6 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta"
              >
                Ver mais
              </button>
            )}
          </>
        )}
      </section>
    </>
  );
}

export default function CalendarioPage() {
  const { tipo, username } = useOutletContext<Sessao>();
  const funcionario = tipo === "FUNCIONARIO";
  const { state } = useLocation();
  const [parametros, setParametros] = useSearchParams();
  const [hoje] = useState(hojeEmBrasilia);
  const [aviso] = useState(() => avisoDoEstado(state));
  const [secao, setSecao] = useState<string | null>(null);
  const mes = mesDoEndereco(parametros.get("mes"), hoje);
  const consulta = useQuery({
    queryKey: chaveDosEventos(username),
    queryFn: ({ signal }) => listarEventos(signal),
  });

  function mudarMes(novo: string) {
    setParametros({ mes: novo }, { replace: true, state });
  }

  function conteudo() {
    if (consulta.isPending) return <Carregando mensagem="Carregando os eventos…" />;
    if (consulta.isError) {
      return (
        <ErroComTentarDeNovo
          mensagem={mensagemDoErro(consulta.error)}
          aoTentar={() => void consulta.refetch()}
        />
      );
    }
    return (
      <ConteudoDoCalendario
        eventos={consulta.data}
        secao={secao}
        mes={mes}
        hoje={hoje}
        caminhoDe={({ id }) => caminhoDoEvento(tipo, id)}
        aoMudarMes={mudarMes}
      />
    );
  }

  return (
    <section className="flex flex-col gap-6 pt-4">
      <h1 className="font-titulo text-2xl font-bold">{funcionario ? "Eventos" : "Calendário"}</h1>
      {aviso && <output className="rounded-xl bg-menta/40 px-4 py-3 font-semibold">{aviso}</output>}
      {funcionario && (
        <Link
          to={CAMINHO_DO_NOVO_EVENTO}
          className="flex min-h-12 w-fit items-center gap-2 rounded-full bg-menta px-6 font-semibold text-tinta shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-menta-escuro"
        >
          <Plus aria-hidden className="size-5" />
          Novo evento
        </Link>
      )}
      <FiltroDeSecao valor={secao} aoEscolher={setSecao} />
      {conteudo()}
    </section>
  );
}
