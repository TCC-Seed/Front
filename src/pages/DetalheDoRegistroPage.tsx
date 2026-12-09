import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { Navigate, useNavigate, useOutletContext, useParams } from "react-router";
import TelaDaConta from "@/components/conta/TelaDaConta";
import Carregando from "@/components/estado/Carregando";
import DialogoDeConfirmacao from "@/components/estado/DialogoDeConfirmacao";
import ErroComTentarDeNovo from "@/components/estado/ErroComTentarDeNovo";
import Vazio from "@/components/estado/Vazio";
import SeloDaNota from "@/components/registro/SeloDaNota";
import { ErroApi, ErroDeRede } from "@/lib/api/erros";
import { buscarRegistro, excluirRegistro } from "@/lib/api/historico";
import type { Sessao } from "@/lib/api/tipos";
import { formatarDataLonga, formatarDiaEMes, hojeEmBrasilia } from "@/lib/datas/brasilia";
import { CAMINHO_DA_ESTATISTICA, CAMINHO_DO_REGISTRO } from "@/lib/historico/caminhos";
import { atualizarHistorico, chaveDoRegistro } from "@/lib/historico/chaves";
import { NOTAS } from "@/lib/registro/notas";
import { SECOES } from "@/lib/registro/secoes";
import type { RegistroDiario } from "@/lib/registro/tipos";

function mensagemDaExclusao(erro: unknown) {
  if (erro instanceof ErroDeRede) return "Sem conexão. Conecte-se para excluir o registro.";
  return "Não foi possível excluir agora. Tente de novo.";
}

function NotasDoDia({ registro }: { registro: RegistroDiario }) {
  return (
    <ul aria-label="Notas do dia" className="flex flex-col divide-y divide-tinta/15">
      {SECOES.map(({ campo, rotulo }) => {
        const nota = registro[campo];
        return (
          <li key={campo} className="flex min-h-12 items-center gap-3 py-2">
            <span className="flex-1">{rotulo}</span>
            {nota === null ? (
              <span className="text-tinta/70">Pulada</span>
            ) : (
              <span className="flex items-center gap-2 font-semibold">
                {NOTAS[nota - 1]?.nome}
                <SeloDaNota nota={nota} tamanho="pequeno" />
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function ExcluirRegistro({ registro, username }: { registro: RegistroDiario; username: string }) {
  const navegar = useNavigate();
  const clienteDeConsultas = useQueryClient();
  const dialogo = useRef<HTMLDialogElement>(null);
  const excluindo = useRef(false);
  const data = registro.dataPreenchimento;

  const exclusao = useMutation({
    mutationFn: () => excluirRegistro(registro.id),
    onSuccess: async () => {
      await navegar(CAMINHO_DA_ESTATISTICA, { replace: true, state: { registroExcluido: data } });
      clienteDeConsultas.removeQueries({ queryKey: chaveDoRegistro(username, registro.id) });
      await atualizarHistorico(clienteDeConsultas, username);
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
        className="mx-auto flex min-h-12 items-center gap-2 rounded-full border-2 border-red-700 px-6 font-semibold text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta"
      >
        <Trash2 aria-hidden className="size-5" />
        Excluir registro
      </button>
      <DialogoDeConfirmacao
        dialogo={dialogo}
        titulo={`Excluir o registro de ${formatarDiaEMes(data)}?`}
        texto="As notas e a anotação desse dia serão apagadas. Não dá para desfazer."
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

export default function DetalheDoRegistroPage() {
  const { username } = useOutletContext<Sessao>();
  const id = Number(useParams().id);
  const valido = Number.isInteger(id) && id > 0;
  const [hoje] = useState(hojeEmBrasilia);
  const consulta = useQuery({
    queryKey: chaveDoRegistro(username, id),
    queryFn: ({ signal }) => buscarRegistro(id, signal),
    enabled: valido,
  });

  const naoEncontrado =
    !valido || (consulta.error instanceof ErroApi && consulta.error.status === 404);
  if (naoEncontrado) {
    return (
      <TelaDaConta titulo="Registro" voltarPara={CAMINHO_DA_ESTATISTICA}>
        <Vazio mensagem="Registro não encontrado." />
      </TelaDaConta>
    );
  }
  if (consulta.isPending) {
    return (
      <TelaDaConta titulo="Registro" voltarPara={CAMINHO_DA_ESTATISTICA}>
        <Carregando mensagem="Carregando o registro…" />
      </TelaDaConta>
    );
  }
  if (consulta.isError) {
    return (
      <TelaDaConta titulo="Registro" voltarPara={CAMINHO_DA_ESTATISTICA}>
        <ErroComTentarDeNovo
          mensagem="Não foi possível carregar o registro."
          aoTentar={() => void consulta.refetch()}
        />
      </TelaDaConta>
    );
  }

  const registro = consulta.data;
  if (registro.dataPreenchimento === hoje) return <Navigate to={CAMINHO_DO_REGISTRO} replace />;
  const anotacao = registro.anotacao?.trim();

  return (
    <TelaDaConta
      titulo={formatarDataLonga(registro.dataPreenchimento)}
      voltarPara={CAMINHO_DA_ESTATISTICA}
    >
      <NotasDoDia registro={registro} />
      {anotacao && (
        <section className="flex flex-col gap-2">
          <h2 className="font-titulo text-xl font-bold">Anotação</h2>
          <p className="whitespace-pre-wrap rounded-xl bg-tinta/5 px-4 py-3">{anotacao}</p>
        </section>
      )}
      <ExcluirRegistro registro={registro} username={username} />
    </TelaDaConta>
  );
}
