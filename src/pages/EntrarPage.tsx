import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft } from "lucide-react";
import { useId, useRef, useState, type ComponentProps, type SubmitEvent } from "react";
import { Link, Navigate, useSearchParams } from "react-router";
import Abertura from "@/components/estado/Abertura";
import { ErroApi, ErroDeRede } from "@/lib/api/erros";
import { entrar } from "@/lib/api/sessao";
import type { Sessao } from "@/lib/api/tipos";
import { CHAVE_ENTRAR } from "@/lib/sessao/clienteDeConsultas";
import { destinoSeguro, telaInicial } from "@/lib/sessao/destino";
import { gravarPista } from "@/lib/sessao/pista";
import { CHAVE_DA_SESSAO, useSessao } from "@/lib/sessao/useSessao";
import { COR_DO_TEMA } from "@/lib/tema/cores";
import { useCorDoTema } from "@/lib/tema/useCorDoTema";

const TAMANHO_MAXIMO_DO_USUARIO = 50;

type Campo = "usuario" | "senha";
type ErrosDosCampos = Partial<Record<Campo, string>>;

const MENSAGEM_DE_CAMPO_VAZIO: Record<Campo, string> = {
  usuario: "Informe o usuário.",
  senha: "Informe a senha.",
};

function credenciaisRecusadas(erro: unknown) {
  return erro instanceof ErroApi && (erro.status === 400 || erro.status === 401);
}

function mensagemDoErro(erro: unknown) {
  if (credenciaisRecusadas(erro)) return "Usuário ou senha incorretos.";
  if (erro instanceof ErroDeRede) return "Sem conexão com a internet. Tente de novo.";
  if (erro instanceof ErroApi && erro.status >= 500) {
    return "O Seed está fora do ar agora. Tente em alguns minutos.";
  }
  return "Não foi possível entrar agora. Tente de novo.";
}

export default function EntrarPage() {
  const [consulta] = useSearchParams();
  const { data: sessao, isFetching } = useSessao();
  useCorDoTema(COR_DO_TEMA);

  if (sessao) {
    return (
      <Navigate to={destinoSeguro(consulta.get("voltar")) ?? telaInicial(sessao.tipo)} replace />
    );
  }
  if (sessao === undefined && isFetching) return <Abertura />;
  return <FormularioDeLogin sessaoExpirou={consulta.get("motivo") === "expirada"} />;
}

