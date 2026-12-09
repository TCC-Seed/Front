import { useEffect } from "react";
import { useLocation } from "react-router";
import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Stats from "@/components/Stats";
import Problem from "@/components/Problem";
import Solution from "@/components/Solution";
import Methodology from "@/components/Methodology";
import Team from "@/components/Team";
import Footer from "@/components/Footer";

const FONTES_DA_LANDING =
  "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,600;0,9..144,700;1,9..144,300;1,9..144,400&family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap";

function useFontesDaLanding() {
  useEffect(() => {
    if (document.head.querySelector(`link[href="${FONTES_DA_LANDING}"]`)) return;
    const folha = document.createElement("link");
    folha.rel = "stylesheet";
    folha.href = FONTES_DA_LANDING;
    document.head.append(folha);
  }, []);
}

function veioDaExclusao(estado: unknown) {
  return (
    typeof estado === "object" &&
    estado !== null &&
    (estado as { contaExcluida?: unknown }).contaExcluida === true
  );
}

function FaixaDaContaExcluida() {
  return (
    <output
      style={{
        display: "block",
        position: "fixed",
        top: "76px",
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 40,
        width: "min(28rem, calc(100% - 32px))",
        padding: "12px 20px",
        borderRadius: "12px",
        border: "1px solid #4ade80",
        background: "#161c24",
        color: "#e8f0ea",
        textAlign: "center",
        fontFamily: "var(--font-body)",
        fontWeight: 500,
        boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
      }}
    >
      Sua conta foi excluída.
    </output>
  );
}

export default function LandingPage() {
  useFontesDaLanding();
  const { state } = useLocation();
  return (
    <div data-landing style={{ background: "#0d1117", minHeight: "100vh", color: "#e8f0ea" }}>
      <Nav />
      {veioDaExclusao(state) && <FaixaDaContaExcluida />}
      <Hero />
      <Stats />
      <Problem />
      <Solution />
      <Methodology />
      <Team />
      <Footer />
    </div>
  );
}
