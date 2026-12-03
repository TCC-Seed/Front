import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Stats from "@/components/Stats";
import Problem from "@/components/Problem";
import Solution from "@/components/Solution";
import Methodology from "@/components/Methodology";
import Team from "@/components/Team";
import Footer from "@/components/Footer";

export default function LandingPage() {
  return (
    <div style={{ background: "#0d1117", minHeight: "100vh", color: "#e8f0ea" }}>
      <Nav />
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
