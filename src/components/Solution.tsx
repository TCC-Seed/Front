import {
  Bell,
  ChartColumn,
  HeartHandshake,
  ChartLine,
  ShieldCheck,
  Sprout,
  type LucideIcon,
} from "lucide-react";
import Secao from "./ui/Secao";
import FadeIn from "./ui/FadeIn";

const FEATURES: { Icone: LucideIcon; title: string; desc: string }[] = [
  {
    Icone: ChartLine,
    title: "Monitoramento de Humor",
    desc: "Registro diário do estado emocional com escalas visuais intuitivas e histórico de evolução.",
  },
  {
    Icone: Sprout,
    title: "Acompanhamento de Hábitos",
    desc: "Rastreamento de sono, alimentação, exercícios e métricas de bem-estar de forma simples.",
  },
  {
    Icone: HeartHandshake,
    title: "Acesso à Ajuda na IES",
    desc: "Canal direto para serviços de saúde mental e apoio disponíveis na própria instituição.",
  },
  {
    Icone: ChartColumn,
    title: "Dados para Políticas",
    desc: "Painéis analíticos anonimizados que auxiliam a IES a direcionar intervenções eficazes.",
  },
  {
    Icone: Bell,
    title: "Notificações Contextuais",
    desc: "Lembretes e dicas de saúde personalizados com base nos hábitos e período acadêmico.",
  },
  {
    Icone: ShieldCheck,
    title: "Privacidade por Design",
    desc: "Dados individuais protegidos e anonimizados. O estudante controla o que compartilha.",
  },
];

export default function Solution() {
  return (
    <Secao
      id="solucao"
      fundo="menta"
      rotulo="02 · Solução"
      titulo={
        <>
          Seed: plantando hábitos, <span className="text-menta-escuro">colhendo bem-estar.</span>
        </>
      }
      texto="Um aplicativo mobile pensado para a realidade universitária, que une coleta inteligente de dados com ferramentas práticas de promoção à saúde."
    >
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map(({ Icone, title, desc }, i) => (
          <FadeIn key={title} delay={i * 80}>
            <article className="h-full rounded-3xl bg-white p-7 shadow-sm ring-1 ring-tinta/10 transition hover:-translate-y-1 hover:shadow-md">
              <Icone aria-hidden className="mb-4 size-8 text-menta-escuro" />
              <h3 className="mb-2 text-lg font-semibold text-tinta">{title}</h3>
              <p className="leading-relaxed text-tinta/80">{desc}</p>
            </article>
          </FadeIn>
        ))}
      </div>
    </Secao>
  );
}
