import { useState } from "react";
import SeedLogo from "@/components/ui/SeedLogo";

type Page = "home" | "login";
type Tab = "login" | "register";

export default function LoginForm({ onNavigate }: { onNavigate: (p: Page) => void }) {
  const [tab, setTab] = useState<Tab>("login");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", institution: "" });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1400));
    setLoading(false);
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    background: "#1e2730",
    border: "1px solid #2a3540",
    borderRadius: "10px",
    padding: "14px 16px",
    fontFamily: "var(--font-body)",
    fontSize: "15px",
    color: "#e8f0ea",
    outline: "none",
    transition: "border-color 0.2s",
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0d1117", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: "30%", left: "50%", transform: "translate(-50%, -50%)", width: "600px", height: "600px", background: "radial-gradient(circle, rgba(74,222,128,0.07) 0%, transparent 70%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(74,222,128,0.025) 1px, transparent 1px)", backgroundSize: "40px 40px", pointerEvents: "none" }} />

      <div style={{ width: "100%", maxWidth: "440px", position: "relative", zIndex: 1 }}>
        <button
          onClick={() => { onNavigate("home"); window.scrollTo(0, 0); }}
          style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontFamily: "var(--font-mono)", fontSize: "12px", color: "#6b8a99", background: "none", border: "none", cursor: "pointer", marginBottom: "32px", letterSpacing: "0.06em", transition: "color 0.2s", padding: 0 }}
          onMouseEnter={(e) => (e.currentTarget.style.color = "#4ade80")}
          onMouseLeave={(e) => (e.currentTarget.style.color = "#6b8a99")}
        >← Voltar ao início</button>

        <div style={{ background: "#161c24", border: "1px solid #2a3540", borderRadius: "20px", padding: "clamp(28px, 5vw, 40px)", boxShadow: "0 0 60px rgba(0,0,0,0.4)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "28px" }}>
            <SeedLogo size={36} />
            <span style={{ fontFamily: "var(--font-display)", fontSize: "24px", fontWeight: 600, color: "#e8f0ea", letterSpacing: "-0.02em" }}>seed</span>
          </div>

          {/* Tabs */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px", marginBottom: "32px", background: "#1e2730", borderRadius: "10px", padding: "4px" }}>
            {(["login", "register"] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                style={{ padding: "10px", borderRadius: "8px", cursor: "pointer", fontFamily: "var(--font-body)", fontSize: "14px", fontWeight: 500, background: tab === t ? "#0d1117" : "transparent", color: tab === t ? "#e8f0ea" : "#6b8a99", border: tab === t ? "1px solid #2a3540" : "1px solid transparent", transition: "all 0.2s" }}
              >{t === "login" ? "Entrar" : "Cadastrar"}</button>
            ))}
          </div>

          <h1 style={{ fontFamily: "var(--font-display)", fontSize: "28px", fontWeight: 600, color: "#e8f0ea", letterSpacing: "-0.02em", marginBottom: "8px" }}>
            {tab === "login" ? "Bem-vindo de volta." : "Criar conta."}
          </h1>
          <p style={{ fontFamily: "var(--font-body)", fontSize: "14px", color: "#6b8a99", marginBottom: "28px", lineHeight: 1.5 }}>
            {tab === "login" ? "Acesse sua conta e acompanhe seu bem-estar." : "Comece a monitorar sua saúde universitária."}
          </p>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {tab === "register" && (
              <div>
                <label style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "#6b8a99", letterSpacing: "0.08em", display: "block", marginBottom: "8px" }}>NOME COMPLETO</label>
                <input name="name" type="text" placeholder="Seu nome completo" value={form.name} onChange={handleChange} required style={inputStyle} onFocus={(e) => (e.target.style.borderColor = "#4ade80")} onBlur={(e) => (e.target.style.borderColor = "#2a3540")} />
              </div>
            )}

            <div>
              <label style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "#6b8a99", letterSpacing: "0.08em", display: "block", marginBottom: "8px" }}>E-MAIL</label>
              <input name="email" type="email" placeholder="seu@email.com" value={form.email} onChange={handleChange} required style={inputStyle} onFocus={(e) => (e.target.style.borderColor = "#4ade80")} onBlur={(e) => (e.target.style.borderColor = "#2a3540")} />
            </div>

            {tab === "register" && (
              <div>
                <label style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "#6b8a99", letterSpacing: "0.08em", display: "block", marginBottom: "8px" }}>INSTITUIÇÃO</label>
                <select name="institution" value={form.institution} onChange={handleChange} required style={{ ...inputStyle, backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%236b8a99' stroke-width='1.5' fill='none'/%3E%3C/svg%3E\")", backgroundRepeat: "no-repeat", backgroundPosition: "right 14px center", paddingRight: "40px", appearance: "none" }} onFocus={(e) => (e.target.style.borderColor = "#4ade80")} onBlur={(e) => (e.target.style.borderColor = "#2a3540")}>
                  <option value="">Selecione sua instituição...</option>
                  <option value="usp">Universidade de São Paulo (USP)</option>
                  <option value="unicamp">UNICAMP</option>
                  <option value="ufrj">UFRJ</option>
                  <option value="ufsc">UFSC</option>
                  <option value="ufmg">UFMG</option>
                  <option value="outra">Outra</option>
                </select>
              </div>
            )}

            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                <label style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "#6b8a99", letterSpacing: "0.08em" }}>SENHA</label>
                {tab === "login" && <a href="#" onClick={(e) => e.preventDefault()} style={{ fontFamily: "var(--font-body)", fontSize: "12px", color: "#4ade80", textDecoration: "none" }}>Esqueceu?</a>}
              </div>
              <div style={{ position: "relative" }}>
                <input name="password" type={showPass ? "text" : "password"} placeholder="••••••••" value={form.password} onChange={handleChange} required minLength={8} style={{ ...inputStyle, paddingRight: "48px" }} onFocus={(e) => (e.target.style.borderColor = "#4ade80")} onBlur={(e) => (e.target.style.borderColor = "#2a3540")} />
                <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: "absolute", right: "14px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#6b8a99", fontSize: "18px", lineHeight: 1, padding: 0 }} aria-label="Mostrar senha">
                  {showPass ? "🙈" : "👁"}
                </button>
              </div>
            </div>

            {tab === "register" && (
              <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                <input type="checkbox" id="terms" required style={{ marginTop: "3px", accentColor: "#4ade80", width: "16px", height: "16px", flexShrink: 0 } as React.CSSProperties} />
                <label htmlFor="terms" style={{ fontFamily: "var(--font-body)", fontSize: "13px", color: "#6b8a99", lineHeight: 1.5, cursor: "pointer" }}>
                  Concordo com os <a href="#" style={{ color: "#4ade80" }}>Termos de Uso</a> e a <a href="#" style={{ color: "#4ade80" }}>Política de Privacidade</a>.
                </label>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{ marginTop: "8px", width: "100%", padding: "15px", background: "#4ade80", border: "none", borderRadius: "10px", fontFamily: "var(--font-body)", fontWeight: 500, fontSize: "15px", color: "#0d1117", cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.8 : 1, transition: "all 0.2s", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}
              onMouseEnter={(e) => { if (!loading) e.currentTarget.style.background = "#22c55e"; }}
              onMouseLeave={(e) => { if (!loading) e.currentTarget.style.background = "#4ade80"; }}
            >
              {loading ? <><Spinner />{tab === "login" ? "Entrando..." : "Criando conta..."}</> : (tab === "login" ? "Entrar na plataforma" : "Criar minha conta")}
            </button>
          </form>

          <div style={{ display: "flex", alignItems: "center", gap: "16px", margin: "24px 0" }}>
            <div style={{ flex: 1, height: "1px", background: "#2a3540" }} />
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "#6b8a99" }}>ou</span>
            <div style={{ flex: 1, height: "1px", background: "#2a3540" }} />
          </div>

          <p style={{ textAlign: "center", fontFamily: "var(--font-body)", fontSize: "14px", color: "#6b8a99" }}>
            {tab === "login" ? "Ainda não tem conta? " : "Já tem uma conta? "}
            <button onClick={() => setTab(tab === "login" ? "register" : "login")} style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "var(--font-body)", fontSize: "14px", color: "#4ade80", padding: 0 }}>
              {tab === "login" ? "Cadastre-se" : "Entrar"}
            </button>
          </p>
        </div>

        <p style={{ textAlign: "center", fontFamily: "var(--font-mono)", fontSize: "11px", color: "#6b8a99", marginTop: "24px", lineHeight: 1.5 }}>
          🔒 Seus dados são protegidos e anonimizados.
        </p>
      </div>
    </div>
  );
}

function Spinner() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ animation: "spin 0.8s linear infinite" }}>
      <circle cx="8" cy="8" r="6" stroke="rgba(13,17,23,0.3)" strokeWidth="2" />
      <path d="M8 2 A6 6 0 0 1 14 8" stroke="#0d1117" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
