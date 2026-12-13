import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Navigate, useOutletContext, useParams } from "react-router";
import TelaDaConta from "@/components/conta/TelaDaConta";
import Carregando from "@/components/estado/Carregando";
import ErroComTentarDeNovo from "@/components/estado/ErroComTentarDeNovo";
import Vazio from "@/components/estado/Vazio";
import SeloDaNota from "@/components/registro/SeloDaNota";
import { ErroApi } from "@/lib/api/erros";
import { buscarRegistro } from "@/lib/api/historico";
import type { Sessao } from "@/lib/api/tipos";
import { formatarDataLonga, hojeEmBrasilia } from "@/lib/datas/brasilia";
import { CAMINHO_DA_ESTATISTICA, CAMINHO_DO_REGISTRO } from "@/lib/historico/caminhos";
import { chaveDoRegistro } from "@/lib/historico/chaves";
import { NOTAS } from "@/lib/registro/notas";
import { SECOES } from "@/lib/registro/secoes";
import type { RegistroDiario } from "@/lib/registro/tipos";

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
    </TelaDaConta>
  );
}
