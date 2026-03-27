"use client";

import type { Agent, ActorType } from "@/lib/api";

interface Props {
  agents: Agent[];
}

const ACTOR_COLORS: Record<ActorType, string> = {
  founder: "#BA0038",
  ceo: "#BA0038",
  c_level: "#B55000",
  specialist: "#00696F",
  worker: "#5E3E40",
  human_operator: "#006B33",
  system: "#785000",
};

const ACTOR_LABELS: Record<ActorType, string> = {
  founder: "Founder",
  ceo: "CEO",
  c_level: "C-Level",
  specialist: "Specialist",
  worker: "Worker",
  human_operator: "Human",
  system: "System",
};

const STATUS_STYLE: Record<string, { bg: string; color: string; dot: string }> = {
  active: { bg: "rgba(0,107,51,0.1)", color: "#006B33", dot: "#00E475" },
  paused: { bg: "rgba(94,62,64,0.1)", color: "#5E3E40", dot: "#936E6F" },
  disabled: { bg: "rgba(186,26,26,0.1)", color: "#BA1A1A", dot: "#E80048" },
};

const STATUS_LABELS: Record<string, string> = {
  active: "Ativo",
  paused: "Pausado",
  disabled: "Inativo",
};

function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

// Agrupar por setor
function groupBySector(agents: Agent[]) {
  const grouped: Record<string, Agent[]> = {};
  for (const a of agents) {
    if (!grouped[a.sector]) grouped[a.sector] = [];
    grouped[a.sector].push(a);
  }
  return grouped;
}

