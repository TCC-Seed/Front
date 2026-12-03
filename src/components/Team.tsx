import FadeIn from "./ui/FadeIn";

const TAGS = [
  "Engenharia de Software",
  "Saúde Universitária",
  "Aplicativo Mobile",
  "Dados em Saúde",
];

export default function Team() {
  return (
    <section
      style={{ padding: "80px 24px", background: "#161c24", borderTop: "1px solid #2a3540" }}
    >
      <div style={{ maxWidth: "800px", margin: "0 auto", textAlign: "center" }}>
        <FadeIn>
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
            04 / SOBRE O PROJETO
          </span>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(26px, 4vw, 44px)",
              fontWeight: 600,
              letterSpacing: "-0.02em",
              color: "#e8f0ea",
              lineHeight: 1.15,
              marginBottom: "24px",
            }}
          >
            Trabalho de Conclusão de Curso
          </h2>
          <p
            style={{
              fontFamily: "var(--font-body)",
              fontSize: "17px",
              color: "#a8bfb0",
              lineHeight: 1.75,
              marginBottom: "48px",
            }}
          >
            O Seed nasce como projeto de TCC em Engenharia de Software, com o objetivo de criar uma
            solução tecnológica que auxilie instituições de ensino superior a promoverem saúde e
            bem-estar de forma estruturada e baseada em dados.
          </p>
          <div
            style={{
              display: "inline-flex",
              gap: "12px",
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            {TAGS.map((tag, i) => (
              <span
                key={i}
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "12px",
                  color: "#a8bfb0",
                  background: "#0d1117",
                  border: "1px solid #2a3540",
                  borderRadius: "100px",
                  padding: "6px 14px",
                }}
              >
                {tag}
              </span>
            ))}
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
