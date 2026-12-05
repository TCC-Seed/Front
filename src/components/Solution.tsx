import FadeIn from "./ui/FadeIn";

const FEATURES = [
  {
    icon: "📊",
    title: "Monitoramento de Humor",
    desc: "Registro diário do estado emocional com escalas visuais intuitivas e histórico de evolução.",
  },
  {
    icon: "🌱",
    title: "Acompanhamento de Hábitos",
    desc: "Rastreamento de sono, alimentação, exercícios e métricas de bem-estar de forma simples.",
  },
  {
    icon: "🏥",
    title: "Acesso à Ajuda na IES",
    desc: "Canal direto para serviços de saúde mental e apoio disponíveis na própria instituição.",
  },
  {
    icon: "📈",
    title: "Dados para Políticas",
    desc: "Painéis analíticos anonimizados que auxiliam a IES a direcionar intervenções eficazes.",
  },
  {
    icon: "🔔",
    title: "Notificações Contextuais",
    desc: "Lembretes e dicas de saúde personalizados com base nos hábitos e período acadêmico.",
  },
  {
    icon: "🔒",
    title: "Privacidade por Design",
    desc: "Dados individuais protegidos e anonimizados. O estudante controla o que compartilha.",
  },
];

export default function Solution() {
  return (
    <section id="solucao" style={{ padding: "120px 24px", background: "#161c24" }}>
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
              02 / SOLUÇÃO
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
              Seed: plantando hábitos,{" "}
              <em style={{ fontStyle: "italic", color: "#4ade80" }}>colhendo bem-estar.</em>
            </h2>
            <p
              style={{
                fontFamily: "var(--font-body)",
                fontSize: "17px",
                color: "#a8bfb0",
                lineHeight: 1.7,
              }}
            >
              Um aplicativo mobile pensado para a realidade universitária, que une coleta
              inteligente de dados com ferramentas práticas de promoção à saúde.
            </p>
          </div>
        </FadeIn>

        <div
          className="features-grid"
          style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "20px" }}
        >
          {FEATURES.map((f, i) => (
            <FadeIn key={i} delay={i * 80}>
              <div
                style={{
                  padding: "28px",
                  border: "1px solid #2a3540",
                  borderRadius: "14px",
                  background: "#0d1117",
                  transition: "all 0.3s",
                  height: "100%",
                }}
                onMouseEnter={(e) => {
                  const el = e.currentTarget as HTMLDivElement;
                  el.style.borderColor = "rgba(74,222,128,0.25)";
                  el.style.background = "rgba(74,222,128,0.03)";
                }}
                onMouseLeave={(e) => {
                  const el = e.currentTarget as HTMLDivElement;
                  el.style.borderColor = "#2a3540";
                  el.style.background = "#0d1117";
                }}
              >
                <div style={{ fontSize: "28px", marginBottom: "14px" }}>{f.icon}</div>
                <h3
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: "16px",
                    fontWeight: 600,
                    color: "#e8f0ea",
                    marginBottom: "8px",
                  }}
                >
                  {f.title}
                </h3>
                <p
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: "14px",
                    color: "#a8bfb0",
                    lineHeight: 1.65,
                  }}
                >
                  {f.desc}
                </p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
      <style>{`
        @media (max-width: 900px) { .features-grid { grid-template-columns: repeat(2, 1fr) !important; } }
        @media (max-width: 580px) { .features-grid { grid-template-columns: 1fr !important; } }
      `}</style>
    </section>
  );
}
