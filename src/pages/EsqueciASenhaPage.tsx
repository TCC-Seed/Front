import { useMutation } from "@tanstack/react-query";
import { useRef, useState, type SubmitEvent } from "react";
import { Link } from "react-router";
import CascoDoAcesso from "@/components/acesso/CascoDoAcesso";
import CampoDeTexto from "@/components/formulario/CampoDeTexto";
import { ErroApi } from "@/lib/api/erros";
import { pedirLinkDeRecuperacao } from "@/lib/api/senha";
import { erroDoEmail } from "@/lib/senha/validacao";
import { COR_DO_TEMA } from "@/lib/tema/cores";
import { useCorDoTema } from "@/lib/tema/useCorDoTema";

export const MENSAGEM_LINK_ENVIADO =
  "Se este e-mail estiver cadastrado, enviaremos um link de recuperação.";
export const MENSAGEM_RECUPERACAO_INDISPONIVEL =
  "A recuperação de senha está indisponível agora. Tente mais tarde.";

function mensagemDoErro(erro: unknown) {
  if (erro instanceof ErroApi && erro.status === 503) return MENSAGEM_RECUPERACAO_INDISPONIVEL;
  return "Não foi possível enviar agora. Tente de novo.";
}

export default function EsqueciASenhaPage() {
  useCorDoTema(COR_DO_TEMA);
  const [email, setEmail] = useState("");
  const [erro, setErro] = useState<string>();
  const campo = useRef<HTMLInputElement>(null);
  const pedido = useMutation({ mutationFn: pedirLinkDeRecuperacao });

  function aoEnviar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (pedido.isPending) return;
    const erroDoCampo = erroDoEmail(email);
    setErro(erroDoCampo);
    if (erroDoCampo) {
      campo.current?.focus();
      return;
    }
    pedido.mutate(email);
  }

  return (
    <CascoDoAcesso voltarPara="/entrar">
      <h1 className="text-center font-titulo text-3xl font-bold">Esqueci a senha</h1>
      {pedido.isSuccess ? (
        <div className="mt-8 flex flex-col gap-4">
          <output className="block rounded-xl bg-menta/25 px-4 py-3 text-center">
            {MENSAGEM_LINK_ENVIADO}
          </output>
          <p className="text-center text-gray-700">
            Olhe também a caixa de spam. O link vale por 30 minutos.
          </p>
          <Link
            to="/entrar"
            className="mx-auto inline-flex min-h-11 items-center px-1 font-semibold text-menta-escuro underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-menta-escuro"
          >
            Voltar para entrar
          </Link>
        </div>
      ) : (
        <>
          <p className="mt-2 text-center font-titulo text-xl">
            Informe o e-mail da sua conta e enviaremos um link para criar uma senha nova.
          </p>
          <form noValidate onSubmit={aoEnviar} className="mt-8 flex flex-col gap-6">
            <CampoDeTexto
              ref={campo}
              rotulo="E-mail"
              erro={erro}
              value={email}
              onChange={(evento) => {
                setEmail(evento.target.value);
                if (erro) setErro(undefined);
              }}
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={254}
            />
            {pedido.isError && (
              <p role="alert" className="text-center font-semibold text-red-700">
                {mensagemDoErro(pedido.error)}
              </p>
            )}
            <button
              type="submit"
              disabled={pedido.isPending}
              className="mx-auto min-h-12 w-full max-w-60 rounded-full bg-menta font-titulo text-xl font-bold shadow-md transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta disabled:opacity-70"
            >
              {pedido.isPending ? "Enviando…" : "Enviar link"}
            </button>
          </form>
        </>
      )}
    </CascoDoAcesso>
  );
}
