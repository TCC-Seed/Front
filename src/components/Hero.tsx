import { Link } from "react-router";
import FadeIn from "@/components/ui/FadeIn";
import PhoneMockup from "@/components/ui/PhoneMockup";

export default function Hero() {
  return (
    <section
      id="sobre"
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden",
        padding: "100px 24px 80px",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: "20%",
          left: "50%",
          transform: "translateX(-50%)",
          width: "700px",
          height: "700px",
          background: "radial-gradient(circle, rgba(74,222,128,0.08) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: "radial-gradient(rgba(74,222,128,0.03) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
          pointerEvents: "none",
        }}
      />

      <div style={{ maxWidth: "1200px", margin: "0 auto", width: "100%", position: "relative" }}>
        <div
          className="hero-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "64px",
            alignItems: "center",
          }}
        >
          <div>
            <FadeIn delay={0}>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  background: "rgba(74,222,128,0.08)",
                  border: "1px solid rgba(74,222,128,0.2)",
                  borderRadius: "100px",
                  padding: "6px 14px",
                  marginBottom: "28px",
                }}
              >
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: "50%",
                    background: "#4ade80",
                    display: "inline-block",
                    animation: "pulse-dot 2s infinite",
                  }}
                />
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "12px",
                    color: "#4ade80",
                    letterSpacing: "0.08em",
                  }}
                >
                  TCC — Engenharia de Software
                </span>
              </div>
            </FadeIn>
            <FadeIn delay={100}>
              <h1
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "clamp(44px, 6.5vw, 80px)",
                  fontWeight: 700,
                  lineHeight: 1.05,
                  letterSpacing: "-0.03em",
                  color: "#e8f0ea",
                  marginBottom: "24px",
                }}
              >
                Saúde que
                <br />
                <em style={{ fontStyle: "italic", color: "#4ade80" }}>germina</em>
                <br />
                no campus.
              </h1>
            </FadeIn>
            <FadeIn delay={200}>
              <p
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: "18px",
                  lineHeight: 1.75,
                  color: "#a8bfb0",
                  marginBottom: "40px",
                  maxWidth: "480px",
                }}
              >
                Um aplicativo mobile desenvolvido para monitorar humor, hábitos e bem-estar de
                estudantes em instituições de ensino superior.
              </p>
            </FadeIn>
            <FadeIn delay={300}>
              <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
                <a
                  href="#solucao"
                  style={{
                    fontFamily: "var(--font-body)",
                    fontWeight: 500,
                    fontSize: "15px",
                    color: "#0d1117",
                    background: "#4ade80",
                    padding: "14px 28px",
                    borderRadius: "8px",
                    textDecoration: "none",
                    transition: "all 0.2s",
                    display: "inline-block",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "#22c55e";
                    e.currentTarget.style.transform = "translateY(-2px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "#4ade80";
                    e.currentTarget.style.transform = "translateY(0)";
                  }}
                >
                  Conhecer o app
                </a>
                <Link
                  to="/app"
                  style={{
                    fontFamily: "var(--font-body)",
                    fontWeight: 400,
                    fontSize: "15px",
                    color: "#a8bfb0",
                    background: "transparent",
                    border: "1px solid #2a3540",
                    padding: "14px 28px",
                    borderRadius: "8px",
                    textDecoration: "none",
                    transition: "all 0.2s",
                    display: "inline-block",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = "#4ade80";
                    e.currentTarget.style.color = "#e8f0ea";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "#2a3540";
                    e.currentTarget.style.color = "#a8bfb0";
                  }}
                >
                  Acessar plataforma →
                </Link>
              </div>
            </FadeIn>
          </div>
          <FadeIn delay={200} className="hero-phone">
            <PhoneMockup />
          </FadeIn>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          bottom: "32px",
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "8px",
        }}
      >
        <span
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "11px",
            color: "#6b8a99",
            letterSpacing: "0.1em",
          }}
        >
          SCROLL
        </span>
        <div
          style={{
            width: 1,
            height: "36px",
            background: "linear-gradient(to bottom, #6b8a99, transparent)",
          }}
        />
      </div>

      <style>{`
        @media (max-width: 768px) { .hero-grid { grid-template-columns: 1fr !important; } .hero-phone { display: none !important; } }
      `}</style>
    </section>
  );
}
