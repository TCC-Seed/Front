import { Megaphone } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import Carregando from "@/components/estado/Carregando";
import ErroComTentarDeNovo from "@/components/estado/ErroComTentarDeNovo";
import Vazio from "@/components/estado/Vazio";
import ExportarDados from "@/components/painel/ExportarDados";
import ContagemDoPeriodo from "@/components/painel/ContagemDoPeriodo";
import GraficoDaEvolucao from "@/components/painel/GraficoDaEvolucao";
import ListaDeAnotacoes from "@/components/painel/ListaDeAnotacoes";
import MediasPorSecao from "@/components/painel/MediasPorSecao";
import SeletorDePeriodo from "@/components/painel/SeletorDePeriodo";
import type { DadosDoPainel } from "@/lib/api/painel";
import { hojeEmBrasilia } from "@/lib/datas/brasilia";
import { CAMINHO_DO_COMUNICADO } from "@/lib/ferramentas/caminhos";
import { PERIODO_INICIAL, type DiasDoPeriodo, type Periodo } from "@/lib/painel/periodo";
import { anotacoesDoPeriodo, resumirPainel } from "@/lib/painel/resumo";
import { usePainel } from "@/lib/painel/usePainel";

const POUCOS_ESTUDANTES =
  "Ainda há poucos estudantes neste período para mostrar as médias sem identificar alguém.";

export default function PainelPage() {
  const [hoje] = useState(hojeEmBrasilia);
  const [dias, setDias] = useState<DiasDoPeriodo>(PERIODO_INICIAL);
  const { periodo, consulta } = usePainel(dias, hoje);

  return (
    <section className="flex flex-col gap-6 pt-4">
      <h1 className="font-titulo text-2xl font-bold">Painel</h1>
      <Link
        to={CAMINHO_DO_COMUNICADO}
        className="flex min-h-12 w-fit items-center gap-2 rounded-full bg-menta px-6 font-semibold text-tinta shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-menta-escuro"
      >
        <Megaphone aria-hidden className="size-5" />
        Enviar comunicado
      </Link>
      <SeletorDePeriodo valor={dias} aoEscolher={setDias} />
      {consulta.isPending ? (
        <Carregando mensagem="Carregando o painel…" />
      ) : consulta.isError ? (
        <ErroComTentarDeNovo
          mensagem="Não foi possível carregar o painel."
          aoTentar={() => void consulta.refetch()}
        />
      ) : (
        <ConteudoDoPainel key={`${periodo.dataInicio}`} dados={consulta.data} periodo={periodo} />
      )}
      <ExportarDados />
    </section>
  );
}

function ConteudoDoPainel({ dados, periodo }: { dados: DadosDoPainel; periodo: Periodo }) {
  const resumo = resumirPainel(dados.respostas, periodo);
  if (resumo.registros === 0) return <Vazio mensagem="Nenhum registro neste período." />;
  return (
    <>
      <ContagemDoPeriodo registros={resumo.registros} estudantes={resumo.estudantes} />
      {dados.cortado && (
        <p className="text-sm text-tinta/70">Mostrando só os primeiros 5.000 registros.</p>
      )}
      {resumo.suficiente ? (
        <>
          <MediasPorSecao secoes={resumo.porSecao} />
          {resumo.evolucao.length > 1 && (
            <GraficoDaEvolucao pontos={resumo.evolucao} agrupamento={resumo.agrupamento} />
          )}
        </>
      ) : (
        <p className="rounded-2xl bg-humor-3/40 px-4 py-3">{POUCOS_ESTUDANTES}</p>
      )}
      <ListaDeAnotacoes anotacoes={anotacoesDoPeriodo(dados.anotacoes)} />
    </>
  );
}
