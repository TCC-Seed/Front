import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useId, useRef, useState, type SubmitEvent } from "react";
import { useNavigate } from "react-router";
import CampoDeTexto from "@/components/formulario/CampoDeTexto";
import MolduraDoCampo, { CLASSES_DO_CONTROLE } from "@/components/formulario/MolduraDoCampo";
import { ErroApi, ErroDeRede } from "@/lib/api/erros";
import { useFocoNoErro } from "@/lib/conta/useFocoNoErro";
import { CAMINHO_DO_FEED_DO_FUNCIONARIO, chaveDoFeed } from "@/lib/feed/caminhos";
import {
  validarPublicacao,
  type ErrosDaPublicacao,
  type RascunhoDaPublicacao,
} from "@/lib/feed/publicacoes";
import { SECOES } from "@/lib/registro/secoes";

type Props = {
  username: string;
  inicial: RascunhoDaPublicacao;
  rotuloDoEnviar: string;
  rotuloEnviando: string;
  avisoDeSucesso: string;
  salvar: (rascunho: RascunhoDaPublicacao) => Promise<unknown>;
};

function errosDaApi(erro: unknown): ErrosDaPublicacao {
  if (!(erro instanceof ErroApi)) return {};
  const { titulo, descricao, categorias } = erro.campos;
  return { titulo, descricao, secoes: categorias };
}

function mensagemGeral(erro: unknown) {
  if (erro instanceof ErroDeRede) return "Sem conexão. Conecte-se para publicar.";
  if (Object.values(errosDaApi(erro)).some(Boolean)) return undefined;
  return "Não foi possível salvar agora. Tente de novo.";
}

function limpar({ titulo, descricao, secoes }: RascunhoDaPublicacao): RascunhoDaPublicacao {
  const ordem = SECOES.map(({ rotulo }) => rotulo).filter((rotulo) => secoes.includes(rotulo));
  return { titulo: titulo.trim(), descricao: descricao.trim(), secoes: ordem };
}

export default function FormularioDaPublicacao({
  username,
  inicial,
  rotuloDoEnviar,
  rotuloEnviando,
  avisoDeSucesso,
  salvar,
}: Props) {
  const navegar = useNavigate();
  const clienteDeConsultas = useQueryClient();
  const idDasSecoes = useId();
  const [rascunho, setRascunho] = useState(inicial);
  const [erros, setErros] = useState<ErrosDaPublicacao>({});
  const enviando = useRef(false);
  const { recipiente, focarNoErro } = useFocoNoErro<HTMLFormElement>();

  const gravacao = useMutation({
    mutationFn: salvar,
    onSuccess: async () => {
      await clienteDeConsultas.invalidateQueries({ queryKey: chaveDoFeed(username) });
      await navegar(CAMINHO_DO_FEED_DO_FUNCIONARIO, {
        replace: true,
        state: { avisoDoFeed: avisoDeSucesso },
      });
    },
    onError: (erro) => {
      setErros(errosDaApi(erro));
      focarNoErro();
    },
    onSettled: () => {
      enviando.current = false;
    },
  });

  function alterar(mudanca: Partial<RascunhoDaPublicacao>) {
    setRascunho((atual) => ({ ...atual, ...mudanca }));
  }

  function alternarSecao(rotulo: string, marcada: boolean) {
    setRascunho((atual) => ({
      ...atual,
      secoes: marcada
        ? [...atual.secoes, rotulo]
        : atual.secoes.filter((secao) => secao !== rotulo),
    }));
  }

  function aoEnviar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (enviando.current) return;
    const errosDoRascunho = validarPublicacao(rascunho);
    setErros(errosDoRascunho);
    if (Object.keys(errosDoRascunho).length > 0) {
      focarNoErro();
      return;
    }
    enviando.current = true;
    gravacao.mutate(limpar(rascunho));
  }

  const geral = gravacao.isError ? mensagemGeral(gravacao.error) : undefined;

  return (
    <form ref={recipiente} noValidate onSubmit={aoEnviar} className="flex flex-col gap-6">
      <CampoDeTexto
        rotulo="Título"
        name="titulo"
        value={rascunho.titulo}
        erro={erros.titulo}
        onChange={(evento) => alterar({ titulo: evento.target.value })}
      />
      <MolduraDoCampo rotulo="Descrição" erro={erros.descricao}>
        {(propsDoControle) => (
          <textarea
            {...propsDoControle}
            name="descricao"
            rows={6}
            value={rascunho.descricao}
            onChange={(evento) => alterar({ descricao: evento.target.value })}
            className={`${CLASSES_DO_CONTROLE} resize-y py-2`}
          />
        )}
      </MolduraDoCampo>
      <fieldset
        aria-invalid={erros.secoes ? true : undefined}
        aria-describedby={erros.secoes ? `${idDasSecoes}-erro` : undefined}
        tabIndex={erros.secoes ? -1 : undefined}
        className="flex flex-col gap-1"
      >
        <legend className="text-sm font-semibold text-gray-700">Seções</legend>
        {SECOES.map(({ campo, rotulo }) => (
          <label key={campo} className="flex min-h-11 items-center gap-3">
            <input
              type="checkbox"
              name="secoes"
              value={rotulo}
              checked={rascunho.secoes.includes(rotulo)}
              onChange={(evento) => alternarSecao(rotulo, evento.target.checked)}
              className="size-5 accent-menta-escuro"
            />
            {rotulo}
          </label>
        ))}
        {erros.secoes && (
          <p id={`${idDasSecoes}-erro`} className="mt-1 text-sm text-red-700">
            {erros.secoes}
          </p>
        )}
      </fieldset>
      {geral && (
        <p role="alert" className="font-semibold text-red-700">
          {geral}
        </p>
      )}
      <button
        type="submit"
        disabled={gravacao.isPending}
        className="min-h-12 rounded-full bg-menta px-6 font-bold text-tinta shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-menta-escuro disabled:opacity-70"
      >
        {gravacao.isPending ? rotuloEnviando : rotuloDoEnviar}
      </button>
    </form>
  );
}
