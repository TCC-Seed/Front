import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRef, useState, type SubmitEvent } from "react";
import { useNavigate } from "react-router";
import CampoDeSenha from "@/components/formulario/CampoDeSenha";
import CampoDeTexto from "@/components/formulario/CampoDeTexto";
import { excluirConta } from "@/lib/api/conta";
import { ErroApi, ErroDeRede } from "@/lib/api/erros";
import type { TipoUsuario } from "@/lib/api/tipos";
import { nomeDaIesConfere } from "@/lib/conta/exclusao";
import { useFocoNoErro } from "@/lib/conta/useFocoNoErro";
import { apagarPendentes } from "@/lib/registro/pendentes";
import { apagarPista } from "@/lib/sessao/pista";
import { TAMANHO_MAXIMO_DA_SENHA_NOVA } from "@/lib/senha/validacao";

type PropsDoFormulario = {
  tipo: TipoUsuario;
  username: string;
  nomeParaConfirmar?: string;
};

function erroDaSenha(erro: unknown) {
  return erro instanceof ErroApi && erro.status === 403 ? "Senha atual incorreta." : undefined;
}

function mensagemGeral(erro: unknown) {
  if (erro instanceof ErroDeRede) return "Sem conexão. Conecte-se para excluir a conta.";
  if (erroDaSenha(erro)) return undefined;
  return "Não foi possível excluir agora. Tente de novo.";
}

export default function FormularioDaExclusao({
  tipo,
  username,
  nomeParaConfirmar,
}: PropsDoFormulario) {
  const navegar = useNavigate();
  const clienteDeConsultas = useQueryClient();
  const [senhaAtual, setSenhaAtual] = useState("");
  const [nomeDigitado, setNomeDigitado] = useState("");
  const [erroNoCampo, setErroNoCampo] = useState<string>();
  const enviando = useRef(false);
  const { recipiente, focarNoErro } = useFocoNoErro<HTMLFormElement>();

  const exclusao = useMutation({
    mutationFn: () => excluirConta(tipo, senhaAtual),
    onSuccess: async () => {
      await navegar("/", { replace: true, state: { contaExcluida: true } });
      clienteDeConsultas.clear();
      apagarPista();
      apagarPendentes(username);
    },
    onError: (erro) => {
      setErroNoCampo(erroDaSenha(erro));
      focarNoErro();
    },
    onSettled: () => {
      enviando.current = false;
    },
  });

  const confirmado =
    nomeParaConfirmar === undefined ||
    (senhaAtual !== "" && nomeDaIesConfere(nomeDigitado, nomeParaConfirmar));

  function aoEnviar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (enviando.current || !confirmado) return;
    if (senhaAtual === "") {
      setErroNoCampo("Informe a senha atual.");
      focarNoErro();
      return;
    }
    enviando.current = true;
    exclusao.mutate();
  }

  const geral = exclusao.isError ? mensagemGeral(exclusao.error) : undefined;

  return (
    <form ref={recipiente} noValidate onSubmit={aoEnviar} className="flex flex-col gap-6">
      {geral && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 font-semibold text-red-700">
          {geral}
        </p>
      )}
      {nomeParaConfirmar !== undefined && (
        <CampoDeTexto
          rotulo="Digite o nome da instituição para confirmar"
          name="confirmacao"
          autoComplete="off"
          value={nomeDigitado}
          onChange={(evento) => setNomeDigitado(evento.target.value)}
        />
      )}
      <CampoDeSenha
        rotulo="Senha atual"
        rotuloDoOlho="senha atual"
        autoComplete="current-password"
        maxLength={TAMANHO_MAXIMO_DA_SENHA_NOVA}
        value={senhaAtual}
        erro={erroNoCampo}
        onChange={(evento) => {
          setSenhaAtual(evento.target.value);
          setErroNoCampo(undefined);
        }}
      />
      <button
        type="submit"
        disabled={exclusao.isPending || !confirmado}
        className="mx-auto min-h-12 w-full max-w-60 rounded-full bg-red-700 font-titulo text-xl font-bold text-white shadow-md transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta disabled:opacity-50"
      >
        {exclusao.isPending ? "Excluindo…" : "Excluir minha conta"}
      </button>
    </form>
  );
}
