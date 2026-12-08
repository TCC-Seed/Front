import { CloudOff } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router";
import Carregando from "@/components/estado/Carregando";
import ErroComTentarDeNovo from "@/components/estado/ErroComTentarDeNovo";
import CampoDeAnotacao from "@/components/registro/CampoDeAnotacao";
import SecaoDoRegistro from "@/components/registro/SecaoDoRegistro";
import { ErroApi } from "@/lib/api/erros";
import type { Sessao } from "@/lib/api/tipos";
import { formatarDiaEMes, hojeEmBrasilia } from "@/lib/datas/brasilia";
import { SECOES, ehObrigatoria } from "@/lib/registro/secoes";
import type { CampoDaSecao, Nota, Notas } from "@/lib/registro/tipos";
import { usePendentes } from "@/lib/registro/usePendentes";
import { useRegistroDoDia } from "@/lib/registro/useRegistroDoDia";
import {
  MENSAGEM_NOTAS_FALTANDO,
  contarRespondidas,
  notasDoRegistro,
  primeiraObrigatoriaSemNota,
} from "@/lib/registro/validacao";

const MENSAGEM_ERRO_AO_SALVAR = "Não foi possível salvar o registro agora. Tente de novo.";
const MENSAGEM_GUARDADO =
  "Sem conexão. Seu registro foi guardado e será enviado quando a internet voltar.";

type Origem = "nada" | "vazio" | "api" | "pendente";

const PRIORIDADE: Record<Origem, number> = { nada: 0, vazio: 1, api: 2, pendente: 3 };

function mensagemDoErro(erro: unknown): string {
  if (erro instanceof ErroApi && erro.status < 500) {
    const primeira = Object.values(erro.campos)[0];
    if (primeira) return primeira;
  }
  return MENSAGEM_ERRO_AO_SALVAR;
}

export default function RegistroPage() {
  const { username } = useOutletContext<Sessao>();
  return <RegistroDoEstudante username={username} />;
}

function RegistroDoEstudante({ username }: { username: string }) {
  const [dia, setDia] = useState(hojeEmBrasilia);
  const [diaNaoEnviado, setDiaNaoEnviado] = useState<string | null>(null);

  function virarODia(hoje: string, comAviso: boolean) {
    setDiaNaoEnviado(comAviso ? dia : null);
    setDia(hoje);
  }

  return (
    <FormularioDoDia
      key={dia}
      username={username}
      data={dia}
      diaNaoEnviado={diaNaoEnviado}
      aoVirarODia={virarODia}
    />
  );
}

