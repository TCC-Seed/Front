import { MutationCache, QueryCache, QueryClient, hashKey } from "@tanstack/react-query";
import { ErroApi, ErroDeRede } from "@/lib/api/erros";

export const CHAVE_ENTRAR = ["entrar"] as const;

const MAXIMO_DE_NOVAS_TENTATIVAS = 2;

export function deveTentarDeNovo(falhas: number, erro: unknown) {
  if (falhas >= MAXIMO_DE_NOVAS_TENTATIVAS) return false;
  return erro instanceof ErroDeRede || (erro instanceof ErroApi && erro.status >= 500);
}

function sessaoExpirou(erro: unknown) {
  return erro instanceof ErroApi && erro.status === 401;
}

type Opcoes = {
  aoExpirarSessao: () => void;
  atrasoEntreTentativas?: number;
};

export function criarClienteDeConsultas({ aoExpirarSessao, atrasoEntreTentativas }: Opcoes) {
  const chaveEntrar = hashKey(CHAVE_ENTRAR);
  return new QueryClient({
    queryCache: new QueryCache({
      onError: (erro) => {
        if (sessaoExpirou(erro)) aoExpirarSessao();
      },
    }),
    mutationCache: new MutationCache({
      onError: (erro, _variaveis, _contexto, mutacao) => {
        const ehLogin =
          mutacao.options.mutationKey !== undefined &&
          hashKey(mutacao.options.mutationKey) === chaveEntrar;
        if (sessaoExpirou(erro) && !ehLogin) aoExpirarSessao();
      },
    }),
    defaultOptions: {
      queries: {
        retry: deveTentarDeNovo,
        refetchOnWindowFocus: false,
        ...(atrasoEntreTentativas === undefined ? {} : { retryDelay: atrasoEntreTentativas }),
      },
      mutations: {
        networkMode: "always",
      },
    },
  });
}
