import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import SeedLogo from "@/components/ui/SeedLogo";

const NAV_LINKS = [
  { href: "#sobre", label: "Sobre" },
  { href: "#problema", label: "Problema" },
  { href: "#solucao", label: "Solução" },
  { href: "#metodologia", label: "Metodologia" },
];

const FOCO = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta";

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const fundo = scrolled || open ? "bg-white/95 shadow-sm backdrop-blur" : "bg-transparent";

  return (
    <header
      data-rolado={scrolled || undefined}
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${fundo}`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <a href="#sobre" className={`flex items-center gap-2 rounded-full ${FOCO}`}>
          <SeedLogo size={32} />
          <span className="font-marca text-2xl text-tinta">Seed</span>
        </a>

        <nav className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className={`rounded font-semibold text-tinta/80 hover:text-menta-escuro ${FOCO}`}
            >
              {l.label}
            </a>
          ))}
          <Link
            to="/app"
            className={`rounded-full bg-tinta px-5 py-2 font-semibold text-white hover:bg-tinta/85 ${FOCO}`}
          >
            Entrar
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label="Menu"
          aria-expanded={open}
          className={`grid size-11 place-items-center rounded-full text-tinta md:hidden ${FOCO}`}
        >
          {open ? <X aria-hidden className="size-6" /> : <Menu aria-hidden className="size-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-tinta/10 bg-white px-6 pt-2 pb-6 md:hidden">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className={`block border-b border-tinta/10 py-3 text-lg font-semibold text-tinta ${FOCO}`}
            >
              {l.label}
            </a>
          ))}
          <Link
            to="/app"
            className={`mt-4 block rounded-full bg-tinta py-3 text-center font-semibold text-white ${FOCO}`}
          >
            Entrar
          </Link>
        </div>
      )}
    </header>
  );
}
