import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ErroDeRede } from "@/lib/api/erros";
import { buscarRegistroDoDia, salvarRegistroDoDia, type RegistroDoDia } from "@/lib/api/registro";
import { hojeEmBrasilia } from "@/lib/datas/brasilia";
import { apagarPendente, gravarPendente } from "./pendentes";
import type { RegistroDiario } from "./tipos";

export function chaveDoRegistroDiario(username: string, data?: string) {
  return data === undefined ? ["registro-diario", username] : ["registro-diario", username, data];
}

type Gravacao = RegistroDoDia & { idConhecido?: number };

export type ResultadoDaGravacao =
  | { tipo: "salvo"; registro: RegistroDiario }
  | { tipo: "guardado" };

export function useRegistroDoDia(username: string) {
  const clienteDeConsultas = useQueryClient();
  const [data, setData] = useState(hojeEmBrasilia);

  const consulta = useQuery({
    queryKey: chaveDoRegistroDiario(username, data),
    queryFn: ({ signal }) => buscarRegistroDoDia(data, { signal }),
  });

  const gravacao = useMutation({
    mutationFn: async ({ idConhecido, ...registro }: Gravacao): Promise<ResultadoDaGravacao> => {
      try {
        return { tipo: "salvo", registro: await salvarRegistroDoDia(registro, idConhecido) };
      } catch (erro) {
        if (!(erro instanceof ErroDeRede)) throw erro;
        const { data: dia, notas, anotacao } = registro;
        if (!gravarPendente(username, { data: dia, notas, anotacao })) throw erro;
        return { tipo: "guardado" };
      }
    },
    onSuccess: (resultado, { data: dataGravada }) => {
      if (resultado.tipo !== "salvo") return;
      apagarPendente(username, dataGravada);
      clienteDeConsultas.setQueryData(
        chaveDoRegistroDiario(username, dataGravada),
        resultado.registro,
      );
    },
  });

  function salvar(registro: Omit<RegistroDoDia, "data">) {
    const hoje = hojeEmBrasilia();
    const mesmoDia = hoje === data;
    if (!mesmoDia) setData(hoje);
    gravacao.mutate({
      ...registro,
      data: hoje,
      idConhecido: mesmoDia ? consulta.data?.id : undefined,
    });
  }

  return { data, consulta, gravacao, salvar };
}
