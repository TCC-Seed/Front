import Secao from "./ui/Secao";
import FadeIn from "./ui/FadeIn";

const STEPS = [
  {
    num: "01",
    title: "Revisão Bibliográfica",
    desc: "Levantamento da literatura sobre saúde universitária, tecnologias em saúde e aplicativos de bem-estar existentes no mercado.",
  },
  {
    num: "02",
    title: "Análise de Aplicativos",
    desc: "Estudo comparativo de soluções semelhantes para identificar boas práticas, lacunas e oportunidades de diferenciação.",
  },
  {
    num: "03",
    title: "Questionários",
    desc: "Aplicação de questionários à comunidade acadêmica para levantamento de requisitos funcionais e não funcionais.",
  },
  {
    num: "04",
    title: "Desenvolvimento",
    desc: "Implementação iterativa do software mobile com base nos requisitos levantados, priorizando usabilidade e experiência do usuário.",
  },
  {
    num: "05",
    title: "Validação",
    desc: "Testes com usuários reais para validar funcionalidades e refinar a solução com base em feedback da comunidade acadêmica.",
  },
];

export default function Methodology() {
  return (
    <Secao
      id="metodologia"
      rotulo="03 · Metodologia"
      titulo="Pesquisa aplicada, etapa a etapa."
      texto="Uma abordagem metodológica rigorosa para garantir que o Seed seja construído sobre evidências reais e necessidades genuínas."
    >
      <ol className="relative space-y-4 before:absolute before:top-6 before:bottom-6 before:left-6 before:w-0.5 before:bg-menta">
        {STEPS.map((step, i) => (
          <li key={step.num}>
            <FadeIn delay={i * 100}>
              <div className="relative flex gap-5">
                <span className="z-10 grid size-12 shrink-0 place-items-center rounded-full bg-menta font-titulo font-bold text-tinta">
                  {step.num}
                </span>
                <div className="flex-1 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-tinta/10">
                  <h3 className="mb-2 text-xl font-semibold text-tinta">{step.title}</h3>
                  <p className="max-w-2xl leading-relaxed text-tinta/80">{step.desc}</p>
                </div>
              </div>
            </FadeIn>
          </li>
        ))}
      </ol>
    </Secao>
  );
}
