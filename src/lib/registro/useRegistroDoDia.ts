import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { buscarRegistroDoDia, salvarRegistroDoDia, type RegistroDoDia } from "@/lib/api/registro";
import { hojeEmBrasilia } from "@/lib/datas/brasilia";
import type { RegistroDiario } from "./tipos";

export function chaveDoRegistroDiario(username: string, data?: string) {
  return data === undefined ? ["registro-diario", username] : ["registro-diario", username, data];
}

type Gravacao = RegistroDoDia & { idConhecido?: number };

export function useRegistroDoDia(username: string) {
  const clienteDeConsultas = useQueryClient();
  const [data, setData] = useState(hojeEmBrasilia);

  const consulta = useQuery({
    queryKey: chaveDoRegistroDiario(username, data),
    queryFn: ({ signal }) => buscarRegistroDoDia(data, { signal }),
  });

  const gravacao = useMutation({
    mutationFn: ({ idConhecido, ...registro }: Gravacao) =>
      salvarRegistroDoDia(registro, idConhecido),
    onSuccess: (salvo: RegistroDiario, { data: dataGravada }) => {
      clienteDeConsultas.setQueryData(chaveDoRegistroDiario(username, dataGravada), salvo);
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
