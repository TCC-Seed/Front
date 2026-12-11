import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRef, useState, type SubmitEvent } from "react";
import { useNavigate, useOutletContext } from "react-router";
import TelaDaConta from "@/components/conta/TelaDaConta";
import CampoDeSenha from "@/components/formulario/CampoDeSenha";
import { trocarSenha } from "@/lib/api/conta";
import { ErroApi, ErroDeRede } from "@/lib/api/erros";
import type { Sessao } from "@/lib/api/tipos";
import { useFocoNoErro } from "@/lib/conta/useFocoNoErro";
import { validarTrocaDeSenha, type DadosDaTrocaDeSenha, type Erros } from "@/lib/conta/validacao";
import { apagarPista } from "@/lib/sessao/pista";
import { CHAVE_DA_SESSAO } from "@/lib/sessao/useSessao";
import { TAMANHO_MAXIMO_DA_SENHA_NOVA } from "@/lib/senha/validacao";

type CampoDaTroca = keyof DadosDaTrocaDeSenha;

const VAZIOS: DadosDaTrocaDeSenha = { senhaAtual: "", novaSenha: "", confirmacao: "" };

function errosDaResposta(erro: unknown): Erros<DadosDaTrocaDeSenha> {
  if (!(erro instanceof ErroApi)) return {};
  if (erro.status === 403) return { senhaAtual: "Senha atual incorreta." };
  return erro.campos.novaSenha ? { novaSenha: erro.campos.novaSenha } : {};
}

function mensagemGeral(erro: unknown): string | undefined {
  if (erro instanceof ErroDeRede) return "Sem conexão. Conecte-se para trocar a senha.";
  if (Object.keys(errosDaResposta(erro)).length > 0) return undefined;
  return "Não foi possível trocar a senha agora. Tente de novo.";
}

export default function TrocarSenhaPage() {
  const { tipo } = useOutletContext<Sessao>();
  const navegar = useNavigate();
  const clienteDeConsultas = useQueryClient();
  const [dados, setDados] = useState(VAZIOS);
  const [erros, setErros] = useState<Erros<DadosDaTrocaDeSenha>>({});
  const enviando = useRef(false);
  const { recipiente, focarNoErro } = useFocoNoErro<HTMLFormElement>();

  const troca = useMutation({
    mutationFn: () =>
      trocarSenha(tipo, { senhaAtual: dados.senhaAtual, novaSenha: dados.novaSenha }),
    onSuccess: () => {
      clienteDeConsultas.clear();
      clienteDeConsultas.setQueryData(CHAVE_DA_SESSAO, null);
      apagarPista();
      void navegar("/entrar", { replace: true, state: { senhaAlterada: true } });
    },
    onError: (erro) => {
      setErros(errosDaResposta(erro));
      focarNoErro();
    },
    onSettled: () => {
      enviando.current = false;
    },
  });

  function propsDoCampo(campo: CampoDaTroca) {
    return {
      value: dados[campo],
      erro: erros[campo],
      maxLength: TAMANHO_MAXIMO_DA_SENHA_NOVA,
      onChange: (evento: { target: { value: string } }) => {
        setDados((atuais) => ({ ...atuais, [campo]: evento.target.value }));
        if (erros[campo]) setErros((atuais) => ({ ...atuais, [campo]: undefined }));
      },
    };
  }

  function aoEnviar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (enviando.current) return;
    const novosErros = validarTrocaDeSenha(dados);
    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) {
      focarNoErro();
      return;
    }
    enviando.current = true;
    troca.mutate();
  }

  const geral = troca.isError ? mensagemGeral(troca.error) : undefined;

  return (
    <TelaDaConta titulo="Trocar a senha">
      <p>Depois de trocar, você vai entrar de novo em todos os aparelhos.</p>
      <form ref={recipiente} noValidate onSubmit={aoEnviar} className="flex flex-col gap-6">
        {geral && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 font-semibold text-red-700">
            {geral}
          </p>
        )}
        <CampoDeSenha
          {...propsDoCampo("senhaAtual")}
          rotulo="Senha atual"
          rotuloDoOlho="senha atual"
          autoComplete="current-password"
        />
        <CampoDeSenha
          {...propsDoCampo("novaSenha")}
          rotulo="Nova senha"
          rotuloDoOlho="nova senha"
          autoComplete="new-password"
        />
        <CampoDeSenha
          {...propsDoCampo("confirmacao")}
          rotulo="Confirme a nova senha"
          rotuloDoOlho="confirmação da nova senha"
          autoComplete="new-password"
        />
        <button
          type="submit"
          disabled={troca.isPending}
          className="mx-auto min-h-12 w-full max-w-60 rounded-full bg-menta font-titulo text-xl font-bold shadow-md transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta disabled:opacity-70"
        >
          {troca.isPending ? "Trocando…" : "Trocar a senha"}
        </button>
      </form>
    </TelaDaConta>
  );
}
