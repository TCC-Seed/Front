import { Link } from "react-router";
import { useEffect, useState } from "react";
import SeedLogo from "@/components/ui/SeedLogo";

const NAV_LINKS = [
  { href: "#sobre", label: "Sobre" },
  { href: "#problema", label: "Problema" },
  { href: "#solucao", label: "Solução" },
  { href: "#metodologia", label: "Metodologia" },
];

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <header
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        background: scrolled ? "rgba(13,17,23,0.92)" : "transparent",
        backdropFilter: scrolled ? "blur(12px)" : "none",
        borderBottom: scrolled ? "1px solid #2a3540" : "1px solid transparent",
        transition: "all 0.4s ease",
      }}
    >
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "0 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: "64px",
        }}
      >
        <a
          href="#sobre"
          style={{ display: "flex", alignItems: "center", gap: "10px", textDecoration: "none" }}
        >
          <SeedLogo size={32} />
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "22px",
              fontWeight: 600,
              color: "#e8f0ea",
              letterSpacing: "-0.02em",
            }}
          >
            seed
          </span>
        </a>

        <nav style={{ display: "flex", gap: "32px", alignItems: "center" }} className="nav-desktop">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              style={{
                fontFamily: "var(--font-body)",
                fontSize: "14px",
                color: "#a8bfb0",
                textDecoration: "none",
                letterSpacing: "0.02em",
                transition: "color 0.2s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#4ade80")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "#a8bfb0")}
            >
              {l.label}
            </a>
          ))}
          <Link
            to="/app"
            style={{
              fontFamily: "var(--font-body)",
              fontSize: "13px",
              fontWeight: 500,
              color: "#0d1117",
              background: "#4ade80",
              padding: "8px 20px",
              borderRadius: "6px",
              textDecoration: "none",
              transition: "background 0.2s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "#22c55e")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "#4ade80")}
          >
            Entrar
          </Link>
        </nav>

        <button
          onClick={() => setOpen(!open)}
          style={{
            display: "none",
            background: "none",
            border: "none",
            cursor: "pointer",
            padding: "8px",
          }}
          className="nav-mobile-btn"
          aria-label="Menu"
        >
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                width: 22,
                height: 2,
                background: "#e8f0ea",
                marginBottom: i < 2 ? 5 : 0,
                transition: "all 0.3s",
                transform:
                  open && i === 0
                    ? "rotate(45deg) translateY(7px)"
                    : open && i === 2
                      ? "rotate(-45deg) translateY(-7px)"
                      : "none",
                opacity: open && i === 1 ? 0 : 1,
              }}
            />
          ))}
        </button>
      </div>

      {open && (
        <div
          style={{
            background: "#161c24",
            borderTop: "1px solid #2a3540",
            padding: "16px 24px 24px",
          }}
        >
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              style={{
                display: "block",
                padding: "12px 0",
                fontFamily: "var(--font-body)",
                fontSize: "16px",
                color: "#a8bfb0",
                textDecoration: "none",
                borderBottom: "1px solid #2a3540",
              }}
            >
              {l.label}
            </a>
          ))}
          <Link
            to="/app"
            style={{
              display: "block",
              marginTop: "16px",
              textAlign: "center",
              fontFamily: "var(--font-body)",
              fontWeight: 500,
              fontSize: "15px",
              color: "#0d1117",
              background: "#4ade80",
              padding: "12px",
              borderRadius: "8px",
              textDecoration: "none",
            }}
          >
            Entrar
          </Link>
        </div>
      )}

      <style>{`
        @media (max-width: 768px) { .nav-desktop { display: none !important; } .nav-mobile-btn { display: block !important; } }
      `}</style>
    </header>
  );
}
