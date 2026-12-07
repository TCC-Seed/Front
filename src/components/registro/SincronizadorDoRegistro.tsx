import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { ErroApi } from "@/lib/api/erros";
import { salvarRegistroDoDia } from "@/lib/api/registro";
import { hojeEmBrasilia } from "@/lib/datas/brasilia";
import { useConectado } from "@/lib/rede/useConectado";
import { apagarPendente, lerPendentes } from "@/lib/registro/pendentes";
import type { Pendente } from "@/lib/registro/tipos";
import { chaveDoRegistroDiario } from "@/lib/registro/useRegistroDoDia";
import AvisoDoRegistro from "./AvisoDoRegistro";

const TEMPO_DO_AVISO_DE_ENVIO = 4000;

function recusadoPeloPrazo(erro: unknown) {
  return erro instanceof ErroApi && erro.status === 400 && "dataPreenchimento" in erro.campos;
}

export default function SincronizadorDoRegistro({ username }: { username: string }) {
  const clienteDeConsultas = useQueryClient();
  const conectado = useConectado();
  const conectadoAntes = useRef(conectado);
  const jaRodou = useRef(false);
  const rodando = useRef(false);
  const [enviado, setEnviado] = useState(false);
  const [recusados, setRecusados] = useState<string[]>([]);

  const envio = useMutation({
    mutationFn: (pendente: Pendente) => salvarRegistroDoDia(pendente),
  });
  const enviar = envio.mutateAsync;

  useEffect(() => {
    const voltou = conectado && !conectadoAntes.current;
    conectadoAntes.current = conectado;
    if (jaRodou.current && !voltou) return;
    jaRodou.current = true;
    if (rodando.current) return;
    rodando.current = true;

    function recusar(data: string) {
      setRecusados((atuais) => (atuais.includes(data) ? atuais : [...atuais, data]));
    }

    async function rodar() {
      for (const pendente of lerPendentes(username)) {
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
      }
    }

    void rodar().finally(() => {
      rodando.current = false;
    });
  }, [conectado, username, enviar, clienteDeConsultas]);

  useEffect(() => {
    if (!enviado) return;
    const temporizador = setTimeout(() => setEnviado(false), TEMPO_DO_AVISO_DE_ENVIO);
    return () => clearTimeout(temporizador);
  }, [enviado]);

  const recusado = recusados[0] ?? null;

  function entender() {
    if (recusado === null) return;
    apagarPendente(username, recusado);
    setRecusados((atuais) => atuais.slice(1));
  }

  return <AvisoDoRegistro enviado={enviado} recusado={recusado} aoEntender={entender} />;
}
