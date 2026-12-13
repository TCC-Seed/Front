import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import Carregando from "@/components/estado/Carregando";
import ErroComTentarDeNovo from "@/components/estado/ErroComTentarDeNovo";
import Vazio from "@/components/estado/Vazio";
import GraficoDaEvolucao from "@/components/painel/GraficoDaEvolucao";
import MediasPorSecao from "@/components/painel/MediasPorSecao";
import SeletorDePeriodo from "@/components/painel/SeletorDePeriodo";
import { buscarRegistrosDoPeriodo } from "@/lib/api/historico";
import { hojeEmBrasilia } from "@/lib/datas/brasilia";
import { OPCOES_DA_ESTATISTICA, PERIODO_DA_ESTATISTICA } from "@/lib/estatistica/periodo";
import { mediasDaEstudante, resumirSecao } from "@/lib/estatistica/resumo";
import { chaveDaEstatistica } from "@/lib/historico/chaves";
import { nomeDoGrafico } from "@/lib/painel/grafico";
import { periodoDe, type DiasDoPeriodo } from "@/lib/painel/periodo";
import { SECOES } from "@/lib/registro/secoes";
import type { CampoDaSecao } from "@/lib/registro/tipos";
import ContagemPorCarinha from "./ContagemPorCarinha";
import SeletorDeSecao from "./SeletorDeSecao";

export default function EstatisticaDaSecao({ username }: { username: string }) {
  const [hoje] = useState(hojeEmBrasilia);
  const [dias, setDias] = useState<DiasDoPeriodo>(PERIODO_DA_ESTATISTICA);
  const [campo, setCampo] = useState<CampoDaSecao>("secaoBemEstar");
  const periodo = periodoDe(dias, hoje);
  const consulta = useQuery({
    queryKey: chaveDaEstatistica(username, periodo),
    queryFn: ({ signal }) => buscarRegistrosDoPeriodo(periodo, signal),
  });
  const rotulo = SECOES.find((secao) => secao.campo === campo)?.rotulo ?? "";

  function resumoDasSecoes() {
    if (!consulta.isSuccess) return null;
    const medias = mediasDaEstudante(consulta.data, periodo);
    if (medias.every(({ media }) => media === null)) return null;
    return <MediasPorSecao secoes={medias} />;
  }

  function conteudo() {
    if (consulta.isPending) return <Carregando mensagem="Carregando a estatística…" />;
    if (consulta.isError) {
      return (
        <ErroComTentarDeNovo
          mensagem="Não foi possível carregar a estatística."
          aoTentar={() => void consulta.refetch()}
        />
      );
    }
    const resumo = resumirSecao(consulta.data, campo, periodo);
    if (resumo.avaliados === 0) {
      return <Vazio mensagem={`Nenhuma nota ${nomeDoGrafico(rotulo).complemento} nesses dias.`} />;
    }
    return (
      <>
        <GraficoDaEvolucao
          key={`${campo}-${dias}`}
          pontos={resumo.pontos}
          agrupamento={resumo.agrupamento}
          secao={rotulo}
          comRegistros={false}
        />
        <ContagemPorCarinha contagem={resumo.contagem} avaliados={resumo.avaliados} />
      </>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <SeletorDePeriodo valor={dias} aoEscolher={setDias} opcoes={OPCOES_DA_ESTATISTICA} />
      {resumoDasSecoes()}
      <SeletorDeSecao valor={campo} aoEscolher={setCampo} />
      {conteudo()}
    </div>
  );
}
