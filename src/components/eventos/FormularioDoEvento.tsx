import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRef, useState, type SubmitEvent } from "react";
import { useNavigate } from "react-router";
import CaixasDasSecoes from "@/components/formulario/CaixasDasSecoes";
import CampoDeTexto from "@/components/formulario/CampoDeTexto";
import MolduraDoCampo, { CLASSES_DA_CAIXA_DE_TEXTO } from "@/components/formulario/MolduraDoCampo";
import { ErroApi, ErroDeRede } from "@/lib/api/erros";
import type { Evento, PedidoDeEvento } from "@/lib/api/eventos";
import { useFocoNoErro } from "@/lib/conta/useFocoNoErro";
import { mesDe } from "@/lib/eventos/calendario";
import { caminhoDoCalendario, chaveDosEventos } from "@/lib/eventos/caminhos";
import { pedidoDoRascunho } from "@/lib/eventos/rascunho";
import { validarEvento, type ErrosDoEvento, type RascunhoDoEvento } from "@/lib/eventos/validacao";
import { tirarErros } from "@/lib/formulario/erros";
import { X } from "lucide-react";

type Props = {
  username: string;
  inicial: RascunhoDoEvento;
  rotuloDoEnviar: string;
  rotuloEnviando: string;
  avisoDeSucesso: string;
  salvar: (pedido: PedidoDeEvento) => Promise<Evento>;
};

function errosDaApi(erro: unknown): ErrosDoEvento {
  if (!(erro instanceof ErroApi)) return {};
  const { titulo, dataInicio, dataFim, horaInicio, link, descricao, categorias } = erro.campos;
  const erros: ErrosDoEvento = {
    titulo,
    dataInicio,
    dataFim,
    horaInicio,
    link,
    descricao,
    secoes: categorias,
  };
  return Object.fromEntries(Object.entries(erros).filter(([, valor]) => valor !== undefined));
}

function BotaoDeLimpar({ rotulo, aoLimpar }: { rotulo: string; aoLimpar: () => void }) {
  return (
    <button
      type="button"
      aria-label={rotulo}
      onClick={aoLimpar}
      className="flex min-h-11 w-fit items-center gap-1 self-end rounded-full px-3 text-sm font-semibold text-menta-escuro underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta"
    >
      <X aria-hidden className="size-4" />
      Limpar
    </button>
  );
}

function mensagemGeral(erro: unknown) {
  if (erro instanceof ErroDeRede) return "Sem conexão. Conecte-se para salvar o evento.";
  if (Object.keys(errosDaApi(erro)).length > 0) return undefined;
  return "Não foi possível salvar agora. Tente de novo.";
}

export default function FormularioDoEvento({
  username,
  inicial,
  rotuloDoEnviar,
  rotuloEnviando,
  avisoDeSucesso,
  salvar,
}: Props) {
  const navegar = useNavigate();
  const clienteDeConsultas = useQueryClient();
  const [rascunho, setRascunho] = useState(inicial);
  const [erros, setErros] = useState<ErrosDoEvento>({});
  const enviando = useRef(false);
  const { recipiente, focarNoErro } = useFocoNoErro<HTMLFormElement>();

  const gravacao = useMutation({
    mutationFn: salvar,
    onSuccess: async (_evento, pedido) => {
      await clienteDeConsultas.invalidateQueries({ queryKey: chaveDosEventos(username) });
      await navegar(caminhoDoCalendario("FUNCIONARIO", mesDe(pedido.dataInicio)), {
        replace: true,
        state: { avisoDoCalendario: avisoDeSucesso },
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

  function alterar(mudanca: Partial<RascunhoDoEvento>) {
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

  function aoEnviar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (enviando.current) return;
    const errosDoRascunho = validarEvento(rascunho);
    setErros(errosDoRascunho);
    if (Object.keys(errosDoRascunho).length > 0) {
      focarNoErro();
      return;
    }
    enviando.current = true;
    gravacao.mutate(pedidoDoRascunho(rascunho));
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
      <div className="grid grid-cols-2 gap-4">
        <CampoDeTexto
          rotulo="Data de início"
          name="dataInicio"
          type="date"
          value={rascunho.dataInicio}
          erro={erros.dataInicio}
          onChange={(evento) => alterar({ dataInicio: evento.target.value })}
        />
        <div className="flex flex-col gap-1">
          <CampoDeTexto
            rotulo="Data de fim (opcional)"
            name="dataFim"
            type="date"
            min={rascunho.dataInicio || undefined}
            value={rascunho.dataFim}
            erro={erros.dataFim}
            onChange={(evento) => alterar({ dataFim: evento.target.value })}
          />
          {rascunho.dataFim && (
            <BotaoDeLimpar
              rotulo="Limpar a data de fim"
              aoLimpar={() => alterar({ dataFim: "" })}
            />
          )}
        </div>
      </div>
      <div className="flex flex-col gap-1">
        <CampoDeTexto
          rotulo="Horário de início (opcional)"
          name="horaInicio"
          type="time"
          value={rascunho.horaInicio}
          erro={erros.horaInicio}
          onChange={(evento) => alterar({ horaInicio: evento.target.value })}
        />
        {rascunho.horaInicio && (
          <BotaoDeLimpar
            rotulo="Limpar o horário de início"
            aoLimpar={() => alterar({ horaInicio: "" })}
          />
        )}
      </div>
      <CampoDeTexto
        rotulo="Link (opcional)"
        name="link"
        type="url"
        inputMode="url"
        placeholder="https://"
        value={rascunho.link}
        erro={erros.link}
        onChange={(evento) => alterar({ link: evento.target.value })}
      />
      <MolduraDoCampo rotulo="Descrição (opcional)" erro={erros.descricao}>
        {(propsDoControle) => (
          <textarea
            {...propsDoControle}
            name="descricao"
            rows={5}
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
