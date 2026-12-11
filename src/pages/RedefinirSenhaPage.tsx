import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import CascoDoAcesso from "@/components/acesso/CascoDoAcesso";
import CampoDeSenha from "@/components/formulario/CampoDeSenha";
import { ErroApi } from "@/lib/api/erros";
import { redefinirSenha } from "@/lib/api/senha";
import { apagarPista } from "@/lib/sessao/pista";
import {
  TAMANHO_MAXIMO_DA_SENHA_NOVA,
  erroDaConfirmacao,
  erroDaNovaSenha,
} from "@/lib/senha/validacao";
import { COR_DO_TEMA } from "@/lib/tema/cores";
import { useCorDoTema } from "@/lib/tema/useCorDoTema";
import { MENSAGEM_RECUPERACAO_INDISPONIVEL } from "./EsqueciASenhaPage";

const CAMINHO = "/redefinir-senha";

type Erros = { senha?: string; confirmacao?: string };

function linkRecusado(erro: unknown) {
  return erro instanceof ErroApi && erro.status === 400 && Object.keys(erro.campos).length === 0;
}

function mensagemDoErro(erro: unknown) {
  if (erro instanceof ErroApi && erro.status === 503) return MENSAGEM_RECUPERACAO_INDISPONIVEL;
  if (erro instanceof ErroApi && erro.campos.newPassword) return erro.campos.newPassword;
  return "Não foi possível salvar a senha agora. Tente de novo.";
}

export default function RedefinirSenhaPage() {
  useCorDoTema(COR_DO_TEMA);
  const [consulta] = useSearchParams();
  const [token] = useState(() => consulta.get("token") ?? "");
  const navegar = useNavigate();
  const clienteDeConsultas = useQueryClient();
  const [senha, setSenha] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [erros, setErros] = useState<Erros>({});
  const campoSenha = useRef<HTMLInputElement>(null);
  const campoConfirmacao = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (consulta.has("token")) void navegar(CAMINHO, { replace: true });
  }, [consulta, navegar]);

  const redefinicao = useMutation({
    mutationFn: (novaSenha: string) => redefinirSenha(token, novaSenha),
    onSuccess: () => {
      clienteDeConsultas.clear();
      apagarPista();
      void navegar("/entrar", { replace: true, state: { senhaRedefinida: true } });
    },
  });

  function aoEnviar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (redefinicao.isPending) return;
    const novosErros: Erros = {
      senha: erroDaNovaSenha(senha),
      confirmacao: erroDaConfirmacao(senha, confirmacao),
    };
    setErros(novosErros);
    if (novosErros.senha || novosErros.confirmacao) {
      (novosErros.senha ? campoSenha : campoConfirmacao).current?.focus();
      return;
    }
    redefinicao.mutate(senha);
  }

  const invalido = token === "" || linkRecusado(redefinicao.error);

  return (
    <CascoDoAcesso voltarPara="/entrar">
      <h1 className="text-center font-titulo text-3xl font-bold">Criar nova senha</h1>
      {invalido ? (
        <div className="mt-8 flex flex-col gap-6">
          <p role="alert" className="text-center font-semibold text-red-700">
            Este link é inválido ou expirou.
          </p>
          <Link
            to="/esqueci-a-senha"
            className="mx-auto flex min-h-12 w-full max-w-60 items-center justify-center rounded-full bg-menta font-titulo text-xl font-bold shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta"
          >
            Pedir um novo link
          </Link>
        </div>
      ) : (
        <form noValidate onSubmit={aoEnviar} className="mt-8 flex flex-col gap-6">
          <CampoDeSenha
            ref={campoSenha}
            rotulo="Nova senha"
            rotuloDoOlho="nova senha"
            erro={erros.senha}
            value={senha}
            onChange={(evento) => setSenha(evento.target.value)}
            autoComplete="new-password"
            maxLength={TAMANHO_MAXIMO_DA_SENHA_NOVA}
          />
          <CampoDeSenha
            ref={campoConfirmacao}
            rotulo="Confirme a senha"
            rotuloDoOlho="confirmação da senha"
            erro={erros.confirmacao}
            value={confirmacao}
            onChange={(evento) => setConfirmacao(evento.target.value)}
            autoComplete="new-password"
            maxLength={TAMANHO_MAXIMO_DA_SENHA_NOVA}
          />
          {redefinicao.isError && (
            <p role="alert" className="text-center font-semibold text-red-700">
              {mensagemDoErro(redefinicao.error)}
            </p>
          )}
          <button
            type="submit"
            disabled={redefinicao.isPending}
            className="mx-auto min-h-12 w-full max-w-60 rounded-full bg-menta font-titulo text-xl font-bold shadow-md transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta disabled:opacity-70"
          >
            {redefinicao.isPending ? "Salvando…" : "Salvar senha"}
          </button>
        </form>
      )}
    </CascoDoAcesso>
  );
}