function FormularioDoDia({
  username,
  data,
  diaNaoEnviado,
  aoVirarODia,
}: {
  username: string;
  data: string;
  diaNaoEnviado: string | null;
  aoVirarODia: (hoje: string, comAviso: boolean) => void;
}) {
  const { consulta, gravacao, salvar } = useRegistroDoDia(username, data);
  const [notas, setNotas] = useState<Notas>({});
  const [anotacao, setAnotacao] = useState("");
  const [origem, setOrigem] = useState<Origem>("nada");
  const [tocado, setTocado] = useState(false);
  const [mostrarFaltas, setMostrarFaltas] = useState(false);
  const primeirasOpcoes = useRef<Partial<Record<CampoDaSecao, HTMLInputElement | null>>>({});
  const pendentes = usePendentes(username);

  const pendenteDeHoje = pendentes.find((pendente) => pendente.data === data);
  const semResposta =
    consulta.fetchStatus === "paused" ||
    (consulta.isError && !(consulta.error instanceof ErroApi && consulta.error.respondidaPelaApi));
  const melhorOrigem: Origem = pendenteDeHoje
    ? "pendente"
    : consulta.isSuccess
      ? "api"
      : semResposta
        ? "vazio"
        : "nada";

  if (!tocado && PRIORIDADE[melhorOrigem] > PRIORIDADE[origem]) {
    setOrigem(melhorOrigem);
    if (pendenteDeHoje) {
      setNotas(notasDoRegistro(pendenteDeHoje.notas));
      setAnotacao(pendenteDeHoje.anotacao);
    } else if (consulta.data) {
      setNotas(notasDoRegistro(consulta.data));
      setAnotacao(consulta.data.anotacao ?? "");
    }
  }

  const naoEnviado = tocado && !gravacao.isSuccess;

  useEffect(() => {
    function conferirODia() {
      if (document.visibilityState !== "visible") return;
      const hoje = hojeEmBrasilia();
      if (hoje !== data) aoVirarODia(hoje, naoEnviado);
    }

    document.addEventListener("visibilitychange", conferirODia);
    return () => document.removeEventListener("visibilitychange", conferirODia);
  }, [data, naoEnviado, aoVirarODia]);

  function aoMudar() {
    setTocado(true);
    if (gravacao.isSuccess || gravacao.isError) gravacao.reset();
  }

  function escolher(campo: CampoDaSecao, nota: Nota | null) {
    aoMudar();
    setNotas((atuais) => ({ ...atuais, [campo]: nota }));
  }

  function desmarcar(campo: CampoDaSecao) {
    aoMudar();
    setNotas((atuais) => {
      const novas = { ...atuais };
      delete novas[campo];
      return novas;
    });
  }

  function mudarAnotacao(valor: string) {
    aoMudar();
    setAnotacao(valor);
  }

  function registrar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (gravacao.isPending) return;
    const hoje = hojeEmBrasilia();
    if (hoje !== data) {
      aoVirarODia(hoje, true);
      return;
    }
    const faltando = primeiraObrigatoriaSemNota(notas);
    if (faltando) {
      setMostrarFaltas(true);
      const opcao = primeirasOpcoes.current[faltando];
      opcao?.focus();
      opcao?.scrollIntoView({ block: "center" });
      return;
    }
    salvar({ notas, anotacao });
  }

  if (origem === "nada" && consulta.isError) {
    return (
      <ErroComTentarDeNovo
        mensagem="Não foi possível carregar o registro de hoje."
        aoTentar={() => void consulta.refetch()}
      />
    );
  }
  if (origem === "nada") return <Carregando mensagem="Carregando o registro de hoje…" />;

  const respondidas = contarRespondidas(notas);
  const faltam = mostrarFaltas && primeiraObrigatoriaSemNota(notas) !== null;
  const jaExiste = Boolean(consulta.data ?? pendenteDeHoje);
  const guardado = gravacao.data?.tipo === "guardado";

  return (
    <form noValidate onSubmit={registrar} className="flex flex-col gap-4 py-4">
      <header className="flex flex-col gap-1">
        <h1 className="font-titulo text-2xl font-bold">Registro diário</h1>
        <p className="text-gray-700">{`Como você está hoje, ${formatarDiaEMes(data)}?`}</p>
        {diaNaoEnviado && (
          <p role="alert" className="text-sm font-semibold text-red-700">
            {`O dia virou. O registro de ${formatarDiaEMes(diaNaoEnviado)} não foi enviado.`}
          </p>
        )}
        <output className="font-semibold text-menta-escuro">
          {`${respondidas} de ${SECOES.length} respondidas`}
        </output>
        {pendenteDeHoje && (
          <output className="flex w-fit items-center gap-2 rounded-full bg-humor-3 px-3 py-1 text-sm font-semibold">
            <CloudOff aria-hidden className="size-4" />
            Aguardando envio
          </output>
        )}
      </header>

      <div className="flex flex-col gap-2">
        {SECOES.map((secao) => (
          <SecaoDoRegistro
            key={secao.campo}
            secao={secao}
            nota={notas[secao.campo]}
            aoEscolher={(nota) => escolher(secao.campo, nota)}
            aoDesmarcar={() => desmarcar(secao.campo)}
            aoPular={ehObrigatoria(secao) ? undefined : () => escolher(secao.campo, null)}
            semNota={
              mostrarFaltas && ehObrigatoria(secao) && typeof notas[secao.campo] !== "number"
            }
            ref={(elemento) => {
              primeirasOpcoes.current[secao.campo] = elemento;
            }}
          />
        ))}
      </div>

      <CampoDeAnotacao valor={anotacao} aoMudar={mudarAnotacao} />

      {faltam && (
        <p role="alert" className="text-sm text-red-700">
          {MENSAGEM_NOTAS_FALTANDO}
        </p>
      )}
      {gravacao.isError && (
        <p role="alert" className="text-sm text-red-700">
          {mensagemDoErro(gravacao.error)}
        </p>
      )}
      {gravacao.isSuccess && (
        <output className="rounded-xl bg-menta/25 px-4 py-3 font-semibold">
          {guardado ? MENSAGEM_GUARDADO : "Registro de hoje salvo"}
        </output>
      )}

      <button
        type="submit"
        disabled={gravacao.isPending}
        className="mx-auto min-h-12 w-full max-w-60 rounded-full bg-menta font-titulo text-xl font-bold shadow-md transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta disabled:opacity-70"
      >
        {gravacao.isPending ? "Salvando…" : jaExiste ? "Salvar alterações" : "Registrar"}
      </button>
    </form>
  );
}
