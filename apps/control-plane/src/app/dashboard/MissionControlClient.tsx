"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ExecutiveBoard, SectorBoard, Handoff, Priority } from "@/lib/api";

// ── TYPES ──────────────────────────────────────────────────────────────────

interface Props {
  execBoard: ExecutiveBoard | null;
  sectors: SectorBoard | null;
  pendingHandoffs: Handoff[];
}

// ── HELPERS ────────────────────────────────────────────────────────────────

const PRIORITY_STYLE: Record<Priority, { bg: string; color: string; label: string }> = {
  critical: { bg: "rgba(186,26,26,0.1)", color: "#BA1A1A", label: "● Critical" },
  high: { bg: "rgba(181,80,0,0.1)", color: "#B55000", label: "● High" },
  medium: { bg: "rgba(120,80,0,0.1)", color: "#785000", label: "● Medium" },
  low: { bg: "rgba(0,107,51,0.1)", color: "#006B33", label: "● Low" },
};

const STATUS_STYLE: Record<string, { bg: string; color: string }> = {
  in_execution: { bg: "rgba(0,105,111,0.1)", color: "#00696F" },
  projected: { bg: "rgba(0,107,51,0.1)", color: "#006B33" },
  blocked: { bg: "rgba(186,26,26,0.1)", color: "#BA1A1A" },
  completed: { bg: "rgba(0,107,51,0.12)", color: "#006B33" },
  draft: { bg: "rgba(94,62,64,0.1)", color: "#5E3E40" },
  accepted: { bg: "rgba(0,105,111,0.1)", color: "#00696F" },
  archived: { bg: "rgba(94,62,64,0.08)", color: "#936E6F" },
};

const STATUS_LABEL: Record<string, string> = {
  in_execution: "Em Execução",
  projected: "Projetada",
  blocked: "Bloqueada",
  completed: "Concluída",
  draft: "Rascunho",
  accepted: "Aceita",
  archived: "Arquivada",
};

function StatCard({
  label,
  value,
  icon,
  sub,
  accent,
}: {
  label: string;
  value: string | number;
  icon: string;
  sub: string;
  accent: string;
}) {
  return (
    <div
      style={{
        background: "var(--color-surface)",
        borderRadius: "8px",
        padding: "1.25rem",
        boxShadow: "var(--shadow-soft)",
      }}
    >
      <p style={{ fontSize: "0.625rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--color-outline)", marginBottom: "0.625rem" }}>
        {label}
      </p>
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.375rem" }}>
        <span style={{ fontSize: "1.5rem" }}>{icon}</span>
        <span style={{ fontSize: "2rem", fontWeight: 900, color: accent, letterSpacing: "-0.03em", lineHeight: 1 }}>
          {value}
        </span>
      </div>
      <p style={{ fontSize: "0.75rem", color: "var(--color-outline)" }}>{sub}</p>
    </div>
  );
}

// ── COMPONENT ──────────────────────────────────────────────────────────────

