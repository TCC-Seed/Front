import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { useId, useRef, type SyntheticEvent } from "react";
import { useNavigate, useOutletContext } from "react-router";
import EmConstrucao from "@/components/estado/EmConstrucao";
import { ErroDeRede } from "@/lib/api/erros";
import { sair } from "@/lib/api/sessao";
import type { Sessao } from "@/lib/api/tipos";
import { TELA_DA_CONTA } from "@/lib/navegacao/telas";
import { apagarPendentes } from "@/lib/registro/pendentes";
import { usePendentes } from "@/lib/registro/usePendentes";
import { apagarPista } from "@/lib/sessao/pista";

const TEXTO_DA_SAIDA = "Para voltar ao Seed, você vai entrar de novo.";
const TEXTO_DA_SAIDA_COM_PENDENTE =
  "Você tem um registro aguardando envio. Se sair agora, ele será apagado deste aparelho.";

function mensagemDoErro(erro: unknown) {
  if (erro instanceof ErroDeRede) return "Conecte-se à internet para sair com segurança.";
  return "Não foi possível sair agora. Tente de novo.";
}

export default function ContaPage() {
  const navegar = useNavigate();
  const clienteDeConsultas = useQueryClient();
  const dialogo = useRef<HTMLDialogElement>(null);
  const saindo = useRef(false);
  const idDoTitulo = useId();
  const { username } = useOutletContext<Sessao>();
  const temPendente = usePendentes(username).length > 0;

  const saida = useMutation({
    mutationFn: sair,
    onSuccess: async () => {
      await navegar("/");
      clienteDeConsultas.clear();
      apagarPista();
      apagarPendentes(username);
    },
    onSettled: () => {
      saindo.current = false;
    },
  });

  function confirmar() {
    if (saindo.current) return;
    saindo.current = true;
    saida.mutate();
  }

  function aoPedirParaFechar(evento: SyntheticEvent<HTMLDialogElement>) {
    if (saida.isPending) evento.preventDefault();
  }

  return (
    <>
      <EmConstrucao titulo={TELA_DA_CONTA.titulo} historia={TELA_DA_CONTA.historia} />

      <button
        type="button"
        onClick={() => dialogo.current?.showModal()}
        className="mx-auto flex min-h-12 w-full max-w-60 items-center justify-center gap-2 rounded-full border-2 border-tinta font-titulo text-lg font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta"
      >
        <LogOut aria-hidden className="size-5" />
        Sair
      </button>

      <dialog
        ref={dialogo}
        aria-labelledby={idDoTitulo}
        onCancel={aoPedirParaFechar}
        onClose={() => saida.reset()}
        className="m-auto w-[min(22rem,calc(100%-2rem))] rounded-2xl bg-white p-6 text-tinta shadow-xl backdrop:bg-tinta/50"
      >
        <h2 id={idDoTitulo} className="text-center font-titulo text-2xl font-bold">
          Sair da conta?
        </h2>
        <p className="mt-2 text-center">
          {temPendente ? TEXTO_DA_SAIDA_COM_PENDENTE : TEXTO_DA_SAIDA}
        </p>

        {saida.isError && (
          <p role="alert" className="mt-4 text-center font-semibold text-red-700">
            {mensagemDoErro(saida.error)}
          </p>
        )}

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={() => dialogo.current?.close()}
            disabled={saida.isPending}
            className="min-h-12 flex-1 rounded-full border-2 border-tinta font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta disabled:opacity-60"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={confirmar}
            disabled={saida.isPending}
            className="min-h-12 flex-1 rounded-full bg-menta font-bold shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta disabled:opacity-70"
          >
            {saida.isPending ? "Saindo…" : "Sair"}
          </button>
        </div>
      </dialog>
    </>
  );
}