export default function AgentsClient({ agents }: Props) {
  const grouped = groupBySector(agents);
  const sectors = Object.keys(grouped);

  // Contagens por setor
  const sectorStats = sectors.map((s) => {
    const all = grouped[s];
    const active = all.filter((a) => a.status === "active").length;
    const health = all.length > 0 ? Math.round((active / all.length) * 100) : 0;
    return { name: s, total: all.length, active, health };
  });

  const hColor = (h: number) => (h >= 90 ? "#006B33" : h >= 70 ? "#785000" : "#BA1A1A");

  // Hierarquia para o rodapé
  const byRole = {
    founder: agents.filter((a) => a.actorType === "founder").length,
    ceo: agents.filter((a) => a.actorType === "ceo").length,
    c_level: agents.filter((a) => a.actorType === "c_level").length,
    specialist: agents.filter((a) => a.actorType === "specialist").length,
    worker: agents.filter((a) => a.actorType === "worker").length,
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      {/* Header */}
      <div>
        <p style={{ fontSize: "0.625rem", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--color-outline)", marginBottom: "0.375rem" }}>
          VISÃO OPERACIONAL
        </p>
        <h1 style={{ fontSize: "1.875rem", fontWeight: 900, letterSpacing: "-0.02em", marginBottom: "0.25rem" }}>
          Status dos Agentes
        </h1>
        <p style={{ color: "var(--color-on-surface-variant)" }}>
          {agents.length} agentes registrados · saúde monitorada em tempo real
        </p>
      </div>

      {/* Sector Health Cards */}
      {sectorStats.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(sectorStats.length, 5)}, 1fr)`, gap: "1rem" }}>
          {sectorStats.map((s) => (
            <div
              key={s.name}
              className="pulse-hover"
              style={{ background: "var(--color-surface)", borderRadius: "8px", padding: "1.25rem", boxShadow: "var(--shadow-soft)", textAlign: "center" }}
            >
              <p style={{ fontSize: "0.625rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--color-outline)", marginBottom: "0.75rem" }}>
                SETOR
              </p>
              {/* Gauge */}
              <div style={{ width: "64px", height: "64px", borderRadius: "50%", background: `conic-gradient(${hColor(s.health)} ${s.health * 3.6}deg, var(--color-surface-high) 0deg)`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 0.75rem" }}>
                <div style={{ width: "48px", height: "48px", borderRadius: "50%", background: "var(--color-surface)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: "0.8125rem", color: hColor(s.health) }}>
                  {s.health}%
                </div>
              </div>
              <p style={{ fontWeight: 700, fontSize: "0.875rem", textTransform: "capitalize", marginBottom: "0.25rem" }}>{s.name}</p>
              <p style={{ fontSize: "0.75rem", color: "var(--color-outline)" }}>{s.active}/{s.total} ativos</p>
            </div>
          ))}
        </div>
      )}

      {/* Agent Grid by Sector */}
      {sectors.map((sectorName) => (
        <div key={sectorName}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.875rem" }}>
            <h2 style={{ fontWeight: 700, fontSize: "1rem", textTransform: "capitalize" }}>{sectorName}</h2>
            <span style={{ background: "var(--color-surface-high)", color: "var(--color-on-surface-variant)", borderRadius: "20px", padding: "0.125rem 0.625rem", fontSize: "0.6875rem", fontWeight: 700 }}>
              {grouped[sectorName].length}
            </span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem" }}>
            {grouped[sectorName].map((agent) => {
              const color = ACTOR_COLORS[agent.actorType] ?? "#5E3E40";
              const statusS = STATUS_STYLE[agent.status] ?? STATUS_STYLE.active;
              return (
                <div
                  key={agent.id}
                  className="pulse-hover"
                  style={{ background: "var(--color-surface)", borderRadius: "8px", padding: "1.25rem", boxShadow: "var(--shadow-soft)" }}
                >
                  {/* Avatar + name */}
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.875rem" }}>
                    <div style={{ width: "44px", height: "44px", background: color, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: "0.875rem", color: "white", flexShrink: 0 }}>
                      {initials(agent.name)}
                    </div>
                    <div>
                      <p style={{ fontWeight: 700, fontSize: "0.9375rem", marginBottom: "0.125rem" }}>{agent.name}</p>
                      <div style={{ display: "flex", gap: "0.375rem" }}>
                        <span style={{ padding: "0.125rem 0.5rem", background: `${color}18`, color: color, borderRadius: "4px", fontSize: "0.6875rem", fontWeight: 700 }}>
                          {ACTOR_LABELS[agent.actorType]}
                        </span>
                        <span style={{ padding: "0.125rem 0.5rem", background: "var(--color-surface-high)", color: "var(--color-outline)", borderRadius: "4px", fontSize: "0.6875rem", fontWeight: 600, textTransform: "capitalize" }}>
                          {agent.phase.replace("_", " ")}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Status */}
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.625rem" }}>
                    <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: statusS.dot, flexShrink: 0 }} />
                    <span style={{ padding: "0.125rem 0.625rem", background: statusS.bg, color: statusS.color, borderRadius: "4px", fontSize: "0.6875rem", fontWeight: 700 }}>
                      {STATUS_LABELS[agent.status] ?? agent.status}
                    </span>
                  </div>

                  {/* Roles */}
                  {agent.roles.length > 0 && (
                    <p style={{ fontSize: "0.6875rem", color: "var(--color-outline)", lineHeight: 1.5 }}>
                      {agent.roles.slice(0, 3).join(" · ")}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {/* Empty state */}
      {agents.length === 0 && (
        <div style={{ background: "var(--color-surface)", borderRadius: "8px", padding: "3rem", textAlign: "center", boxShadow: "var(--shadow-soft)" }}>
          <p style={{ fontSize: "2rem", marginBottom: "1rem" }}>🤖</p>
          <p style={{ fontWeight: 700, marginBottom: "0.5rem" }}>Nenhum agente registrado</p>
          <p style={{ fontSize: "0.875rem", color: "var(--color-outline)" }}>
            O backend pode estar offline ou sem agentes cadastrados.
          </p>
        </div>
      )}

      {/* Escalation Chain */}
      <div style={{ background: "var(--color-surface)", borderRadius: "8px", padding: "1.5rem", boxShadow: "var(--shadow-soft)" }}>
        <p style={{ fontSize: "0.625rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--color-outline)", marginBottom: "1.25rem" }}>
          CADEIA DE ESCALONAMENTO
        </p>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", flexWrap: "wrap" }}>
          {[
            { label: "Worker", count: byRole.worker, color: "#5E3E40", bg: "rgba(94,62,64,0.1)" },
            { label: "→", count: null, color: "var(--color-outline)", bg: "transparent" },
            { label: "Specialist", count: byRole.specialist, color: "#00696F", bg: "rgba(0,105,111,0.1)" },
            { label: "→", count: null, color: "var(--color-outline)", bg: "transparent" },
            { label: "C-Level", count: byRole.c_level, color: "#B55000", bg: "rgba(181,80,0,0.1)" },
            { label: "→", count: null, color: "var(--color-outline)", bg: "transparent" },
            { label: "CEO", count: byRole.ceo, color: "#BA0038", bg: "rgba(186,26,26,0.1)" },
            { label: "→", count: null, color: "var(--color-outline)", bg: "transparent" },
            { label: "FOUNDER", count: null, color: "white", bg: "linear-gradient(135deg, #BA0038, #E80048)" },
          ].map((step, i) =>
            step.label === "→" ? (
              <span key={i} style={{ color: "var(--color-outline)", fontSize: "1.25rem", fontWeight: 300 }}>→</span>
            ) : step.count === null ? (
              <div key={i} style={{ padding: "0.75rem 1.5rem", background: step.bg, borderRadius: "8px", fontWeight: 800, fontSize: "0.8125rem", color: step.color }}>
                {step.label}
              </div>
            ) : (
              <div key={i} style={{ padding: "0.75rem 1.25rem", background: step.bg, borderRadius: "8px", textAlign: "center" }}>
                <div style={{ fontWeight: 800, fontSize: "0.875rem", color: step.color }}>{step.label}</div>
                <div style={{ fontSize: "0.6875rem", color: step.color, opacity: 0.75, fontWeight: 600 }}>
                  {step.count} agentes
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}
