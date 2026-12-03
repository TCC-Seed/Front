import SeedLogo from "./SeedLogo";

const STATS = [
  { label: "Humor", value: 82, color: "#4ade80" },
  { label: "Sono", value: 67, color: "#2dd4bf" },
  { label: "Atividade", value: 54, color: "#a78bfa" },
];

const MOODS = ["😔", "😐", "🙂", "😊", "😄"];

export default function PhoneMockup() {
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          width: "260px",
          background: "#161c24",
          border: "1.5px solid #2a3540",
          borderRadius: "36px",
          padding: "24px 20px",
          boxShadow: "0 0 80px rgba(74,222,128,0.1), 0 40px 80px rgba(0,0,0,0.5)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "center", marginBottom: "20px" }}>
          <div
            style={{ width: "60px", height: "6px", background: "#2a3540", borderRadius: "3px" }}
          />
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px" }}>
          <SeedLogo size={28} />
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "16px",
              color: "#e8f0ea",
              fontWeight: 600,
            }}
          >
            seed
          </span>
          <span
            style={{
              marginLeft: "auto",
              fontFamily: "var(--font-mono)",
              fontSize: "11px",
              color: "#4ade80",
            }}
          >
            online
          </span>
        </div>

        <div
          style={{
            background: "rgba(74,222,128,0.06)",
            border: "1px solid rgba(74,222,128,0.12)",
            borderRadius: "12px",
            padding: "16px",
            marginBottom: "16px",
          }}
        >
          <p
            style={{
              fontFamily: "var(--font-body)",
              fontSize: "11px",
              color: "#6b8a99",
              marginBottom: "10px",
            }}
          >
            Como você está hoje?
          </p>
          <div style={{ display: "flex", gap: "8px" }}>
            {MOODS.map((emoji, i) => (
              <div
                key={i}
                style={{
                  flex: 1,
                  background: i === 3 ? "rgba(74,222,128,0.2)" : "rgba(255,255,255,0.04)",
                  borderRadius: "8px",
                  height: "36px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "16px",
                  border: i === 3 ? "1px solid rgba(74,222,128,0.3)" : "1px solid transparent",
                }}
              >
                {emoji}
              </div>
            ))}
          </div>
        </div>

        <p
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "10px",
            color: "#6b8a99",
            marginBottom: "10px",
            letterSpacing: "0.06em",
          }}
        >
          HOJE — BEM-ESTAR
        </p>

        {STATS.map((s) => (
          <div key={s.label} style={{ marginBottom: "10px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
              <span style={{ fontFamily: "var(--font-body)", fontSize: "12px", color: "#a8bfb0" }}>
                {s.label}
              </span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: s.color }}>
                {s.value}%
              </span>
            </div>
            <div
              style={{
                height: "4px",
                background: "#2a3540",
                borderRadius: "2px",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${s.value}%`,
                  height: "100%",
                  background: s.color,
                  borderRadius: "2px",
                }}
              />
            </div>
          </div>
        ))}

        <div
          style={{
            marginTop: "16px",
            background: "rgba(45,212,191,0.06)",
            border: "1px solid rgba(45,212,191,0.15)",
            borderRadius: "10px",
            padding: "12px",
          }}
        >
          <p
            style={{
              fontFamily: "var(--font-body)",
              fontSize: "11px",
              color: "#2dd4bf",
              marginBottom: "4px",
              fontWeight: 500,
            }}
          >
            💡 Dica do dia
          </p>
          <p
            style={{
              fontFamily: "var(--font-body)",
              fontSize: "11px",
              color: "#a8bfb0",
              lineHeight: 1.5,
            }}
          >
            Faça uma pausa de 5 min entre estudos para respirar.
          </p>
        </div>
      </div>
    </div>
  );
}
