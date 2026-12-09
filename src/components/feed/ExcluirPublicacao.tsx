import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { useRef } from "react";
import DialogoDeConfirmacao from "@/components/estado/DialogoDeConfirmacao";
import { ErroDeRede } from "@/lib/api/erros";
import { excluirPublicacao, type Publicacao } from "@/lib/api/publicacoes";
import { chaveDoFeed } from "@/lib/feed/caminhos";

type Props = { publicacao: Publicacao; username: string; aoExcluir: () => void };

function mensagemDaExclusao(erro: unknown) {
  if (erro instanceof ErroDeRede) return "Sem conexão. Conecte-se para excluir.";
  return "Não foi possível excluir agora. Tente de novo.";
}

export default function ExcluirPublicacao({ publicacao, username, aoExcluir }: Props) {
  const clienteDeConsultas = useQueryClient();
  const dialogo = useRef<HTMLDialogElement>(null);
  const excluindo = useRef(false);

  const exclusao = useMutation({
    mutationFn: () => excluirPublicacao(publicacao.id),
    onSuccess: async () => {
      dialogo.current?.close();
      aoExcluir();
      await clienteDeConsultas.invalidateQueries({ queryKey: chaveDoFeed(username) });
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
        aria-label={`Excluir ${publicacao.titulo}`}
        onClick={() => dialogo.current?.showModal()}
        className="flex min-h-11 items-center gap-2 rounded-full border-2 border-red-700 px-4 font-semibold text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta"
      >
        <Trash2 aria-hidden className="size-5" />
        Excluir
      </button>
      <DialogoDeConfirmacao
        dialogo={dialogo}
        titulo="Excluir a publicação?"
        texto="Os estudantes deixam de vê-la. Não dá para desfazer."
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
