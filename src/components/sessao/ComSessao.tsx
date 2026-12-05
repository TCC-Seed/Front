import type { ReactNode } from "react";
import Abertura from "@/components/estado/Abertura";
import type { Sessao } from "@/lib/api/tipos";
import { useSessao } from "@/lib/sessao/useSessao";

type Props = {
  children: (sessao: Sessao | null) => ReactNode;
};

export default function ComSessao({ children }: Props) {
  const { data: sessao, isError, isFetching, refetch } = useSessao();
  if (sessao !== undefined) return children(sessao);
  if (isError && !isFetching) return <Abertura aoTentarDeNovo={() => void refetch()} />;
  return <Abertura />;
}