function FormularioDeLogin({ sessaoExpirou }: { sessaoExpirou: boolean }) {
  const clienteDeConsultas = useQueryClient();
  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [erros, setErros] = useState<ErrosDosCampos>({});
  const enviando = useRef(false);
  const campoUsuario = useRef<HTMLInputElement>(null);
  const campoSenha = useRef<HTMLInputElement>(null);

  const login = useMutation({
    mutationKey: CHAVE_ENTRAR,
    mutationFn: entrar,
    onSuccess: ({ tipo, username }) => {
      const novaSessao: Sessao = { tipo, username };
      gravarPista(novaSessao);
      clienteDeConsultas.setQueryData(CHAVE_DA_SESSAO, novaSessao);
    },
    onError: (erro) => {
      if (credenciaisRecusadas(erro)) setSenha("");
    },
    onSettled: () => {
      enviando.current = false;
    },
  });

  function aoEnviar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (enviando.current) return;

    const novosErros: ErrosDosCampos = {};
    if (!usuario.trim()) novosErros.usuario = MENSAGEM_DE_CAMPO_VAZIO.usuario;
    if (!senha.trim()) novosErros.senha = MENSAGEM_DE_CAMPO_VAZIO.senha;
    setErros(novosErros);
    if (novosErros.usuario || novosErros.senha) {
      (novosErros.usuario ? campoUsuario : campoSenha).current?.focus();
      return;
    }

    enviando.current = true;
    login.mutate({ username: usuario.trim(), senha });
  }

  function aoDigitar(campo: Campo, valor: string) {
    (campo === "usuario" ? setUsuario : setSenha)(valor);
    if (erros[campo] && valor.trim()) setErros((atuais) => ({ ...atuais, [campo]: undefined }));
  }

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-white font-texto text-tinta">
      <div
        aria-hidden
        className="absolute -top-[30vh] -left-[25vw] h-[58vh] w-[115vw] max-w-[44rem] rounded-full bg-menta shadow-md"
      />

      <div className="relative mx-auto flex w-full max-w-sm flex-1 flex-col px-6 pt-[env(safe-area-inset-top)]">
        <Link
          to="/"
          className="-ml-2 mt-3 flex min-h-11 w-fit items-center gap-1 rounded-full pr-3 pl-1 font-semibold focus-visible:outline-2 focus-visible:outline-tinta"
        >
          <ChevronLeft aria-hidden className="size-5" />
          Voltar
        </Link>
        <p className="mt-2 text-center font-marca text-3xl">Seed</p>

        <main className="mt-[16vh] flex flex-1 flex-col">
          <h1 className="text-center font-titulo text-3xl font-bold">Olá</h1>
          <p className="mt-2 text-center font-titulo text-xl">Faça o login na sua conta</p>

          {sessaoExpirou && (
            <output className="mt-6 block rounded-xl bg-menta/25 px-4 py-3 text-center">
              Sua sessão expirou. Entre de novo.
            </output>
          )}

          <form noValidate onSubmit={aoEnviar} className="mt-8 flex flex-col gap-6">
            <CampoDeTexto
              ref={campoUsuario}
              rotulo="Usuário"
              erro={erros.usuario}
              value={usuario}
              onChange={(evento) => aoDigitar("usuario", evento.target.value)}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={TAMANHO_MAXIMO_DO_USUARIO}
            />
            <CampoDeTexto
              ref={campoSenha}
              rotulo="Senha"
              erro={erros.senha}
              value={senha}
              onChange={(evento) => aoDigitar("senha", evento.target.value)}
              type="password"
              autoComplete="current-password"
            />

            {login.isError && (
              <p role="alert" className="text-center font-semibold text-red-700">
                {mensagemDoErro(login.error)}
              </p>
            )}

            <button
              type="submit"
              disabled={login.isPending}
              className="mx-auto min-h-12 w-full max-w-60 rounded-full bg-menta font-titulo text-xl font-bold shadow-md transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta disabled:opacity-70"
            >
              {login.isPending ? "Entrando…" : "Entrar"}
            </button>
          </form>

          <p className="mt-4 flex items-center justify-center gap-1">
            Ainda não tem conta?
            <Link
              to="/cadastro"
              className="inline-flex min-h-11 items-center px-1 font-semibold text-menta-escuro underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-menta-escuro"
            >
              Criar conta
            </Link>
          </p>
        </main>
      </div>

      <div aria-hidden className="relative mt-8 h-[16vh] min-h-20 shrink-0">
        <div className="absolute top-0 -right-[15vw] h-[36vh] w-[105vw] max-w-[44rem] rounded-full bg-menta" />
      </div>
    </div>
  );
}

type PropsDoCampo = ComponentProps<"input"> & {
  rotulo: string;
  erro?: string;
};

function CampoDeTexto({ rotulo, erro, ...propsDoInput }: PropsDoCampo) {
  const id = useId();
  const idDoErro = `${id}-erro`;
  return (
    <div className="flex flex-col">
      <label htmlFor={id} className="text-sm font-semibold text-gray-700">
        {rotulo}
      </label>
      <input
        id={id}
        aria-invalid={erro ? true : undefined}
        aria-describedby={erro ? idDoErro : undefined}
        className="min-h-11 border-b-2 border-tinta bg-transparent px-1 text-lg outline-none focus-visible:border-menta-escuro aria-invalid:border-red-700"
        {...propsDoInput}
      />
      {erro && (
        <p id={idDoErro} className="mt-1 text-sm text-red-700">
          {erro}
        </p>
      )}
    </div>
  );
}
