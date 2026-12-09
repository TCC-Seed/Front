import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ErroDeRede } from "@/lib/api/erros";
import { buscarRegistroDoDia, salvarRegistroDoDia, type RegistroDoDia } from "@/lib/api/registro";
import { atualizarHistorico } from "@/lib/historico/chaves";
import { apagarPendente, gravarPendente } from "./pendentes";
import type { RegistroDiario } from "./tipos";

export function chaveDoRegistroDiario(username: string, data?: string) {
  return data === undefined ? ["registro-diario", username] : ["registro-diario", username, data];
}

type Gravacao = RegistroDoDia & { idConhecido?: number };

export type ResultadoDaGravacao =
  | { tipo: "salvo"; registro: RegistroDiario }
  | { tipo: "guardado" };

export function useRegistroDoDia(username: string, data: string) {
  const clienteDeConsultas = useQueryClient();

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
      void atualizarHistorico(clienteDeConsultas, username);
    },
  });

  function salvar(registro: Omit<RegistroDoDia, "data">) {
    gravacao.mutate({ ...registro, data, idConhecido: consulta.data?.id });
  }

  return { consulta, gravacao, salvar };
}
