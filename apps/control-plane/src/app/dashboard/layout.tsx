"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";

const navItems = [
  {
    href: "/dashboard",
    icon: "⬛",
    label: "Dashboard",
    emoji: "🏠",
  },
  {
    href: "/dashboard/missions",
    icon: "🚀",
    label: "Missões",
    emoji: "🚀",
  },
  {
    href: "/dashboard/agents",
    icon: "🤖",
    label: "Agentes",
    emoji: "🤖",
  },
  {
    href: "/dashboard/handoffs",
    icon: "🔄",
    label: "Handoffs",
    emoji: "🔄",
  },
  {
    href: "/dashboard/executive",
    icon: "📊",
    label: "Executivo",
    emoji: "📊",
  },
  {
    href: "/dashboard/garage",
    icon: "🔧",
    label: "Garage",
    emoji: "🔧",
  },
  {
    href: "/dashboard/angles",
    icon: "🧬",
    label: "Angles Lab",
    emoji: "🧬",
  },
  {
    href: "/dashboard/settings",
    icon: "⚙️",
    label: "Configurações",
    emoji: "⚙️",
  },
];

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div style={{ display: "flex", minHeight: "100dvh", background: "var(--color-background)" }}>
      {/* Sidebar */}
      <aside
        style={{
          width: "240px",
          minWidth: "240px",
          background: "var(--color-sidebar-bg)",
          display: "flex",
          flexDirection: "column",
          position: "fixed",
          top: 0,
          left: 0,
          height: "100dvh",
          zIndex: 50,
          boxShadow: "4px 0 24px rgba(0,0,0,0.2)",
        }}
      >
        {/* Logo */}
        <div
          style={{
            padding: "1.5rem 1.25rem",
            borderBottom: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <div
              style={{
                width: "36px",
                height: "36px",
                background: "var(--gradient-primary)",
                borderRadius: "8px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 900,
                fontSize: "0.875rem",
                color: "white",
                letterSpacing: "-0.02em",
              }}
            >
              G
            </div>
            <div>
              <div
                style={{
                  color: "white",
                  fontWeight: 700,
                  fontSize: "0.9375rem",
                  lineHeight: 1.2,
                }}
              >
                GMV AI
              </div>
              <div
                style={{
                  color: "rgba(226,227,224,0.5)",
                  fontSize: "0.6875rem",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  fontWeight: 600,
                }}
              >
                CONTROL PLANE
              </div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "0.75rem 0", overflowY: "auto" }}>
          {navItems.map((item) => {
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                  padding: "0.6875rem 1.25rem",
                  margin: "0.125rem 0.5rem",
                  borderRadius: "8px",
                  textDecoration: "none",
                  color: isActive ? "#FF6690" : "rgba(226,227,224,0.65)",
                  fontWeight: isActive ? 600 : 400,
                  fontSize: "0.875rem",
                  background: isActive ? "rgba(255,0,80,0.12)" : "transparent",
                  borderRight: isActive ? "2px solid #FF0050" : "2px solid transparent",
                  transition: "all 0.15s ease",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    (e.currentTarget as HTMLAnchorElement).style.background =
                      "rgba(255,255,255,0.04)";
                    (e.currentTarget as HTMLAnchorElement).style.color =
                      "rgba(226,227,224,0.9)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    (e.currentTarget as HTMLAnchorElement).style.background = "transparent";
                    (e.currentTarget as HTMLAnchorElement).style.color =
                      "rgba(226,227,224,0.65)";
                  }
                }}
              >
                <span style={{ fontSize: "1rem" }}>{item.emoji}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Footer */}
        <div
          style={{
            padding: "1rem 1.25rem",
            borderTop: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <div
              style={{
                width: "32px",
                height: "32px",
                background: "var(--gradient-hero)",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                fontSize: "0.8125rem",
                color: "white",
                flexShrink: 0,
              }}
            >
              VP
            </div>
            <div>
              <div
                style={{
                  color: "rgba(226,227,224,0.9)",
                  fontWeight: 600,
                  fontSize: "0.8125rem",
                }}
              >
                Vitor Perin
              </div>
              <div
                style={{
                  color: "rgba(226,227,224,0.4)",
                  fontSize: "0.6875rem",
                  letterSpacing: "0.04em",
                  textTransform: "uppercase",
                }}
              >
                FOUNDER
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main area */}
      <div style={{ marginLeft: "240px", flex: 1, display: "flex", flexDirection: "column" }}>
        {/* Top bar */}
        <header
          style={{
            height: "64px",
            background: "var(--color-surface)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 1.5rem",
            boxShadow: "0 1px 0 var(--color-surface-high)",
            position: "sticky",
            top: 0,
            zIndex: 40,
          }}
        >
          {/* Search */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                background: "var(--color-surface-low)",
                borderRadius: "8px",
                padding: "0.5rem 0.875rem",
                minWidth: "260px",
              }}
            >
              <span style={{ color: "var(--color-outline)", fontSize: "0.875rem" }}>🔍</span>
              <input
                placeholder="Buscar missões, agentes..."
                style={{
                  background: "transparent",
                  border: "none",
                  outline: "none",
                  fontSize: "0.875rem",
                  color: "var(--color-on-surface)",
                  width: "100%",
                }}
              />
            </div>
          </div>

          {/* Right actions */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            {/* Notification bell */}
            <button
              style={{
                position: "relative",
                width: "40px",
                height: "40px",
                background: "var(--color-surface-low)",
                borderRadius: "8px",
                border: "none",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1.0625rem",
                transition: "background 0.15s ease",
              }}
            >
              🔔
              <span
                style={{
                  position: "absolute",
                  top: "6px",
                  right: "6px",
                  width: "8px",
                  height: "8px",
                  background: "var(--color-primary)",
                  borderRadius: "50%",
                  border: "2px solid var(--color-surface)",
                }}
              />
            </button>

            {/* Avatar */}
            <div
              style={{
                width: "36px",
                height: "36px",
                background: "var(--gradient-hero)",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                fontSize: "0.8125rem",
                color: "white",
                cursor: "pointer",
              }}
            >
              VP
            </div>
          </div>
        </header>

        {/* Page content */}
        <main
          style={{
            flex: 1,
            padding: "1.75rem 1.75rem",
            overflowY: "auto",
          }}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
