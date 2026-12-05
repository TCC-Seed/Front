import FadeIn from "./ui/FadeIn";

const ITEMS = [
  {
    number: "73%",
    label: "dos estudantes relatam estresse acadêmico elevado",
    source: "OMS, 2023",
  },
  {
    number: "1 em 4",
    label: "universitários apresenta sintomas de ansiedade ou depressão",
    source: "SBPC, 2022",
  },
  { number: "60%", label: "são sedentários durante o período acadêmico", source: "IBGE, 2021" },
];

export default function Stats() {
  return (
    <section
      style={{
        padding: "80px 24px",
        borderTop: "1px solid #2a3540",
        borderBottom: "1px solid #2a3540",
      }}
    >
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <div
          className="stats-grid"
          style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "40px" }}
        >
          {ITEMS.map((item, i) => (
            <FadeIn key={i} delay={i * 120}>
              <div style={{ textAlign: "center", padding: "24px" }}>
                <div
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "clamp(36px, 4.5vw, 60px)",
                    fontWeight: 700,
                    color: "#4ade80",
                    letterSpacing: "-0.03em",
                    marginBottom: "12px",
                  }}
                >
                  {item.number}
                </div>
                <p
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: "15px",
                    color: "#a8bfb0",
                    lineHeight: 1.6,
                    marginBottom: "8px",
                  }}
                >
                  {item.label}
                </p>
                <span
                  style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "#6b8a99" }}
                >
                  {item.source}
                </span>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
      <style>{`@media (max-width: 640px) { .stats-grid { grid-template-columns: 1fr !important; } }`}</style>
    </section>
  );
}
