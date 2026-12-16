import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Lock, ShieldCheck } from "lucide-react";
import { useRef, useState, type SubmitEvent } from "react";
import { useNavigate, useOutletContext, useParams } from "react-router";
import TelaDaConta from "@/components/conta/TelaDaConta";
import Carregando from "@/components/estado/Carregando";
import ErroComTentarDeNovo from "@/components/estado/ErroComTentarDeNovo";
import Vazio from "@/components/estado/Vazio";
import PerguntaDeEscala from "@/components/formularios/PerguntaDeEscala";
import MolduraDoCampo, { CLASSES_DA_CAIXA_DE_TEXTO } from "@/components/formulario/MolduraDoCampo";
import { ErroApi, ErroDeRede } from "@/lib/api/erros";
import {
  atualizarResposta,
  buscarFormularioDoEstudante,
  enviarResposta,
  minhasRespostas,
  type FormularioPersonalizado,
  type RespostaDoFormulario,
} from "@/lib/api/formularios";
import type { Sessao } from "@/lib/api/tipos";
import {
  CAMINHO_DOS_FORMULARIOS_DO_ESTUDANTE,
  chaveDoFormulario,
  chaveDosFormularios,
} from "@/lib/formularios/caminhos";
import {
  itensDoRascunho,
  rascunhoDaResposta,
  respostaMaisRecente,
  type RascunhoDasRespostas,
} from "@/lib/formularios/respostas";
import { tipoDaPergunta } from "@/lib/formularios/escala";
import { aceitaRespostas, situacaoDoPrazo } from "@/lib/formularios/situacao";

function mensagemDoEnvio(erro: unknown) {
  if (erro instanceof ErroDeRede) return "Sem conexão. Conecte-se para enviar.";
  if (erro instanceof ErroApi && erro.status === 409) {
    return "O formulário não aceita mais respostas.";
  }
  return "Não foi possível enviar agora. Tente de novo.";
}

type Props = {
  formulario: FormularioPersonalizado;
  anterior: RespostaDoFormulario | null;
  username: string;
};

