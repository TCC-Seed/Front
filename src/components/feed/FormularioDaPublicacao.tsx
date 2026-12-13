import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { useNavigate } from "react-router";
import CaixasDasSecoes from "@/components/formulario/CaixasDasSecoes";
import CampoDeTexto from "@/components/formulario/CampoDeTexto";
import MolduraDoCampo, { CLASSES_DA_CAIXA_DE_TEXTO } from "@/components/formulario/MolduraDoCampo";
import { ErroApi, ErroDeRede } from "@/lib/api/erros";
import {
  enviarImagemDaPublicacao,
  removerImagemDaPublicacao,
  type Publicacao,
} from "@/lib/api/publicacoes";
import { useFocoNoErro } from "@/lib/conta/useFocoNoErro";
import { CAMINHO_DO_FEED_DO_FUNCIONARIO, chaveDoFeed } from "@/lib/feed/caminhos";
import { ErroDaFoto, reduzirFoto } from "@/lib/feed/foto";
import {
  validarPublicacao,
  type ErrosDaPublicacao,
  type RascunhoDaPublicacao,
} from "@/lib/feed/publicacoes";
import { SECOES } from "@/lib/registro/secoes";
import { tirarErros } from "@/lib/formulario/erros";
import CampoDaFoto from "./CampoDaFoto";

type Props = {
  username: string;
  inicial: RascunhoDaPublicacao;
  rotuloDoEnviar: string;
  rotuloEnviando: string;
  avisoDeSucesso: string;
  imagemAtual?: string | null;
  salvar: (rascunho: RascunhoDaPublicacao) => Promise<Publicacao>;
};

type Foto =
  | { tipo: "manter" }
  | { tipo: "nova"; imagem: Blob; previa: string }
  | { tipo: "remover" };

export const AVISO_SEM_FOTO =
  "Publicação salva, mas não deu para salvar a foto. Abra Editar e tente de novo.";

async function gravarFoto(id: number, foto: Foto) {
  if (foto.tipo === "nova") await enviarImagemDaPublicacao(id, foto.imagem);
  if (foto.tipo === "remover") await removerImagemDaPublicacao(id);
}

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
  imagemAtual = null,
  salvar,
}: Props) {
  const navegar = useNavigate();
  const clienteDeConsultas = useQueryClient();
  const [rascunho, setRascunho] = useState(inicial);
  const [erros, setErros] = useState<ErrosDaPublicacao>({});
  const enviando = useRef(false);
  const [foto, setFoto] = useState<Foto>({ tipo: "manter" });
  const [preparandoFoto, setPreparandoFoto] = useState(false);
  const [erroDaFoto, setErroDaFoto] = useState<string>();

  useEffect(() => {
    if (foto.tipo !== "nova") return;
    return () => URL.revokeObjectURL(foto.previa);
  }, [foto]);
  const { recipiente, focarNoErro } = useFocoNoErro<HTMLFormElement>();

  const gravacao = useMutation({
    mutationFn: async (dados: RascunhoDaPublicacao) => {
      const publicacao = await salvar(dados);
      try {
        await gravarFoto(publicacao.id, foto);
        return avisoDeSucesso;
      } catch {
        return AVISO_SEM_FOTO;
      }
    },
    onSuccess: async (aviso) => {
      await clienteDeConsultas.invalidateQueries({ queryKey: chaveDoFeed(username) });
      await navegar(CAMINHO_DO_FEED_DO_FUNCIONARIO, {
        replace: true,
        state: { avisoDoFeed: aviso },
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
    setErros((atuais) => tirarErros(atuais, Object.keys(mudanca)));
  }

  function alternarSecao(rotulo: string, marcada: boolean) {
    setErros((atuais) => tirarErros(atuais, ["secoes"]));
    setRascunho((atual) => ({
      ...atual,
      secoes: marcada
        ? [...atual.secoes, rotulo]
        : atual.secoes.filter((secao) => secao !== rotulo),
    }));
  }

  async function escolherFoto(arquivo: File) {
    setErroDaFoto(undefined);
    setPreparandoFoto(true);
    try {
      const imagem = await reduzirFoto(arquivo);
      setFoto({ tipo: "nova", imagem, previa: URL.createObjectURL(imagem) });
    } catch (erro) {
      setErroDaFoto(
        erro instanceof ErroDaFoto
          ? erro.message
          : "Não foi possível usar essa foto. Escolha outra.",
      );
    } finally {
      setPreparandoFoto(false);
    }
  }

  function removerFoto() {
    setErroDaFoto(undefined);
    setFoto(imagemAtual ? { tipo: "remover" } : { tipo: "manter" });
  }

  const previa = foto.tipo === "nova" ? foto.previa : foto.tipo === "remover" ? null : imagemAtual;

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
            className={CLASSES_DA_CAIXA_DE_TEXTO}
          />
        )}
      </MolduraDoCampo>
      <CaixasDasSecoes
        selecionadas={rascunho.secoes}
        erro={erros.secoes}
        aoAlternar={alternarSecao}
      />
      <CampoDaFoto
        previa={previa}
        erro={erroDaFoto}
        preparando={preparandoFoto}
        aoEscolher={(arquivo) => void escolherFoto(arquivo)}
        aoRemover={removerFoto}
      />
      {geral && (
        <p role="alert" className="font-semibold text-red-700">
          {geral}
        </p>
      )}
      <button
        type="submit"
        disabled={gravacao.isPending || preparandoFoto}
        className="min-h-12 rounded-full bg-menta px-6 font-bold text-tinta shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-menta-escuro disabled:opacity-70"
      >
        {gravacao.isPending ? rotuloEnviando : rotuloDoEnviar}
      </button>
    </form>
  );
}