export default function MissionControlClient({ execBoard, sectors, pendingHandoffs }: Props) {
  const router = useRouter();

  // Derivar métricas do board
  const totalMissions = execBoard?.missions.total ?? 0;
  const activeMissions = execBoard?.missions.byStatus["in_execution"] ?? 0;
  const blockedMissions = execBoard?.missions.byStatus["blocked"] ?? 0;
  const pendingApprovals = execBoard?.approvals.pending ?? 0;
  const pendingHandoffCount = execBoard?.handoffs.pending ?? 0;

  // Total de agentes ativos approximado a partir dos setores
  const totalSectors = sectors ? Object.keys(sectors.sectors).length : 0;

  // Handoffs pendentes para o painel lateral (máx 5)
  const displayHandoffs = pendingHandoffs.slice(0, 5);

  // Status de setores para tabela de missões em tempo real
  const sectorEntries = sectors
    ? Object.entries(sectors.sectors).map(([name, data]) => ({
        name,
        ...data,
      }))
    : [];

  const handleApproveHandoff = async (handoffId: string) => {
    try {
      await fetch(`http://localhost:3001/api/handoffs/${handoffId}/respond`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-gmv-role": "founder" },
        body: JSON.stringify({ status: "completed", confidence: 1.0, notes: "Aprovado pelo Fundador via Control Plane" }),
      });
      router.refresh();
    } catch (e) {
      console.error("Erro ao aprovar handoff:", e);
    }
  };

  const handleRejectHandoff = async (handoffId: string) => {
    try {
      await fetch(`http://localhost:3001/api/handoffs/${handoffId}/respond`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-gmv-role": "founder" },
        body: JSON.stringify({ status: "rejected", notes: "Rejeitado pelo Fundador via Control Plane" }),
      });
      router.refresh();
    } catch (e) {
      console.error("Erro ao rejeitar handoff:", e);
    }
  };

  return (
    <div style={{ display: "flex", gap: "1.5rem", alignItems: "flex-start" }}>
      {/* ── MAIN COLUMN ─────────────────────────────────────── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        {/* Hero */}
        <div
          className="gradient-border"
          style={{
            padding: "1.75rem 2rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "1rem",
          }}
        >
          <div>
            <p style={{ fontSize: "0.625rem", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--color-outline)", marginBottom: "0.375rem" }}>
              CENTRO DE COMANDO
            </p>
            <h1 style={{ fontSize: "2rem", fontWeight: 900, color: "var(--color-on-surface)", letterSpacing: "-0.02em", marginBottom: "0.25rem" }}>
              Mission Control
            </h1>
            <p style={{ color: "var(--color-on-surface-variant)", fontSize: "0.9375rem" }}>
              {execBoard
                ? `${totalMissions} missões · ${pendingHandoffCount} handoffs pendentes · ${pendingApprovals} aprovações`
                : "Carregando dados ao vivo..."}
            </p>
          </div>
          <Link href="/dashboard/missions" className="btn-primary" id="nova-missao-btn">
            ＋ Nova Missão
          </Link>
        </div>

        {/* Stats Row */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1rem" }}>
          <StatCard label="MISSÕES ATIVAS" value={activeMissions} icon="🚀" sub="em execução agora" accent="var(--color-primary-base)" />
          <StatCard label="MISSÕES BLOQUEADAS" value={blockedMissions} icon="⛔" sub="requerem atenção" accent="#B55000" />
          <StatCard label="APROVAÇÕES PENDENTES" value={pendingApprovals} icon="⏳" sub="aguardando decisão" accent="#BA1A1A" />
          <StatCard label="TOTAL DE MISSÕES" value={totalMissions} icon="📋" sub={`${totalSectors} setores cobertos`} accent="var(--color-secondary-base)" />
        </div>

        {/* Sector Board Grid */}
        {sectorEntries.length > 0 && (
          <div
            style={{
              background: "var(--color-surface)",
              borderRadius: "8px",
              boxShadow: "var(--shadow-soft)",
              overflow: "hidden",
            }}
          >
            <div style={{ padding: "1.125rem 1.5rem", background: "var(--color-surface-low)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <h2 style={{ fontWeight: 700, fontSize: "0.9375rem" }}>Status por Setor</h2>
              <Link href="/dashboard/executive" style={{ fontSize: "0.8125rem", color: "var(--color-primary-base)", fontWeight: 600, textDecoration: "none" }}>
                Visão completa →
              </Link>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 0 }}>
              {sectorEntries.slice(0, 6).map((s, i) => {
                const total = s.planningItems;
                const inProgress = s.inProgressItems;
                const blocked = s.blockedItems;
                const health = total > 0 ? Math.round(((total - blocked) / total) * 100) : 100;
                const hColor = health >= 90 ? "#006B33" : health >= 70 ? "#785000" : "#BA1A1A";
                return (
                  <div
                    key={s.name}
                    style={{
                      padding: "1.125rem 1.5rem",
                      borderRight: i % 3 !== 2 ? "1px solid var(--color-surface-high)" : "none",
                      borderBottom: i < 3 ? "1px solid var(--color-surface-high)" : "none",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.75rem" }}>
                      <p style={{ fontWeight: 700, fontSize: "0.9375rem", textTransform: "capitalize" }}>{s.name}</p>
                      <span style={{ fontWeight: 800, fontSize: "0.875rem", color: hColor }}>{health}%</span>
                    </div>
                    <div style={{ background: "var(--color-surface-high)", borderRadius: "4px", height: "4px", marginBottom: "0.625rem" }}>
                      <div style={{ width: `${health}%`, height: "100%", background: hColor, borderRadius: "4px" }} />
                    </div>
                    <div style={{ display: "flex", gap: "0.75rem", fontSize: "0.6875rem", color: "var(--color-outline)" }}>
                      <span>📋 {total} itens</span>
                      <span>▶ {inProgress} ativos</span>
                      {blocked > 0 && <span style={{ color: "#BA1A1A", fontWeight: 700 }}>⛔ {blocked} bloqueados</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Handoff Board - Links rápidos */}
        <div style={{ background: "var(--color-surface)", borderRadius: "8px", boxShadow: "var(--shadow-soft)", overflow: "hidden" }}>
          <div style={{ padding: "1.125rem 1.5rem", background: "var(--color-surface-low)", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid var(--color-surface-high)" }}>
            <h2 style={{ fontWeight: 700, fontSize: "0.9375rem" }}>Ações Rápidas</h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1rem", padding: "1.25rem" }}>
            {[
              { href: "/dashboard/agents", icon: "🤖", label: "Ver Agentes" },
              { href: "/dashboard/handoffs", icon: "🔄", label: "Fila de Handoffs" },
              { href: "/dashboard/executive", icon: "📊", label: "Relatório Executivo" },
              { href: "/dashboard/missions", icon: "🚀", label: "Missões" },
            ].map((a) => (
              <Link
                key={a.href}
                href={a.href}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "0.5rem",
                  padding: "1.25rem 0.5rem",
                  background: "var(--color-surface-low)",
                  borderRadius: "8px",
                  textDecoration: "none",
                  color: "var(--color-on-surface)",
                  fontWeight: 600,
                  fontSize: "0.8125rem",
                  transition: "background 0.15s ease, transform 0.1s ease",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLAnchorElement).style.background = "rgba(255,0,80,0.04)";
                  (e.currentTarget as HTMLAnchorElement).style.transform = "translateY(-2px)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLAnchorElement).style.background = "var(--color-surface-low)";
                  (e.currentTarget as HTMLAnchorElement).style.transform = "none";
                }}
              >
                <span style={{ fontSize: "1.5rem" }}>{a.icon}</span>
                {a.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* ── PENDING HANDOFFS SIDEBAR ─────────────────────── */}
      <aside style={{ width: "320px", minWidth: "320px", display: "flex", flexDirection: "column", gap: "1rem" }}>
        <div style={{ background: "var(--color-surface)", borderRadius: "8px", boxShadow: "var(--shadow-soft)", overflow: "hidden" }}>
          <div style={{ padding: "1.125rem 1.25rem", background: "var(--color-surface-low)", borderBottom: "1px solid var(--color-surface-high)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <h3 style={{ fontWeight: 700, fontSize: "0.875rem" }}>🔄 Handoffs Pendentes</h3>
            <span style={{ background: "var(--color-primary-base)", color: "white", borderRadius: "20px", padding: "0.125rem 0.5rem", fontSize: "0.6875rem", fontWeight: 700 }}>
              {pendingHandoffCount}
            </span>
          </div>

          {displayHandoffs.length === 0 ? (
            <div style={{ padding: "2rem 1.25rem", textAlign: "center" }}>
              <p style={{ fontSize: "1.75rem", marginBottom: "0.5rem" }}>✅</p>
              <p style={{ fontSize: "0.875rem", color: "var(--color-outline)", fontWeight: 600 }}>
                Nenhum handoff pendente
              </p>
            </div>
          ) : (
            <div>
              {displayHandoffs.map((h, i) => {
                const priorityInfo = PRIORITY_STYLE[h.priority] ?? PRIORITY_STYLE.medium;
                const confidencePct = h.confidence ? Math.round(h.confidence * 100) : null;
                return (
                  <div
                    key={h.id}
                    style={{
                      padding: "1rem 1.25rem",
                      borderBottom: i < displayHandoffs.length - 1 ? "1px solid var(--color-surface-high)" : "none",
                    }}
                  >
                    {/* Tipo + prioridade */}
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
                      <span style={{ padding: "0.125rem 0.5rem", background: priorityInfo.bg, color: priorityInfo.color, borderRadius: "4px", fontSize: "0.6875rem", fontWeight: 700 }}>
                        {h.priority.toUpperCase()}
                      </span>
                      <span style={{ fontSize: "0.6875rem", color: "var(--color-outline)", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {h.taskType}
                      </span>
                      {confidencePct !== null && (
                        <span style={{ fontSize: "0.6875rem", fontWeight: 700, color: confidencePct >= 90 ? "#006B33" : "#785000" }}>
                          {confidencePct}%
                        </span>
                      )}
                    </div>

                    {/* Notes ou context */}
                    <p style={{ fontWeight: 600, fontSize: "0.8125rem", color: "var(--color-on-surface)", marginBottom: "0.25rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {h.notes || h.taskType}
                    </p>
                    <p style={{ fontSize: "0.6875rem", color: "var(--color-outline)", marginBottom: "0.875rem" }}>
                      {new Date(h.createdAt).toLocaleString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                    </p>

                    {/* Actions */}
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <button
                        id={`aprovar-${h.id}`}
                        onClick={() => handleApproveHandoff(h.id)}
                        style={{ flex: 1, padding: "0.4375rem 0", background: "linear-gradient(135deg, #BA0038, #E80048)", color: "white", border: "none", borderRadius: "6px", fontWeight: 700, fontSize: "0.75rem", cursor: "pointer" }}
                      >
                        Aprovar
                      </button>
                      <button
                        id={`rejeitar-${h.id}`}
                        onClick={() => handleRejectHandoff(h.id)}
                        style={{ flex: 1, padding: "0.4375rem 0", background: "var(--color-surface-high)", color: "var(--color-on-surface-variant)", border: "none", borderRadius: "6px", fontWeight: 700, fontSize: "0.75rem", cursor: "pointer" }}
                      >
                        Rejeitar
                      </button>
                    </div>
                  </div>
                );
              })}
              {pendingHandoffCount > 5 && (
                <Link
                  href="/dashboard/handoffs"
                  style={{ display: "block", textAlign: "center", padding: "0.875rem", fontSize: "0.8125rem", color: "var(--color-primary-base)", fontWeight: 600, textDecoration: "none", background: "var(--color-surface-low)" }}
                >
                  Ver todos os {pendingHandoffCount} handoffs →
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Health Summary */}
        {execBoard && (
          <div style={{ background: "rgba(0,105,111,0.06)", borderRadius: "8px", padding: "1.125rem 1.25rem" }}>
            <p style={{ fontSize: "0.625rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--color-secondary-base)", marginBottom: "0.75rem" }}>
              ⚡ RESUMO DO SISTEMA
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {[
                { label: "Handoffs totais", value: execBoard.handoffs.total },
                { label: "Precisam de validação", value: execBoard.handoffs.needsValidation },
                { label: "Aprovações abertas", value: execBoard.approvals.total },
              ].map((item) => (
                <div key={item.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: "0.8125rem", color: "var(--color-on-surface-variant)" }}>{item.label}</span>
                  <span style={{ fontWeight: 700, fontSize: "0.875rem", color: "var(--color-on-surface)" }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
