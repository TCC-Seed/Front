import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, Eye, EyeOff, RefreshCw } from "lucide-react";
import { useRef, useState } from "react";
import { Navigate, useOutletContext } from "react-router";
import TelaDaConta from "@/components/conta/TelaDaConta";
import ComPerfil from "@/components/conta/ComPerfil";
import Carregando from "@/components/estado/Carregando";
import DialogoDeConfirmacao from "@/components/estado/DialogoDeConfirmacao";
import ErroComTentarDeNovo from "@/components/estado/ErroComTentarDeNovo";
import { ErroDeRede } from "@/lib/api/erros";
import { buscarChaveDaIes, renovarChaveDaIes, type IesPrivada } from "@/lib/api/ferramentas";
import type { Sessao } from "@/lib/api/tipos";
import { CAMINHO_DA_CONTA } from "@/lib/conta/caminhos";
import { chaveDaChaveDaIes } from "@/lib/ferramentas/caminhos";

const BOTAO =
  "flex min-h-12 items-center gap-2 rounded-full border-2 border-tinta px-5 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta";

function Chave({ ies, username }: { ies: IesPrivada; username: string }) {
  const clienteDeConsultas = useQueryClient();
  const [visivel, setVisivel] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const dialogo = useRef<HTMLDialogElement>(null);
  const renovando = useRef(false);

  const renovacao = useMutation({
    mutationFn: () => renovarChaveDaIes(ies.id),
    onSuccess: (nova) => {
      clienteDeConsultas.setQueryData(chaveDaChaveDaIes(username), nova);
      dialogo.current?.close();
      setVisivel(true);
      setAviso("Chave nova gerada. A anterior não serve mais.");
    },
    onSettled: () => {
      renovando.current = false;
    },
  });

  async function copiar() {
    try {
      await navigator.clipboard.writeText(ies.chaveIes);
      setAviso("Chave copiada.");
    } catch {
      setVisivel(true);
      setAviso("Não deu para copiar. Selecione a chave e copie à mão.");
    }
  }

  function confirmar() {
    if (renovando.current) return;
    renovando.current = true;
    renovacao.mutate();
  }

  return (
    <>
      <p className="text-tinta/80">
        Quem tiver esta chave entra como funcionário da {ies.nome}. Passe só a colegas.
      </p>
      <div className="flex flex-col gap-2 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-tinta/10">
        <span className="text-sm font-semibold text-gray-700">Chave da IES</span>
        <p
          aria-label={visivel ? "Chave da IES" : "Chave da IES escondida"}
          className="font-mono text-xl break-all select-all"
        >
          {visivel ? ies.chaveIes : "•".repeat(12)}
        </p>
      </div>
      {aviso && <output className="rounded-xl bg-menta/40 px-4 py-3 font-semibold">{aviso}</output>}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          aria-pressed={visivel}
          onClick={() => setVisivel((atual) => !atual)}
          className={BOTAO}
        >
          {visivel ? (
            <EyeOff aria-hidden className="size-5" />
          ) : (
            <Eye aria-hidden className="size-5" />
          )}
          {visivel ? "Esconder" : "Mostrar"}
        </button>
        <button type="button" onClick={() => void copiar()} className={BOTAO}>
          <Copy aria-hidden className="size-5" />
          Copiar
        </button>
      </div>
      <button
        type="button"
        onClick={() => dialogo.current?.showModal()}
        className="flex min-h-12 w-fit items-center gap-2 rounded-full border-2 border-red-700 px-5 font-semibold text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta"
      >
        <RefreshCw aria-hidden className="size-5" />
        Gerar nova chave
      </button>
      <DialogoDeConfirmacao
        dialogo={dialogo}
        titulo="Gerar uma nova chave?"
        texto="A chave atual deixa de servir. Quem ainda não se cadastrou vai precisar da nova."
        erro={
          renovacao.isError
            ? renovacao.error instanceof ErroDeRede
              ? "Sem conexão. Conecte-se para gerar a chave."
              : "Não foi possível gerar agora. Tente de novo."
            : undefined
        }
        enviando={renovacao.isPending}
        rotuloDoConfirmar="Gerar nova"
        rotuloEnviando="Gerando…"
        perigo
        aoConfirmar={confirmar}
        aoFechar={() => renovacao.reset()}
      />
    </>
  );
}

function ChaveDaIes({ iesId, username }: { iesId: number; username: string }) {
  const consulta = useQuery({
    queryKey: chaveDaChaveDaIes(username),
    queryFn: ({ signal }) => buscarChaveDaIes(iesId, signal),
    gcTime: 0,
  });
  if (consulta.isPending) return <Carregando mensagem="Carregando a chave…" />;
  if (consulta.isError) {
    return (
      <ErroComTentarDeNovo
        mensagem={
          consulta.error instanceof ErroDeRede
            ? "Sem conexão. Conecte-se para ver a chave."
            : "Não foi possível carregar a chave."
        }
        aoTentar={() => void consulta.refetch()}
      />
    );
  }
  return <Chave ies={consulta.data} username={username} />;
}

export default function ChaveDaIesPage() {
  const { tipo, username } = useOutletContext<Sessao>();
  if (tipo !== "FUNCIONARIO") return <Navigate to={CAMINHO_DA_CONTA} replace />;
  return (
    <TelaDaConta titulo="Chave da IES">
      <ComPerfil tipo={tipo}>
        {(perfil) => <ChaveDaIes iesId={perfil.iesId} username={username} />}
      </ComPerfil>
    </TelaDaConta>
  );
}