function Respostas({ formulario, anterior, username }: Props) {
  const navegar = useNavigate();
  const clienteDeConsultas = useQueryClient();
  const [rascunho, setRascunho] = useState<RascunhoDasRespostas>(() =>
    rascunhoDaResposta(anterior),
  );
  const [semResposta, setSemResposta] = useState(false);
  const aberto = aceitaRespostas(formulario);
  const prazo = situacaoDoPrazo(formulario);
  const enviando = useRef(false);

  const envio = useMutation({
    mutationFn: (itens: ReturnType<typeof itensDoRascunho>) =>
      anterior
        ? atualizarResposta(formulario.id, anterior.id, itens)
        : enviarResposta(formulario.id, itens),
    onSuccess: async () => {
      await clienteDeConsultas.invalidateQueries({ queryKey: chaveDosFormularios(username) });
      await navegar(CAMINHO_DOS_FORMULARIOS_DO_ESTUDANTE, {
        replace: true,
        state: { avisoDosFormularios: anterior ? "Resposta atualizada." : "Resposta enviada." },
      });
    },
    onSettled: () => {
      enviando.current = false;
    },
  });

  function aoEnviar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (enviando.current || !aberto) return;
    const itens = itensDoRascunho(formulario, rascunho);
    setSemResposta(itens.length === 0);
    if (itens.length === 0) return;
    enviando.current = true;
    envio.mutate(itens);
  }

  return (
    <>
      <p className="flex items-start gap-2 rounded-xl bg-menta/30 px-4 py-3">
        <ShieldCheck aria-hidden className="mt-0.5 size-5 shrink-0" />
        Suas respostas chegam à IES sem o seu nome.
      </p>
      {aberto ? (
        prazo && <p className="font-semibold text-tinta/80">{prazo}</p>
      ) : (
        <p className="flex items-start gap-2 rounded-xl bg-tinta/5 px-4 py-3 font-semibold">
          <Lock aria-hidden className="mt-0.5 size-5 shrink-0" />
          Este formulário não aceita mais respostas.
        </p>
      )}
      <form noValidate onSubmit={aoEnviar} className="flex flex-col gap-6">
        {formulario.perguntas.map((pergunta) =>
          tipoDaPergunta(pergunta) === "ESCALA" ? (
            <PerguntaDeEscala
              key={pergunta.id}
              enunciado={pergunta.enunciado}
              nome={`pergunta-${pergunta.id}`}
              valor={rascunho[pergunta.id] ?? ""}
              somenteLeitura={!aberto}
              aoMudar={(valor) => setRascunho((atual) => ({ ...atual, [pergunta.id]: valor }))}
            />
          ) : (
            <MolduraDoCampo key={pergunta.id} rotulo={pergunta.enunciado}>
              {(propsDoControle) => (
                <textarea
                  {...propsDoControle}
                  name={`pergunta-${pergunta.id}`}
                  rows={3}
                  readOnly={!aberto}
                  value={rascunho[pergunta.id] ?? ""}
                  onChange={(evento) =>
                    setRascunho((atual) => ({ ...atual, [pergunta.id]: evento.target.value }))
                  }
                  className={CLASSES_DA_CAIXA_DE_TEXTO}
                />
              )}
            </MolduraDoCampo>
          ),
        )}
        {semResposta && (
          <p role="alert" className="font-semibold text-red-700">
            Responda ao menos uma pergunta.
          </p>
        )}
        {envio.isError && (
          <p role="alert" className="font-semibold text-red-700">
            {mensagemDoEnvio(envio.error)}
          </p>
        )}
        {aberto && (
          <button
            type="submit"
            disabled={envio.isPending}
            className="min-h-12 rounded-full bg-menta px-6 font-bold text-tinta shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-menta-escuro disabled:opacity-70"
          >
            {envio.isPending ? "Enviando…" : anterior ? "Salvar" : "Enviar"}
          </button>
        )}
      </form>
    </>
  );
}

export default function ResponderFormularioPage() {
  const { username } = useOutletContext<Sessao>();
  const id = Number(useParams().id);
  const valido = Number.isInteger(id) && id > 0;
  const formulario = useQuery({
    queryKey: chaveDoFormulario(username, id),
    queryFn: ({ signal }) => buscarFormularioDoEstudante(id, signal),
    enabled: valido,
  });
  const respostas = useQuery({
    queryKey: [...chaveDoFormulario(username, id), "respostas"],
    queryFn: ({ signal }) => minhasRespostas(id, signal),
    enabled: valido,
  });
  const naoEncontrado =
    !valido || (formulario.error instanceof ErroApi && formulario.error.status === 404);

  function conteudo() {
    if (naoEncontrado) return <Vazio mensagem="Formulário não encontrado." />;
    if (formulario.isPending || respostas.isPending) {
      return <Carregando mensagem="Carregando o formulário…" />;
    }
    if (formulario.isError || respostas.isError) {
      return (
        <ErroComTentarDeNovo
          mensagem={
            formulario.error instanceof ErroDeRede || respostas.error instanceof ErroDeRede
              ? "Sem conexão. Conecte-se para ver o formulário."
              : "Não foi possível carregar o formulário."
          }
          aoTentar={() => {
            void formulario.refetch();
            void respostas.refetch();
          }}
        />
      );
    }
    return (
      <Respostas
        formulario={formulario.data}
        anterior={respostaMaisRecente(respostas.data)}
        username={username}
      />
    );
  }

  return (
    <TelaDaConta
      titulo={(!naoEncontrado && formulario.data?.titulo) || "Formulário"}
      voltarPara={CAMINHO_DOS_FORMULARIOS_DO_ESTUDANTE}
    >
      {conteudo()}
    </TelaDaConta>
  );
}
