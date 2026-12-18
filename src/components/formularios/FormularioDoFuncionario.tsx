import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, Lock, Plus, X } from "lucide-react";
import { useRef, useState, type SubmitEvent } from "react";
import { Link, useNavigate } from "react-router";
import BotaoDeLimpar from "@/components/formulario/BotaoDeLimpar";
import CampoDeTexto from "@/components/formulario/CampoDeTexto";
import { ErroApi, ErroDeRede } from "@/lib/api/erros";
import type { PedidoDeFormulario } from "@/lib/api/formularios";
import { useFocoNoErro } from "@/lib/conta/useFocoNoErro";
import { hojeEmBrasilia } from "@/lib/datas/brasilia";
import {
  ROTULOS_DOS_TIPOS,
  TIPOS_DE_PERGUNTA,
  type TipoDaPergunta,
} from "@/lib/formularios/escala";
import {
  CAMINHO_DOS_FORMULARIOS_DO_FUNCIONARIO,
  chaveDosFormularios,
} from "@/lib/formularios/caminhos";
import { erroDoPrazo } from "@/lib/formularios/situacao";
import {
  temErros,
  validarFormulario,
  type ErrosDoFormulario,
  type RascunhoDoFormulario,
} from "@/lib/formularios/validacao";

type Props = {
  username: string;
  inicial: RascunhoDoFormulario;
  travadas?: boolean;
  caminhoDasRespostas?: string;
  rotuloDoEnviar: string;
  avisoDeSucesso: string;
  salvar: (pedido: PedidoDeFormulario) => Promise<unknown>;
};

type PerguntaNoEditor = { chave: number; texto: string; tipo: TipoDaPergunta };

function mensagemGeral(erro: unknown) {
  if (erro instanceof ErroDeRede) return "Sem conexão. Conecte-se para salvar o formulário.";
  if (erro instanceof ErroApi && erro.status === 409) {
    return "Um estudante respondeu enquanto você editava: as perguntas não mudam mais. Para mudá-las, apague as respostas na tela do formulário.";
  }
  if (erro instanceof ErroApi && Object.keys(erro.campos).length > 0) return undefined;
  return "Não foi possível salvar agora. Tente de novo.";
}

function errosDaApi(erro: unknown): ErrosDoFormulario {
  if (!(erro instanceof ErroApi)) return {};
  const { titulo, perguntas, prazo } = erro.campos;
  return {
    ...(titulo && { titulo }),
    ...(perguntas && { perguntas }),
    ...(prazo && { prazo }),
  };
}

const BOTAO_PEQUENO =
  "grid size-11 place-items-center rounded-full border-2 border-tinta/30 focus-visible:outline-2 focus-visible:outline-tinta disabled:opacity-30";

