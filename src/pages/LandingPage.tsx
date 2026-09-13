import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Stats from "@/components/Stats";
import Problem from "@/components/Problem";
import Solution from "@/components/Solution";
import Methodology from "@/components/Methodology";
import Team from "@/components/Team";
import Footer from "@/components/Footer";

type Page = "home" | "login";

export default function LandingPage({ onNavigate }: { onNavigate: (p: Page) => void }) {
  return (
    <>
      <Nav onNavigate={onNavigate} />
      <Hero onNavigate={onNavigate} />
      <Stats />
      <Problem />
      <Solution />
      <Methodology />
      <Team />
      <Footer onNavigate={onNavigate} />
    </>
  );
}
