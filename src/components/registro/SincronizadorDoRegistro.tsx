import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import { ErroApi } from "@/lib/api/erros";
import { salvarRegistroDoDia } from "@/lib/api/registro";
import { atualizarHistorico } from "@/lib/historico/chaves";
import { hojeEmBrasilia } from "@/lib/datas/brasilia";
import { useConectado } from "@/lib/rede/useConectado";
import { apagarPendente, EVENTO_DOS_PENDENTES, lerPendentes } from "@/lib/registro/pendentes";
import type { Pendente } from "@/lib/registro/tipos";
import { chaveDoRegistroDiario } from "@/lib/registro/useRegistroDoDia";
import AvisoDoRegistro from "./AvisoDoRegistro";

const TEMPO_DO_AVISO_DE_ENVIO = 4000;
const TEMPO_ENTRE_TENTATIVAS = 60_000;

function recusadoPeloPrazo(erro: unknown) {
  return erro instanceof ErroApi && erro.status === 400 && "dataPreenchimento" in erro.campos;
}

function paginaVisivel() {
  return document.visibilityState === "visible";
}

export default function SincronizadorDoRegistro({ username }: { username: string }) {
  const clienteDeConsultas = useQueryClient();
  const conectado = useConectado();
  const conectadoAntes = useRef(conectado);
  const jaRodou = useRef(false);
  const rodando = useRef(false);
  const datasRecusadas = useRef(new Set<string>());
  const [enviado, setEnviado] = useState(false);
  const [recusados, setRecusados] = useState<string[]>([]);

  const envio = useMutation({
    mutationFn: (pendente: Pendente) => salvarRegistroDoDia(pendente),
  });
  const enviar = envio.mutateAsync;

  const tentarEnviar = useCallback(() => {
    if (rodando.current) return;
    rodando.current = true;

    function recusar(data: string) {
      datasRecusadas.current.add(data);
      setRecusados((atuais) => (atuais.includes(data) ? atuais : [...atuais, data]));
    }

    async function rodar() {
      for (const pendente of lerPendentes(username)) {
        if (datasRecusadas.current.has(pendente.data)) continue;
        if (pendente.data !== hojeEmBrasilia()) {
          recusar(pendente.data);
          continue;
        }
        try {
          await enviar(pendente);
        } catch (erro) {
          if (recusadoPeloPrazo(erro)) {
            recusar(pendente.data);
            continue;
          }
          return;
        }
        apagarPendente(username, pendente.data);
        setEnviado(true);
        await clienteDeConsultas.invalidateQueries({
          queryKey: chaveDoRegistroDiario(username),
        });
        await atualizarHistorico(clienteDeConsultas, username);
      }
    }

    void rodar().finally(() => {
      rodando.current = false;
    });
  }, [username, enviar, clienteDeConsultas]);

  useEffect(() => {
    const voltou = conectado && !conectadoAntes.current;
    conectadoAntes.current = conectado;
    if (jaRodou.current && !voltou) return;
    jaRodou.current = true;
    tentarEnviar();
  }, [conectado, tentarEnviar]);

  useEffect(() => {
    function tentarSeVisivel() {
      if (paginaVisivel()) tentarEnviar();
    }

    document.addEventListener("visibilitychange", tentarSeVisivel);
    window.addEventListener(EVENTO_DOS_PENDENTES, tentarEnviar);
    const temporizador = setInterval(tentarSeVisivel, TEMPO_ENTRE_TENTATIVAS);
    return () => {
      document.removeEventListener("visibilitychange", tentarSeVisivel);
      window.removeEventListener(EVENTO_DOS_PENDENTES, tentarEnviar);
      clearInterval(temporizador);
    };
  }, [tentarEnviar]);

  useEffect(() => {
    if (!enviado) return;
    const temporizador = setTimeout(() => setEnviado(false), TEMPO_DO_AVISO_DE_ENVIO);
    return () => clearTimeout(temporizador);
  }, [enviado]);

  const recusado = recusados[0] ?? null;

  function entender() {
    if (recusado === null) return;
    datasRecusadas.current.delete(recusado);
    apagarPendente(username, recusado);
    setRecusados((atuais) => atuais.slice(1));
  }

  return <AvisoDoRegistro enviado={enviado} recusado={recusado} aoEntender={entender} />;
}