export default function FormularioDoFuncionario({
  username,
  inicial,
  travadas = false,
  caminhoDasRespostas,
  rotuloDoEnviar,
  avisoDeSucesso,
  salvar,
}: Props) {
  const navegar = useNavigate();
  const clienteDeConsultas = useQueryClient();
  const proximaChave = useRef(inicial.perguntas.length);
  const [titulo, setTitulo] = useState(inicial.titulo);
  const prazoSalvo = inicial.prazo ?? "";
  const [prazo, setPrazo] = useState(prazoSalvo);
  const hoje = hojeEmBrasilia();
  const [perguntas, setPerguntas] = useState<PerguntaNoEditor[]>(() =>
    inicial.perguntas.map((texto, chave) => ({
      chave,
      texto,
      tipo: inicial.tipos?.[chave] ?? "TEXTO",
    })),
  );
  const [erros, setErros] = useState<ErrosDoFormulario>({});
  const enviando = useRef(false);
  const { recipiente, focarNoErro } = useFocoNoErro<HTMLFormElement>();

  const gravacao = useMutation({
    mutationFn: salvar,
    onSuccess: async () => {
      await clienteDeConsultas.invalidateQueries({ queryKey: chaveDosFormularios(username) });
      await navegar(CAMINHO_DOS_FORMULARIOS_DO_FUNCIONARIO, {
        replace: true,
        state: { avisoDosFormularios: avisoDeSucesso },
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

  function adicionar() {
    setPerguntas((atuais) => [
      ...atuais,
      { chave: proximaChave.current++, texto: "", tipo: "TEXTO" },
    ]);
  }

  function alterar(chave: number, posicao: number, texto: string) {
    setErros(({ porPergunta, perguntas: _geral, ...resto }) => {
      if (!porPergunta?.[posicao]) return resto;
      const outras = Object.fromEntries(
        Object.entries(porPergunta).filter(([indice]) => Number(indice) !== posicao),
      );
      return { ...resto, porPergunta: outras };
    });
    setPerguntas((atuais) =>
      atuais.map((pergunta) => (pergunta.chave === chave ? { ...pergunta, texto } : pergunta)),
    );
  }

  function mudarTipo(chave: number, tipo: TipoDaPergunta) {
    setPerguntas((atuais) =>
      atuais.map((pergunta) => (pergunta.chave === chave ? { ...pergunta, tipo } : pergunta)),
    );
  }

  function remover(chave: number) {
    setPerguntas((atuais) => atuais.filter((pergunta) => pergunta.chave !== chave));
  }

  function mover(posicao: number, deslocamento: number) {
    setPerguntas((atuais) => {
      const destino = posicao + deslocamento;
      const copia = [...atuais];
      const [movida] = copia.splice(posicao, 1);
      if (movida) copia.splice(destino, 0, movida);
      return copia;
    });
  }

  function aoEnviar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (enviando.current) return;
    const rascunho = { titulo, perguntas: perguntas.map(({ texto }) => texto) };
    const errosDoRascunho = validarFormulario(rascunho);
    const problemaNoPrazo = erroDoPrazo(prazo, hoje, prazoSalvo);
    if (problemaNoPrazo) errosDoRascunho.prazo = problemaNoPrazo;
    setErros(errosDoRascunho);
    if (temErros(errosDoRascunho)) {
      focarNoErro();
      return;
    }
    enviando.current = true;
    gravacao.mutate({
      titulo: titulo.trim(),
      perguntas: perguntas.map(({ texto, tipo }) => ({ enunciado: texto.trim(), tipo })),
      prazo: prazo || null,
    });
  }

  const geral = gravacao.isError ? mensagemGeral(gravacao.error) : undefined;

  return (
    <form ref={recipiente} noValidate onSubmit={aoEnviar} className="flex flex-col gap-6">
      <CampoDeTexto
        rotulo="Título"
        name="titulo"
        value={titulo}
        erro={erros.titulo}
        onChange={(evento) => {
          setTitulo(evento.target.value);
          setErros(({ titulo: _titulo, ...resto }) => resto);
        }}
      />
      <div className="flex flex-col gap-1">
        <CampoDeTexto
          rotulo="Aceita respostas até (opcional)"
          name="prazo"
          type="date"
          min={prazoSalvo && prazoSalvo < hoje ? prazoSalvo : hoje}
          value={prazo}
          erro={erros.prazo}
          onChange={(evento) => {
            setPrazo(evento.target.value);
            setErros(({ prazo: _prazo, ...resto }) => resto);
          }}
          acessorio={
            prazo && (
              <BotaoDeLimpar
                rotulo="Limpar o prazo"
                aoLimpar={() => {
                  setPrazo("");
                  setErros(({ prazo: _prazo, ...resto }) => resto);
                }}
              />
            )
          }
        />
        <p className="text-sm text-tinta/80">
          Sem prazo, o formulário aceita respostas até você encerrar.
        </p>
      </div>
      <fieldset className="flex flex-col gap-4">
        <legend className="mb-2 font-titulo text-xl font-bold">Perguntas</legend>
        {travadas ? (
          <>
            <p className="flex items-start gap-2 rounded-xl bg-tinta/5 px-4 py-3">
              <Lock aria-hidden className="mt-0.5 size-5 shrink-0" />
              <span>
                Este formulário já tem respostas, por isso as perguntas não mudam. Para mudá-las,
                apague as respostas na tela do formulário.
                {caminhoDasRespostas && (
                  <>
                    {" "}
                    <Link
                      to={caminhoDasRespostas}
                      className="font-semibold text-menta-escuro underline underline-offset-4"
                    >
                      Ir para as respostas
                    </Link>
                  </>
                )}
              </span>
            </p>
            <ol
              aria-label="Perguntas do formulário"
              className="flex list-decimal flex-col gap-2 pl-6"
            >
              {perguntas.map(({ chave, texto, tipo }) => (
                <li key={chave}>
                  {texto}
                  {tipo === "ESCALA" && (
                    <span className="text-sm text-tinta/70"> (escala de 1 a 5)</span>
                  )}
                </li>
              ))}
            </ol>
          </>
        ) : (
          <>
            <ol aria-label="Perguntas do formulário" className="flex flex-col gap-4">
              {perguntas.map(({ chave, texto, tipo: tipoAtual }, posicao) => (
                <li key={chave} className="flex flex-col gap-2">
                  <CampoDeTexto
                    rotulo={`Pergunta ${posicao + 1}`}
                    name={`pergunta-${chave}`}
                    value={texto}
                    erro={erros.porPergunta?.[posicao]}
                    onChange={(evento) => alterar(chave, posicao, evento.target.value)}
                  />
                  <fieldset className="flex flex-wrap gap-2">
                    <legend className="sr-only">{`Tipo de resposta da pergunta ${posicao + 1}`}</legend>
                    {TIPOS_DE_PERGUNTA.map((tipo) => (
                      <label
                        key={tipo}
                        className="flex min-h-11 cursor-pointer items-center rounded-full border-2 border-tinta/30 px-4 text-sm font-semibold has-checked:border-tinta has-checked:bg-menta/40 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-tinta"
                      >
                        <input
                          type="radio"
                          name={`tipo-${chave}`}
                          value={tipo}
                          checked={tipoAtual === tipo}
                          onChange={() => mudarTipo(chave, tipo)}
                          className="sr-only"
                        />
                        {ROTULOS_DOS_TIPOS[tipo]}
                      </label>
                    ))}
                  </fieldset>
                  {tipoAtual === "ESCALA" && (
                    <p className="text-sm text-tinta/80">
                      O estudante responde com as carinhas, de 1 (Muito ruim) a 5 (Muito bom).
                    </p>
                  )}
                  <div className="flex gap-2">
                    <button
                      type="button"
                      aria-label={`Subir a pergunta ${posicao + 1}`}
                      disabled={posicao === 0}
                      onClick={() => mover(posicao, -1)}
                      className={BOTAO_PEQUENO}
                    >
                      <ArrowUp aria-hidden className="size-5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Descer a pergunta ${posicao + 1}`}
                      disabled={posicao === perguntas.length - 1}
                      onClick={() => mover(posicao, 1)}
                      className={BOTAO_PEQUENO}
                    >
                      <ArrowDown aria-hidden className="size-5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Remover a pergunta ${posicao + 1}`}
                      onClick={() => remover(chave)}
                      className={`${BOTAO_PEQUENO} border-red-700/40 text-red-700`}
                    >
                      <X aria-hidden className="size-5" />
                    </button>
                  </div>
                </li>
              ))}
            </ol>
            {erros.perguntas && <p className="text-sm text-red-700">{erros.perguntas}</p>}
            <button
              type="button"
              onClick={adicionar}
              className="flex min-h-11 w-fit items-center gap-2 rounded-full border-2 border-tinta px-4 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta"
            >
              <Plus aria-hidden className="size-5" />
              Adicionar pergunta
            </button>
            <p className="flex items-start gap-2 text-sm text-tinta/80">
              <Lock aria-hidden className="mt-0.5 size-4 shrink-0" />
              As perguntas podem mudar até o primeiro estudante responder.
            </p>
          </>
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
        {gravacao.isPending ? "Salvando…" : rotuloDoEnviar}
      </button>
    </form>
  );
}
