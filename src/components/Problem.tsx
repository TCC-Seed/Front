import FadeIn from "./ui/FadeIn";

const ITEMS = [
  {
    icon: "🧠",
    title: "Saúde Mental",
    desc: "Ansiedade, depressão e burnout acadêmico são crescentes entre universitários, frequentemente passando sem diagnóstico ou suporte adequado.",
  },
  {
    icon: "🏃",
    title: "Sedentarismo",
    desc: "A rotina acadêmica intensa reduz drasticamente a atividade física, agravando problemas de saúde física e mental.",
  },
  {
    icon: "📚",
    title: "Estresse Acadêmico",
    desc: "Cobranças, prazos e avaliações constantes geram níveis críticos de estresse que impactam desempenho e bem-estar.",
  },
  {
    icon: "🔍",
    title: "Falta de Dados",
    desc: "IES carecem de mecanismos sistemáticos para monitorar a saúde estudantil e direcionar políticas de promoção à saúde.",
  },
];

export default function Problem() {
  return (
    <section id="problema" style={{ padding: "120px 24px" }}>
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
              01 / PROBLEMA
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
              O ambiente universitário tem adoecido seus estudantes.
            </h2>
            <p
              style={{
                fontFamily: "var(--font-body)",
                fontSize: "17px",
                color: "#a8bfb0",
                lineHeight: 1.7,
              }}
            >
              Dados preocupantes evidenciam a necessidade urgente de mecanismos eficazes de
              monitoramento e intervenção nas IES brasileiras.
            </p>
          </div>
        </FadeIn>

        <div
          className="problem-grid"
          style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "24px" }}
        >
          {ITEMS.map((item, i) => (
            <FadeIn key={i} delay={i * 100}>
              <div
                style={{
                  background: "#161c24",
                  border: "1px solid #2a3540",
                  borderRadius: "16px",
                  padding: "32px",
                  transition: "border-color 0.3s, transform 0.3s",
                  cursor: "default",
                }}
                onMouseEnter={(e) => {
                  const el = e.currentTarget as HTMLDivElement;
                  el.style.borderColor = "rgba(74,222,128,0.3)";
                  el.style.transform = "translateY(-4px)";
                }}
                onMouseLeave={(e) => {
                  const el = e.currentTarget as HTMLDivElement;
                  el.style.borderColor = "#2a3540";
                  el.style.transform = "translateY(0)";
                }}
              >
                <div style={{ fontSize: "32px", marginBottom: "16px" }}>{item.icon}</div>
                <h3
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "22px",
                    fontWeight: 600,
                    color: "#e8f0ea",
                    marginBottom: "12px",
                  }}
                >
                  {item.title}
                </h3>
                <p
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: "15px",
                    color: "#a8bfb0",
                    lineHeight: 1.7,
                  }}
                >
                  {item.desc}
                </p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
      <style>{`@media (max-width: 640px) { .problem-grid { grid-template-columns: 1fr !important; } }`}</style>
    </section>
  );
}
