import { useLocation } from "react-router";
import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Stats from "@/components/Stats";
import Problem from "@/components/Problem";
import Solution from "@/components/Solution";
import Methodology from "@/components/Methodology";
import Team from "@/components/Team";
import Footer from "@/components/Footer";

function veioDaExclusao(estado: unknown) {
  return (
    typeof estado === "object" &&
    estado !== null &&
    (estado as { contaExcluida?: unknown }).contaExcluida === true
  );
}

function FaixaDaContaExcluida() {
  return (
    <output className="fixed top-20 left-1/2 z-40 block w-[min(28rem,calc(100%-2rem))] -translate-x-1/2 rounded-2xl bg-white px-5 py-3 text-center font-semibold text-tinta shadow-lg ring-2 ring-menta-escuro">
      Sua conta foi excluída.
    </output>
  );
}

export default function LandingPage() {
  const { state } = useLocation();
  return (
    <div className="min-h-dvh bg-white font-texto text-tinta">
      <Nav />
      {veioDaExclusao(state) && <FaixaDaContaExcluida />}
      <main>
        <Hero />
        <Stats />
        <Problem />
        <Solution />
        <Methodology />
        <Team />
      </main>
      <Footer />
    </div>
  );
}
