import { Brain, BookOpen, Search, Armchair, type LucideIcon } from "lucide-react";
import Secao from "./ui/Secao";
import FadeIn from "./ui/FadeIn";

const ITEMS: { Icone: LucideIcon; title: string; desc: string }[] = [
  {
    Icone: Brain,
    title: "Saúde Mental",
    desc: "Ansiedade, depressão e burnout acadêmico são crescentes entre universitários, frequentemente passando sem diagnóstico ou suporte adequado.",
  },
  {
    Icone: Armchair,
    title: "Sedentarismo",
    desc: "A rotina acadêmica intensa reduz drasticamente a atividade física, agravando problemas de saúde física e mental.",
  },
  {
    Icone: BookOpen,
    title: "Estresse Acadêmico",
    desc: "Cobranças, prazos e avaliações constantes geram níveis críticos de estresse que impactam desempenho e bem-estar.",
  },
  {
    Icone: Search,
    title: "Falta de Dados",
    desc: "IES carecem de mecanismos sistemáticos para monitorar a saúde estudantil e direcionar políticas de promoção à saúde.",
  },
];

export default function Problem() {
  return (
    <Secao
      id="problema"
      rotulo="01 · Problema"
      titulo="O ambiente universitário tem adoecido seus estudantes."
      texto="Dados preocupantes evidenciam a necessidade urgente de mecanismos eficazes de monitoramento e intervenção nas IES brasileiras."
    >
      <div className="grid gap-6 sm:grid-cols-2">
        {ITEMS.map(({ Icone, title, desc }, i) => (
          <FadeIn key={title} delay={i * 100}>
            <article className="h-full rounded-3xl bg-white p-8 shadow-sm ring-1 ring-tinta/10 transition hover:-translate-y-1 hover:shadow-md">
              <span className="mb-5 grid size-12 place-items-center rounded-full bg-menta">
                <Icone aria-hidden className="size-6 text-tinta" />
              </span>
              <h3 className="mb-3 font-titulo text-2xl font-bold text-tinta">{title}</h3>
              <p className="leading-relaxed text-tinta/80">{desc}</p>
            </article>
          </FadeIn>
        ))}
      </div>
    </Secao>
  );
}
