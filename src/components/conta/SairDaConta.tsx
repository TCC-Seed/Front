import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { useRef } from "react";
import { useNavigate } from "react-router";
import OpcaoDaConta from "@/components/conta/OpcaoDaConta";
import DialogoDeConfirmacao from "@/components/estado/DialogoDeConfirmacao";
import { ErroDeRede } from "@/lib/api/erros";
import { sair } from "@/lib/api/sessao";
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

export default function SairDaConta({ username }: { username: string }) {
  const navegar = useNavigate();
  const clienteDeConsultas = useQueryClient();
  const dialogo = useRef<HTMLDialogElement>(null);
  const saindo = useRef(false);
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

  return (
    <OpcaoDaConta aoTocar={() => dialogo.current?.showModal()} icone={LogOut} rotulo="Sair">
      <DialogoDeConfirmacao
        dialogo={dialogo}
        titulo="Sair da conta?"
        texto={temPendente ? TEXTO_DA_SAIDA_COM_PENDENTE : TEXTO_DA_SAIDA}
        erro={saida.isError ? mensagemDoErro(saida.error) : undefined}
        enviando={saida.isPending}
        rotuloDoConfirmar="Sair"
        rotuloEnviando="Saindo…"
        aoConfirmar={confirmar}
        aoFechar={() => saida.reset()}
      />
    </OpcaoDaConta>
  );
}
