import { Link } from "react-router";
import SeedLogo from "@/components/ui/SeedLogo";

const FOCO = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta";

export default function Footer() {
  return (
    <footer className="bg-menta px-6 py-8 text-tinta">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
        <a href="#sobre" className={`flex items-center gap-2 rounded-full ${FOCO}`}>
          <SeedLogo size={28} />
          <span className="font-marca text-xl">Seed</span>
        </a>
        <div className="flex flex-wrap items-center gap-6">
          <Link
            to="/app"
            className={`rounded font-semibold underline-offset-4 hover:underline ${FOCO}`}
          >
            Entrar
          </Link>
          <span className="text-sm">TCC · Engenharia de Software · 2025</span>
        </div>
      </div>
    </footer>
  );
}
