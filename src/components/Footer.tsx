import SeedLogo from "@/components/ui/SeedLogo";

type Page = "home" | "login";

export default function Footer({ onNavigate }: { onNavigate: (p: Page) => void }) {
  return (
    <footer style={{ borderTop: "1px solid #2a3540", padding: "32px 24px" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "16px" }}>
        <a
          href="#"
          onClick={(e) => { e.preventDefault(); onNavigate("home"); window.scrollTo(0, 0); }}
          style={{ display: "flex", alignItems: "center", gap: "10px", textDecoration: "none" }}
        >
          <SeedLogo size={24} />
          <span style={{ fontFamily: "var(--font-display)", fontSize: "16px", color: "#6b8a99" }}>seed</span>
        </a>
        <div style={{ display: "flex", alignItems: "center", gap: "24px", flexWrap: "wrap" }}>
          <a
            href="#/login"
            onClick={(e) => { e.preventDefault(); onNavigate("login"); window.scrollTo(0, 0); }}
            style={{ fontFamily: "var(--font-body)", fontSize: "13px", color: "#6b8a99", textDecoration: "none", transition: "color 0.2s" }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "#a8bfb0")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "#6b8a99")}
          >Entrar</a>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "12px", color: "#6b8a99" }}>TCC · Engenharia de Software · 2025</span>
        </div>
      </div>
    </footer>
  );
}
