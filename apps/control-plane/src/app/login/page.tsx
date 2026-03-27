"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      router.push("/dashboard");
    }, 800);
  };

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100dvh",
        fontFamily: "var(--font-inter, Inter, sans-serif)",
      }}
    >
      {/* ── LEFT PANEL ── */}
      <div
        style={{
          flex: 1,
          background: "linear-gradient(135deg, #0A0A0C 0%, #141416 50%, #1A1015 100%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "3rem",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Animated gradient mesh */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse 60% 50% at 30% 40%, rgba(255,0,80,0.15) 0%, transparent 60%), radial-gradient(ellipse 60% 50% at 70% 60%, rgba(0,242,254,0.1) 0%, transparent 60%)",
            pointerEvents: "none",
          }}
        />

        {/* Logo */}
        <div style={{ marginBottom: "2rem", position: "relative", textAlign: "center" }}>
          <div
            style={{
              width: "72px",
              height: "72px",
              background: "linear-gradient(135deg, #BA0038, #E80048)",
              borderRadius: "16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 900,
              fontSize: "2rem",
              color: "white",
              margin: "0 auto 1.25rem",
              boxShadow: "0 16px 48px rgba(255,0,80,0.3)",
            }}
          >
            G
          </div>
          <h1
            style={{
              color: "white",
              fontWeight: 700,
              fontSize: "1.375rem",
              letterSpacing: "-0.01em",
              marginBottom: "0.375rem",
            }}
          >
            Sistema Operacional AI-First
          </h1>
          <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.875rem" }}>
            O futuro da operação empresarial
          </p>
        </div>

        {/* Metric bubbles */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "0.75rem",
            position: "relative",
          }}
        >
          {[
            { label: "SISTEMA ATIVO", value: "12 Agentes Ativos", icon: "🤖" },
            { label: "PERFORMANCE", value: "87% Uptime", icon: "⚡" },
            { label: "EXECUÇÃO", value: "23 Missões", icon: "🚀" },
          ].map((m) => (
            <div
              key={m.label}
              style={{
                background: "rgba(255,255,255,0.05)",
                backdropFilter: "blur(24px)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: "12px",
                padding: "0.875rem 1.25rem",
                display: "flex",
                alignItems: "center",
                gap: "0.875rem",
                minWidth: "260px",
              }}
            >
              <span style={{ fontSize: "1.25rem" }}>{m.icon}</span>
              <div>
                <div
                  style={{
                    color: "rgba(255,255,255,0.4)",
                    fontSize: "0.625rem",
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    marginBottom: "0.125rem",
                  }}
                >
                  {m.label}
                </div>
                <div style={{ color: "white", fontWeight: 600, fontSize: "0.9375rem" }}>
                  {m.value}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── RIGHT PANEL ── */}
      <div
        style={{
          flex: 1,
          background: "#FFFFFF",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "3rem",
          maxWidth: "560px",
        }}
      >
        <div style={{ width: "100%", maxWidth: "420px" }}>
          <h2
            style={{
              fontSize: "2rem",
              fontWeight: 900,
              color: "#1A1C1B",
              letterSpacing: "-0.02em",
              marginBottom: "0.5rem",
            }}
          >
            Bem-vindo de volta
          </h2>
          <p style={{ color: "#5E3E40", fontSize: "0.9375rem", marginBottom: "2.25rem" }}>
            Acesse o painel de controle da GMV AI Company
          </p>

          <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {/* Email */}
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "#5E3E40",
                  marginBottom: "0.5rem",
                }}
              >
                Email
              </label>
              <input
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{
                  width: "100%",
                  background: "#F4F4F1",
                  border: "none",
                  borderRadius: "8px",
                  padding: "0.875rem 1rem",
                  fontSize: "0.9375rem",
                  color: "#1A1C1B",
                  outline: "none",
                  transition: "background 0.15s ease, box-shadow 0.15s ease",
                }}
                onFocus={(e) => {
                  e.target.style.boxShadow = "0 0 0 2px #00696F";
                  e.target.style.background = "#EEEEEB";
                }}
                onBlur={(e) => {
                  e.target.style.boxShadow = "none";
                  e.target.style.background = "#F4F4F1";
                }}
              />
            </div>

            {/* Password */}
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "#5E3E40",
                  marginBottom: "0.5rem",
                }}
              >
                Senha
              </label>
              <div style={{ position: "relative" }}>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  style={{
                    width: "100%",
                    background: "#F4F4F1",
                    border: "none",
                    borderRadius: "8px",
                    padding: "0.875rem 3rem 0.875rem 1rem",
                    fontSize: "0.9375rem",
                    color: "#1A1C1B",
                    outline: "none",
                    transition: "background 0.15s ease, box-shadow 0.15s ease",
                  }}
                  onFocus={(e) => {
                    e.target.style.boxShadow = "0 0 0 2px #00696F";
                    e.target.style.background = "#EEEEEB";
                  }}
                  onBlur={(e) => {
                    e.target.style.boxShadow = "none";
                    e.target.style.background = "#F4F4F1";
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: "absolute",
                    right: "0.875rem",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "1rem",
                    padding: 0,
                  }}
                >
                  {showPassword ? "🫣" : "👁"}
                </button>
              </div>
            </div>

            {/* Remember me + Forgot */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  fontSize: "0.875rem",
                  color: "#5E3E40",
                  cursor: "pointer",
                }}
              >
                <input type="checkbox" style={{ accentColor: "#BA0038", width: "16px", height: "16px" }} />
                Lembrar-me
              </label>
              <Link
                href="/forgot-password"
                style={{
                  fontSize: "0.875rem",
                  color: "#BA0038",
                  fontWeight: 600,
                  textDecoration: "none",
                }}
              >
                Esqueceu a senha?
              </Link>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                background: loading ? "#E8E8E5" : "linear-gradient(135deg, #BA0038, #E80048)",
                color: loading ? "#5E3E40" : "white",
                border: "none",
                borderRadius: "8px",
                padding: "0.9375rem",
                fontWeight: 700,
                fontSize: "0.9375rem",
                cursor: loading ? "not-allowed" : "pointer",
                transition: "box-shadow 0.2s ease, transform 0.15s ease",
                letterSpacing: "-0.01em",
              }}
              onMouseEnter={(e) => {
                if (!loading) {
                  (e.currentTarget as HTMLButtonElement).style.boxShadow =
                    "0 8px 32px rgba(0,0,0,0.12)";
                  (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-1px)";
                }
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.boxShadow = "none";
                (e.currentTarget as HTMLButtonElement).style.transform = "none";
              }}
            >
              {loading ? "Entrando..." : "Entrar →"}
            </button>

            {/* Divider */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "1rem",
                color: "#936E6F",
                fontSize: "0.8125rem",
              }}
            >
              <div style={{ flex: 1, height: "1px", background: "#E2E3E0" }} />
              ou
              <div style={{ flex: 1, height: "1px", background: "#E2E3E0" }} />
            </div>

            {/* Google */}
            <button
              type="button"
              style={{
                width: "100%",
                background: "#F4F4F1",
                color: "#1A1C1B",
                border: "none",
                borderRadius: "8px",
                padding: "0.875rem",
                fontWeight: 600,
                fontSize: "0.9375rem",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.625rem",
                transition: "background 0.15s ease",
              }}
              onMouseEnter={(e) =>
                ((e.currentTarget as HTMLButtonElement).style.background = "#E8E8E5")
              }
              onMouseLeave={(e) =>
                ((e.currentTarget as HTMLButtonElement).style.background = "#F4F4F1")
              }
            >
              <span>G</span>
              Entrar com Google
            </button>
          </form>

          {/* Footer */}
          <p
            style={{
              marginTop: "2rem",
              textAlign: "center",
              color: "#936E6F",
              fontSize: "0.8125rem",
            }}
          >
            © 2026 GMV AI Company
          </p>
        </div>
      </div>
    </div>
  );
}
