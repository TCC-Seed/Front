import { Link } from "react-router";
import FadeIn from "@/components/ui/FadeIn";
import PhoneMockup from "@/components/ui/PhoneMockup";

const FOCO = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta";

export default function Hero() {
  return (
    <section id="sobre" className="scroll-mt-16 bg-white text-tinta">
      <div className="bg-menta px-6 pt-28 pb-12 md:pt-36 md:pb-16">
        <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2 md:gap-16">
          <div>
            <FadeIn>
              <span className="mb-6 inline-block rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-menta-escuro">
                TCC — Engenharia de Software
              </span>
            </FadeIn>
            <FadeIn delay={100}>
              <h1 className="mb-6 font-titulo text-5xl leading-[1.05] font-bold md:text-7xl">
                Saúde que
                <br />
                <span className="rounded-2xl bg-white px-3 text-menta-escuro">germina</span>
                <br />
                no campus.
              </h1>
            </FadeIn>
            <FadeIn delay={200}>
              <p className="mb-10 max-w-md text-lg leading-relaxed">
                Um aplicativo mobile desenvolvido para monitorar humor, hábitos e bem-estar de
                estudantes em instituições de ensino superior.
              </p>
            </FadeIn>
            <FadeIn delay={300}>
              <div className="flex flex-wrap gap-4">
                <a
                  href="#solucao"
                  className={`rounded-full bg-tinta px-7 py-3.5 font-semibold text-white transition hover:-translate-y-0.5 hover:bg-tinta/85 ${FOCO}`}
                >
                  Conhecer o app
                </a>
                <Link
                  to="/app"
                  className={`rounded-full bg-white px-7 py-3.5 font-semibold text-tinta transition hover:-translate-y-0.5 hover:bg-white/85 ${FOCO}`}
                >
                  Acessar plataforma →
                </Link>
              </div>
            </FadeIn>
          </div>
          <FadeIn delay={200}>
            <PhoneMockup />
          </FadeIn>
        </div>
      </div>
      <svg
        aria-hidden
        viewBox="0 0 400 40"
        preserveAspectRatio="none"
        className="block h-12 w-full text-menta md:h-20"
      >
        <path d="M0 0H400V14Q220 56 0 10Z" fill="currentColor" />
      </svg>
    </section>
  );
}
