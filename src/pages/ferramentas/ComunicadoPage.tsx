import { useMutation } from "@tanstack/react-query";
import { MailCheck, Send } from "lucide-react";
import { useRef, useState, type SubmitEvent } from "react";
import { Link } from "react-router";
import TelaDaConta from "@/components/conta/TelaDaConta";
import DialogoDeConfirmacao from "@/components/estado/DialogoDeConfirmacao";
import CampoDeTexto from "@/components/formulario/CampoDeTexto";
import MolduraDoCampo, { CLASSES_DA_CAIXA_DE_TEXTO } from "@/components/formulario/MolduraDoCampo";
import { ErroApi, ErroDeRede } from "@/lib/api/erros";
import { enviarComunicado, type Comunicado } from "@/lib/api/ferramentas";
import { useFocoNoErro } from "@/lib/conta/useFocoNoErro";
import { CAMINHO_DO_PAINEL } from "@/lib/ferramentas/caminhos";
import {
  contador,
  textoDoResultado,
  validarComunicado,
  type ErrosDoComunicado,
} from "@/lib/ferramentas/comunicado";
import { tirarErros } from "@/lib/formulario/erros";

function mensagemDoErro(erro: unknown) {
  if (erro instanceof ErroDeRede) return "Sem conexão. Conecte-se para enviar o comunicado.";
  return "Não foi possível enviar agora. Tente de novo.";
}

function errosDaApi(erro: unknown): ErrosDoComunicado {
  if (!(erro instanceof ErroApi)) return {};
  const { assunto, corpo } = erro.campos;
  return { ...(assunto && { assunto }), ...(corpo && { corpo }) };
}

export default function ComunicadoPage() {
  const [comunicado, setComunicado] = useState<Comunicado>({ assunto: "", corpo: "" });
  const [erros, setErros] = useState<ErrosDoComunicado>({});
  const dialogo = useRef<HTMLDialogElement>(null);
  const enviando = useRef(false);
  const { recipiente, focarNoErro } = useFocoNoErro<HTMLFormElement>();

  const envio = useMutation({
    mutationFn: enviarComunicado,
    onSuccess: () => dialogo.current?.close(),
    onError: (erro) => {
      const doCampo = errosDaApi(erro);
      if (Object.keys(doCampo).length > 0) {
        dialogo.current?.close();
        setErros(doCampo);
        focarNoErro();
      }
    },
    onSettled: () => {
      enviando.current = false;
    },
  });

  function alterar(mudanca: Partial<Comunicado>) {
    setComunicado((atual) => ({ ...atual, ...mudanca }));
    setErros((atuais) => tirarErros(atuais, Object.keys(mudanca)));
  }

  function aoEnviar(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault();
    const errosDoRascunho = validarComunicado(comunicado);
    setErros(errosDoRascunho);
    if (Object.keys(errosDoRascunho).length > 0) {
      focarNoErro();
      return;
    }
    envio.reset();
    dialogo.current?.showModal();
  }

  function confirmar() {
    if (enviando.current) return;
    enviando.current = true;
    envio.mutate({ assunto: comunicado.assunto.trim(), corpo: comunicado.corpo.trim() });
  }

  if (envio.isSuccess) {
    return (
      <TelaDaConta titulo="Enviar comunicado" voltarPara={CAMINHO_DO_PAINEL}>
        <output className="flex items-start gap-3 rounded-2xl bg-menta/40 px-4 py-4 text-lg font-semibold">
          <MailCheck aria-hidden className="mt-0.5 size-6 shrink-0" />
          {textoDoResultado(envio.data)}
        </output>
        <Link
          to={CAMINHO_DO_PAINEL}
          className="flex min-h-12 w-fit items-center rounded-full border-2 border-tinta px-6 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta"
        >
          Voltar ao painel
        </Link>
      </TelaDaConta>
    );
  }

  const erroGeral =
    envio.isError && Object.keys(errosDaApi(envio.error)).length === 0
      ? mensagemDoErro(envio.error)
      : undefined;

  return (
    <TelaDaConta titulo="Enviar comunicado" voltarPara={CAMINHO_DO_PAINEL}>
      <p className="text-tinta/80">
        Vai por e-mail para todos os estudantes da sua IES, um e-mail para cada um. Ninguém vê o
        endereço dos outros.
      </p>
      <form ref={recipiente} noValidate onSubmit={aoEnviar} className="flex flex-col gap-6">
        <CampoDeTexto
          rotulo="Assunto"
          name="assunto"
          value={comunicado.assunto}
          erro={erros.assunto}
          onChange={(evento) => alterar({ assunto: evento.target.value })}
        />
        <MolduraDoCampo rotulo="Mensagem" erro={erros.corpo}>
          {(propsDoControle) => (
            <textarea
              {...propsDoControle}
              name="corpo"
              rows={10}
              value={comunicado.corpo}
              onChange={(evento) => alterar({ corpo: evento.target.value })}
              className={CLASSES_DA_CAIXA_DE_TEXTO}
            />
          )}
        </MolduraDoCampo>
        <p className="-mt-4 self-end text-sm text-tinta/70">{contador(comunicado.corpo)}</p>
        <button
          type="submit"
          className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-menta px-6 font-bold text-tinta shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-menta-escuro"
        >
          <Send aria-hidden className="size-5" />
          Enviar
        </button>
      </form>
      <DialogoDeConfirmacao
        dialogo={dialogo}
        titulo="Enviar para todos os estudantes da sua IES?"
        texto="Cada um recebe um e-mail. Não dá para desfazer."
        erro={erroGeral}
        enviando={envio.isPending}
        rotuloDoConfirmar="Enviar"
        rotuloEnviando="Enviando…"
        aoConfirmar={confirmar}
        aoFechar={() => {
          if (!envio.isPending) envio.reset();
        }}
      />
    </TelaDaConta>
  );
}
