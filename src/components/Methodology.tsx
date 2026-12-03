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
    <section id="metodologia" style={{ padding: "120px 24px" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <FadeIn>
          <div style={{ maxWidth: "600px", marginBottom: "72px" }}>
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "12px",
                color: "#4ade80",
                letterSpacing: "0.1em",
                display: "block",
                marginBottom: "16px",
              }}
            >
              03 / METODOLOGIA
            </span>
            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "clamp(28px, 4vw, 52px)",
                fontWeight: 600,
                letterSpacing: "-0.025em",
                color: "#e8f0ea",
                lineHeight: 1.1,
                marginBottom: "20px",
              }}
            >
              Pesquisa aplicada, etapa a etapa.
            </h2>
            <p
              style={{
                fontFamily: "var(--font-body)",
                fontSize: "17px",
                color: "#a8bfb0",
                lineHeight: 1.7,
              }}
            >
              Uma abordagem metodológica rigorosa para garantir que o Seed seja construído sobre
              evidências reais e necessidades genuínas.
            </p>
          </div>
        </FadeIn>

        <div style={{ position: "relative" }}>
          <div
            className="timeline-line"
            style={{
              position: "absolute",
              left: "28px",
              top: "24px",
              bottom: "24px",
              width: "1px",
              background: "linear-gradient(to bottom, #4ade80, #2dd4bf, transparent)",
            }}
          />
          <div style={{ display: "flex", flexDirection: "column" }}>
            {STEPS.map((step, i) => (
              <FadeIn key={i} delay={i * 100}>
                <div
                  className="timeline-item"
                  style={{
                    display: "flex",
                    gap: "32px",
                    padding: "24px 0 24px 80px",
                    position: "relative",
                  }}
                >
                  <div
                    className="timeline-dot"
                    style={{
                      position: "absolute",
                      left: "14px",
                      top: "28px",
                      width: "28px",
                      height: "28px",
                      borderRadius: "50%",
                      background: "#0d1117",
                      border: "1.5px solid #4ade80",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <div
                      style={{
                        width: "8px",
                        height: "8px",
                        borderRadius: "50%",
                        background: "#4ade80",
                      }}
                    />
                  </div>
                  <div>
                    <span
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: "11px",
                        color: "#4ade80",
                        letterSpacing: "0.08em",
                      }}
                    >
                      {step.num}
                    </span>
                    <h3
                      style={{
                        fontFamily: "var(--font-body)",
                        fontSize: "20px",
                        fontWeight: 600,
                        color: "#e8f0ea",
                        margin: "6px 0 10px",
                      }}
                    >
                      {step.title}
                    </h3>
                    <p
                      style={{
                        fontFamily: "var(--font-body)",
                        fontSize: "15px",
                        color: "#a8bfb0",
                        lineHeight: 1.7,
                        maxWidth: "540px",
                      }}
                    >
                      {step.desc}
                    </p>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 600px) {
          .timeline-line, .timeline-dot { display: none !important; }
          .timeline-item { padding-left: 0 !important; }
        }
      `}</style>
    </section>
  );
}
