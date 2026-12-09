import { useQuery } from "@tanstack/react-query";
import { TriangleAlert } from "lucide-react";
import { useOutletContext } from "react-router";
import FormularioDaExclusao from "@/components/conta/FormularioDaExclusao";
import TelaDaConta from "@/components/conta/TelaDaConta";
import Carregando from "@/components/estado/Carregando";
import ErroComTentarDeNovo from "@/components/estado/ErroComTentarDeNovo";
import { consultarExclusao } from "@/lib/api/conta";
import type { Sessao } from "@/lib/api/tipos";
import { avisoDoUltimoFuncionario } from "@/lib/conta/exclusao";
import { useIesDoPerfil } from "@/lib/conta/useIesDoPerfil";
import { usePerfil } from "@/lib/conta/usePerfil";

const TITULO = "Excluir conta";
const SEM_VOLTA = "Não dá para desfazer.";

function ExclusaoDoEstudante({ username }: { username: string }) {
  return (
    <>
      <p>
        Vamos apagar a sua conta, os dados do cadastro e todos os seus registros diários.{" "}
        {SEM_VOLTA}
      </p>
      <FormularioDaExclusao tipo="ESTUDANTE" username={username} />
    </>
  );
}

function ExclusaoDoFuncionario({ username }: { username: string }) {
  const consulta = useQuery({
    queryKey: ["exclusao"],
    queryFn: ({ signal }) => consultarExclusao(signal),
    staleTime: 0,
  });
  const perfil = usePerfil("FUNCIONARIO");
  const ies = useIesDoPerfil(perfil.data?.iesId);
  const ultimo = consulta.data?.ultimoFuncionario === true;

  if (consulta.isError || perfil.isError || (ultimo && ies.isError)) {
    return (
      <ErroComTentarDeNovo
        mensagem="Não foi possível conferir a exclusão agora."
        aoTentar={() => {
          if (consulta.isError) void consulta.refetch();
          if (perfil.isError) void perfil.refetch();
          if (ies.isError) void ies.refetch();
        }}
      />
    );
  }
  if (!consulta.data || (ultimo && !ies.data)) {
    return <Carregando mensagem="Conferindo a sua instituição…" />;
  }

  return (
    <>
      <p>Vamos apagar a sua conta e os dados do cadastro. {SEM_VOLTA}</p>
      {ultimo && ies.data ? (
        <p className="flex gap-3 rounded-xl border-2 border-red-700 bg-red-50 px-4 py-3 font-semibold text-red-800">
          <TriangleAlert aria-hidden className="mt-0.5 size-6 shrink-0" />
          {avisoDoUltimoFuncionario(ies.data.nome, consulta.data.estudantes)}
        </p>
      ) : (
        <p className="text-tinta/80">
          Se você for o último funcionário da instituição, ela e os estudantes também são apagados.
        </p>
      )}
      <FormularioDaExclusao
        tipo="FUNCIONARIO"
        username={username}
        nomeParaConfirmar={ultimo ? ies.data?.nome : undefined}
      />
    </>
  );
}

export default function ExcluirContaPage() {
  const { tipo, username } = useOutletContext<Sessao>();
  return (
    <TelaDaConta titulo={TITULO}>
      {tipo === "FUNCIONARIO" ? (
        <ExclusaoDoFuncionario username={username} />
      ) : (
        <ExclusaoDoEstudante username={username} />
      )}
    </TelaDaConta>
  );
}
