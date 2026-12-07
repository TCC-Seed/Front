import { CloudOff } from "lucide-react";
import { useRef, useState } from "react";
import { useOutletContext } from "react-router";
import Carregando from "@/components/estado/Carregando";
import ErroComTentarDeNovo from "@/components/estado/ErroComTentarDeNovo";
import CampoDeAnotacao from "@/components/registro/CampoDeAnotacao";
import SecaoDoRegistro from "@/components/registro/SecaoDoRegistro";
import { ErroApi } from "@/lib/api/erros";
import type { Sessao } from "@/lib/api/tipos";
import { formatarDiaEMes } from "@/lib/datas/brasilia";
import { SECOES } from "@/lib/registro/secoes";
import type { CampoDaSecao, Nota, Notas, Pendente, RegistroDiario } from "@/lib/registro/tipos";
import { usePendentes } from "@/lib/registro/usePendentes";
import { useRegistroDoDia } from "@/lib/registro/useRegistroDoDia";
import {
  MENSAGEM_NOTAS_FALTANDO,
  contarRespondidas,
  primeiraSecaoSemNota,
  temTodasAsNotas,
} from "@/lib/registro/validacao";

const MENSAGEM_ERRO_AO_SALVAR = "Não foi possível salvar o registro agora. Tente de novo.";
const MENSAGEM_GUARDADO =
  "Sem conexão. Seu registro foi guardado e será enviado quando a internet voltar.";

type Origem = "nada" | "vazio" | "api" | "pendente";

const PRIORIDADE: Record<Origem, number> = { nada: 0, vazio: 1, api: 2, pendente: 3 };

function notasDoRegistro(registro: RegistroDiario | Pendente["notas"]): Notas {
  return Object.fromEntries(SECOES.map(({ campo }) => [campo, registro[campo]]));
}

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
  const { data, consulta, gravacao, salvar } = useRegistroDoDia(username);
  const [notas, setNotas] = useState<Notas>({});
  const [anotacao, setAnotacao] = useState("");
  const [origem, setOrigem] = useState<Origem>("nada");
  const [tocado, setTocado] = useState(false);
  const [mostrarFaltas, setMostrarFaltas] = useState(false);
  const primeirasOpcoes = useRef<Partial<Record<CampoDaSecao, HTMLInputElement | null>>>({});
  const pendentes = usePendentes(username);

  const pendenteDeHoje = pendentes.find((pendente) => pendente.data === data);
  const pendentesDeOutrosDias = pendentes.filter((pendente) => pendente.data !== data);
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

  function aoMudar() {
    setTocado(true);
    if (gravacao.isSuccess || gravacao.isError) gravacao.reset();
  }

  function escolher(campo: CampoDaSecao, nota: Nota) {
    aoMudar();
    setNotas((atuais) => ({ ...atuais, [campo]: nota }));
  }

  function mudarAnotacao(valor: string) {
    aoMudar();
    setAnotacao(valor);
  }

  function registrar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (gravacao.isPending) return;
    if (!temTodasAsNotas(notas)) {
      setMostrarFaltas(true);
      const faltando = primeiraSecaoSemNota(notas);
      const opcao = faltando ? primeirasOpcoes.current[faltando] : null;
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
  const faltam = mostrarFaltas && !temTodasAsNotas(notas);
  const jaExiste = Boolean(consulta.data ?? pendenteDeHoje);
  const guardado = gravacao.data?.tipo === "guardado";

  return (
    <form noValidate onSubmit={registrar} className="flex flex-col gap-4 py-4">
      <header className="flex flex-col gap-1">
        <h1 className="font-titulo text-2xl font-bold">Registro diário</h1>
        <p className="text-gray-700">{`Como você está hoje, ${formatarDiaEMes(data)}?`}</p>
        <output className="font-semibold text-menta-escuro">
          {`${respondidas} de ${SECOES.length} respondidas`}
        </output>
        {pendenteDeHoje && (
          <output className="flex w-fit items-center gap-2 rounded-full bg-humor-3 px-3 py-1 text-sm font-semibold">
            <CloudOff aria-hidden className="size-4" />
            Aguardando envio
          </output>
        )}
        {pendentesDeOutrosDias.map((pendente) => (
          <p key={pendente.data} className="text-sm text-gray-700">
            {`Registro de ${formatarDiaEMes(pendente.data)} aguardando envio`}
          </p>
        ))}
      </header>

      <div className="flex flex-col gap-2">
        {SECOES.map((secao) => (
          <SecaoDoRegistro
            key={secao.campo}
            secao={secao}
            nota={notas[secao.campo]}
            aoEscolher={(nota) => escolher(secao.campo, nota)}
            semNota={mostrarFaltas && notas[secao.campo] === undefined}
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
