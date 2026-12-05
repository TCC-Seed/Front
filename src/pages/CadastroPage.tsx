import { ChevronLeft } from "lucide-react";
import { useReducer } from "react";
import { Link, Navigate, useSearchParams } from "react-router";
import EscolhaDoPerfil from "@/components/cadastro/EscolhaDoPerfil";
import FormularioDeCadastro from "@/components/cadastro/FormularioDeCadastro";
import Abertura from "@/components/estado/Abertura";
import type { Perfil } from "@/lib/cadastro/dados";
import { ESTADO_INICIAL, reduzirCadastro } from "@/lib/cadastro/estado";
import { telaInicial } from "@/lib/sessao/destino";
import { useSessao } from "@/lib/sessao/useSessao";
import { COR_DO_TEMA } from "@/lib/tema/cores";
import { useCorDoTema } from "@/lib/tema/useCorDoTema";

const SUBTITULO: Record<Perfil, string> = {
  estudante: "Cadastro de estudante",
  funcionario: "Cadastro de funcionário da IES",
};

function lerPerfil(valor: string | null): Perfil | null {
  return valor === "estudante" || valor === "funcionario" ? valor : null;
}

export default function CadastroPage() {
  const [consulta] = useSearchParams();
  const { data: sessao, isFetching } = useSessao();
  const [estado, despachar] = useReducer(reduzirCadastro, ESTADO_INICIAL);
  useCorDoTema(COR_DO_TEMA);

  if (sessao) return <Navigate to={telaInicial(sessao.tipo)} replace />;
  if (sessao === undefined && isFetching) return <Abertura />;

  const perfil = lerPerfil(consulta.get("perfil"));

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-white font-texto text-tinta">
      <div
        aria-hidden
        className="absolute -top-[24vh] -left-[25vw] h-[40vh] w-[115vw] max-w-[44rem] rounded-full bg-menta shadow-md"
      />

      <div className="relative mx-auto flex w-full max-w-sm flex-1 flex-col px-6 pt-[env(safe-area-inset-top)]">
        <Link
          to={perfil ? "/cadastro" : "/entrar"}
          className="-ml-2 mt-3 flex min-h-11 w-fit items-center gap-1 rounded-full pr-3 pl-1 font-semibold focus-visible:outline-2 focus-visible:outline-tinta"
        >
          <ChevronLeft aria-hidden className="size-5" />
          Voltar
        </Link>
        <p className="mt-2 text-center font-marca text-3xl">Seed</p>

        <main className="mt-[10vh] flex flex-1 flex-col pb-10">
          <h1 className="text-center font-titulo text-3xl font-bold">Criar conta</h1>
          <p className="mt-2 text-center font-titulo text-xl">
            {perfil ? SUBTITULO[perfil] : "Como você vai usar o Seed?"}
          </p>

          {perfil ? (
            <FormularioDeCadastro perfil={perfil} estado={estado} despachar={despachar} />
          ) : (
            <EscolhaDoPerfil />
          )}

          <p className="mt-6 flex items-center justify-center gap-1">
            Já tem conta?
            <Link
              to="/entrar"
              className="inline-flex min-h-11 items-center px-1 font-semibold text-menta-escuro underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-menta-escuro"
            >
              Entrar
            </Link>
          </p>
        </main>
      </div>
    </div>
  );
}
