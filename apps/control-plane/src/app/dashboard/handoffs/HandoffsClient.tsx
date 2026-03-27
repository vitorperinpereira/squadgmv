"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Handoff, Priority } from "@/lib/api";

interface Props {
  handoffs: Handoff[];
  escalationsCount: number;
}

const PRIORITY_COLOR: Record<Priority, string> = {
  critical: "#BA1A1A",
  high: "#B55000",
  medium: "#785000",
  low: "#006B33",
};

const STATUS_STYLE: Record<string, { bg: string; color: string }> = {
  pending: { bg: "rgba(94,62,64,0.1)", color: "#5E3E40" },
  accepted: { bg: "rgba(0,105,111,0.1)", color: "#00696F" },
  running: { bg: "rgba(0,105,111,0.1)", color: "#00696F" },
  completed: { bg: "rgba(0,107,51,0.1)", color: "#006B33" },
  rejected: { bg: "rgba(186,26,26,0.1)", color: "#BA1A1A" },
  escalated: { bg: "rgba(181,80,0,0.1)", color: "#B55000" },
  expired: { bg: "rgba(94,62,64,0.08)", color: "#936E6F" },
  failed: { bg: "rgba(186,26,26,0.1)", color: "#BA1A1A" },
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Pendente",
  accepted: "Aceito",
  running: "Em Execução",
  completed: "Concluído",
  rejected: "Rejeitado",
  escalated: "Escalonado",
  expired: "Expirado",
  failed: "Falhou",
};

type FilterStatus = "all" | "pending" | "running" | "completed" | "rejected" | "escalated";

export default function HandoffsClient({ handoffs, escalationsCount }: Props) {
  const router = useRouter();
  const [selected, setSelected] = useState<Handoff | null>(handoffs[0] ?? null);
  const [activeFilter, setActiveFilter] = useState<FilterStatus>("all");
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const filtered = activeFilter === "all"
    ? handoffs
    : handoffs.filter((h) => h.status === activeFilter);

  // Stats derivadas
  const pendingCount = handoffs.filter((h) => h.status === "pending").length;
  const runningCount = handoffs.filter((h) => h.status === "running").length;

  const callAction = async (id: string, status: "completed" | "rejected", notes: string) => {
    setActionLoading(id + status);
    try {
      await fetch(`http://localhost:3001/api/handoffs/${id}/respond`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-gmv-role": "founder" },
        body: JSON.stringify({ status, notes, confidence: status === "completed" ? 1.0 : 0 }),
      });
      router.refresh();
    } catch (e) {
      console.error(e);
    } finally {
      setActionLoading(null);
    }
  };

  const handleEscalate = async (id: string) => {
    setActionLoading(id + "escalate");
    try {
      await fetch(`http://localhost:3001/api/handoffs/${id}/escalate`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-gmv-role": "founder" },
        body: JSON.stringify({ reason: "Escalonado manualmente pelo Fundador via Control Plane" }),
      });
      router.refresh();
    } catch (e) {
      console.error(e);
    } finally {
      setActionLoading(null);
    }
  };

  const filterOptions: { value: FilterStatus; label: string }[] = [
    { value: "all", label: "Todos" },
    { value: "pending", label: "Pendente" },
    { value: "running", label: "Em Execução" },
    { value: "completed", label: "Concluído" },
    { value: "rejected", label: "Rejeitado" },
    { value: "escalated", label: "Escalonado" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      {/* Header */}
      <div>
        <p style={{ fontSize: "0.625rem", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--color-outline)", marginBottom: "0.375rem" }}>
          TRANSFERÊNCIAS INTERSETORIAIS
        </p>
        <h1 style={{ fontSize: "1.875rem", fontWeight: 900, letterSpacing: "-0.02em", marginBottom: "0.25rem" }}>Fila de Handoffs</h1>
        <p style={{ color: "var(--color-on-surface-variant)" }}>
          {handoffs.length} handoffs · {pendingCount} pendentes · {escalationsCount} escalonamentos
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
        {[
          { label: "NA FILA", value: handoffs.length, color: "#00696F", bg: "rgba(0,105,111,0.08)" },
          { label: "PENDENTES", value: pendingCount, color: "#BA1A1A", bg: "rgba(186,26,26,0.08)" },
          { label: "EM EXECUÇÃO", value: runningCount, color: "#00696F", bg: "rgba(0,105,111,0.08)" },
          { label: "ESCALONAMENTOS", value: escalationsCount, color: "#B55000", bg: "rgba(181,80,0,0.08)" },
        ].map((s) => (
          <div key={s.label} style={{ background: s.bg, borderRadius: "8px", padding: "0.875rem 1.25rem", display: "flex", alignItems: "center", gap: "0.875rem" }}>
            <span style={{ fontSize: "1.5rem", fontWeight: 900, color: s.color }}>{s.value}</span>
            <span style={{ fontSize: "0.6875rem", fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase", color: s.color }}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
        {filterOptions.map((f) => (
          <button
            key={f.value}
            onClick={() => setActiveFilter(f.value)}
            style={{ padding: "0.375rem 1rem", borderRadius: "999px", border: "none", cursor: "pointer", fontSize: "0.8125rem", fontWeight: 600, background: activeFilter === f.value ? "var(--color-primary-base)" : "var(--color-surface-high)", color: activeFilter === f.value ? "white" : "var(--color-on-surface-variant)", transition: "all 0.15s ease" }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Main Split */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: "1.25rem", alignItems: "flex-start" }}>
        {/* List */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {filtered.length === 0 && (
            <div style={{ background: "var(--color-surface)", borderRadius: "8px", padding: "3rem", textAlign: "center", boxShadow: "var(--shadow-soft)" }}>
              <p style={{ fontSize: "1.5rem", marginBottom: "0.75rem" }}>✅</p>
              <p style={{ fontWeight: 700 }}>Nenhum handoff neste filtro</p>
            </div>
          )}
          {filtered.map((h) => {
            const priority = h.priority as Priority;
            const pColor = PRIORITY_COLOR[priority] ?? "#5E3E40";
            const statusS = STATUS_STYLE[h.status] ?? STATUS_STYLE.pending;
            const confidencePct = h.confidence !== null && h.confidence !== undefined ? Math.round(h.confidence * 100) : null;
            const isSelected = selected?.id === h.id;

            return (
              <div
                key={h.id}
                onClick={() => setSelected(h)}
                style={{ background: isSelected ? "rgba(255,0,80,0.025)" : "var(--color-surface)", borderRadius: "8px", boxShadow: isSelected ? "var(--shadow-pulse)" : "var(--shadow-soft)", cursor: "pointer", display: "flex", transition: "all 0.15s ease", outline: isSelected ? "2px solid rgba(186,0,56,0.15)" : "none", overflow: "hidden" }}
              >
                {/* Priority stripe */}
                <div style={{ width: "4px", background: pColor, flexShrink: 0 }} />

                <div style={{ flex: 1, padding: "1rem 1.25rem" }}>
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "0.75rem", marginBottom: "0.625rem" }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontWeight: 700, fontSize: "0.9375rem", marginBottom: "0.25rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {h.taskType}
                      </p>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                        <span style={{ padding: "0.125rem 0.5rem", background: `${pColor}18`, color: pColor, borderRadius: "4px", fontSize: "0.6875rem", fontWeight: 700 }}>
                          {priority.toUpperCase()}
                        </span>
                        {h.deadline && (
                          <span style={{ fontSize: "0.6875rem", color: "var(--color-outline)" }}>
                            ⏰ {new Date(h.deadline).toLocaleDateString("pt-BR")}
                          </span>
                        )}
                        {h.needsValidation && (
                          <span style={{ padding: "0.125rem 0.5rem", background: "rgba(0,105,111,0.08)", color: "#00696F", borderRadius: "4px", fontSize: "0.6875rem", fontWeight: 600 }}>
                            Validação necessária
                          </span>
                        )}
                      </div>
                    </div>
                    <span style={{ padding: "0.25rem 0.625rem", background: statusS.bg, color: statusS.color, borderRadius: "4px", fontSize: "0.6875rem", fontWeight: 700, whiteSpace: "nowrap", flexShrink: 0 }}>
                      {STATUS_LABELS[h.status] ?? h.status}
                    </span>
                  </div>

                  {/* Confidence bar */}
                  {confidencePct !== null && (
                    <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.25rem" }}>
                          <span style={{ fontSize: "0.625rem", fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase", color: "var(--color-outline)" }}>CONFIANÇA</span>
                          <span style={{ fontSize: "0.6875rem", fontWeight: 700, color: confidencePct >= 90 ? "#006B33" : confidencePct >= 70 ? "#785000" : "#BA1A1A" }}>{confidencePct}%</span>
                        </div>
                        <div style={{ background: "var(--color-surface-high)", borderRadius: "4px", height: "4px" }}>
                          <div style={{ width: `${confidencePct}%`, height: "100%", background: confidencePct >= 90 ? "#00E475" : confidencePct >= 70 ? "#E0A030" : "#E80048", borderRadius: "4px" }} />
                        </div>
                      </div>
                      {h.status === "pending" && (
                        <div style={{ display: "flex", gap: "0.375rem" }}>
                          <button
                            className="btn-primary"
                            style={{ padding: "0.375rem 0.75rem", fontSize: "0.75rem" }}
                            disabled={actionLoading !== null}
                            onClick={(e) => { e.stopPropagation(); callAction(h.id, "completed", "Aprovado via Control Plane"); }}
                          >
                            Aprovar
                          </button>
                          <button
                            className="btn-outline"
                            style={{ padding: "0.375rem 0.75rem", fontSize: "0.75rem" }}
                            disabled={actionLoading !== null}
                            onClick={(e) => { e.stopPropagation(); callAction(h.id, "rejected", "Rejeitado via Control Plane"); }}
                          >
                            Rejeitar
                          </button>
                          <button
                            style={{ padding: "0.375rem 0.75rem", fontSize: "0.75rem", background: "none", border: "none", color: "var(--color-outline)", cursor: "pointer", fontWeight: 600 }}
                            disabled={actionLoading !== null}
                            onClick={(e) => { e.stopPropagation(); handleEscalate(h.id); }}
                          >
                            ↑ Escalonar
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Detail Panel */}
        {selected && (
          <div style={{ background: "var(--color-surface)", borderRadius: "8px", boxShadow: "var(--shadow-soft)", overflow: "hidden", position: "sticky", top: "80px" }}>
            <div style={{ padding: "1.125rem 1.25rem", background: "var(--color-surface-low)", borderBottom: "1px solid var(--color-surface-high)" }}>
              <p style={{ fontSize: "0.625rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--color-outline)", marginBottom: "0.25rem" }}>
                DETALHE DO HANDOFF
              </p>
              <p style={{ fontWeight: 700, fontSize: "0.9375rem" }}>{selected.taskType}</p>
            </div>

            <div style={{ padding: "1.25rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
              {/* Metadata */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                {[
                  { label: "Status", value: STATUS_LABELS[selected.status] ?? selected.status },
                  { label: "Prioridade", value: (selected.priority as string).toUpperCase() },
                  { label: "Precisa validação", value: selected.needsValidation ? "Sim" : "Não" },
                  { label: "Confiança", value: selected.confidence !== null && selected.confidence !== undefined ? `${Math.round((selected.confidence as number) * 100)}%` : "—" },
                ].map((m) => (
                  <div key={m.label}>
                    <p style={{ fontSize: "0.625rem", fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase", color: "var(--color-outline)", marginBottom: "0.25rem" }}>{m.label}</p>
                    <p style={{ fontWeight: 600, fontSize: "0.875rem" }}>{m.value}</p>
                  </div>
                ))}
              </div>

              {/* Notes */}
              {selected.notes && (
                <div style={{ background: "var(--color-surface-low)", borderRadius: "8px", padding: "0.875rem" }}>
                  <p style={{ fontSize: "0.625rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--color-outline)", marginBottom: "0.5rem" }}>NOTAS</p>
                  <p style={{ fontSize: "0.8125rem", color: "var(--color-on-surface-variant)", lineHeight: 1.6 }}>{selected.notes}</p>
                </div>
              )}

              {/* Input JSON */}
              {Object.keys(selected.input).length > 0 && (
                <div style={{ background: "#141416", borderRadius: "8px", padding: "0.875rem" }}>
                  <p style={{ fontSize: "0.625rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "rgba(226,227,224,0.4)", marginBottom: "0.5rem" }}>INPUT</p>
                  <pre style={{ fontSize: "0.6875rem", color: "#00F2FE", fontFamily: "monospace", lineHeight: 1.7, margin: 0, overflow: "auto", maxHeight: "120px" }}>
                    {JSON.stringify(selected.input, null, 2)}
                  </pre>
                </div>
              )}

              {/* Validation Rules */}
              {selected.validationRules.length > 0 && (
                <div>
                  <p style={{ fontSize: "0.625rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--color-outline)", marginBottom: "0.5rem" }}>REGRAS DE VALIDAÇÃO</p>
                  {selected.validationRules.map((r, i) => (
                    <div key={i} style={{ display: "flex", gap: "0.5rem", marginBottom: "0.375rem" }}>
                      <span style={{ color: "var(--color-tertiary-base)", fontWeight: 700, flexShrink: 0 }}>✓</span>
                      <span style={{ fontSize: "0.8125rem", color: "var(--color-on-surface-variant)" }}>{r}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Timestamps */}
              <div style={{ fontSize: "0.6875rem", color: "var(--color-outline)" }}>
                <p>Criado: {new Date(selected.createdAt).toLocaleString("pt-BR")}</p>
                <p>Atualizado: {new Date(selected.updatedAt).toLocaleString("pt-BR")}</p>
              </div>

              {/* Actions */}
              {selected.status === "pending" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  <button
                    className="btn-primary"
                    style={{ width: "100%" }}
                    onClick={() => callAction(selected.id, "completed", "Aprovado pelo Fundador via Control Plane")}
                    disabled={actionLoading !== null}
                  >
                    ✓ Aprovar Handoff
                  </button>
                  <button
                    className="btn-outline"
                    style={{ width: "100%" }}
                    onClick={() => callAction(selected.id, "rejected", "Rejeitado pelo Fundador via Control Plane")}
                    disabled={actionLoading !== null}
                  >
                    ✗ Rejeitar
                  </button>
                  <button
                    className="btn-ghost"
                    style={{ width: "100%" }}
                    onClick={() => handleEscalate(selected.id)}
                    disabled={actionLoading !== null}
                  >
                    ↑ Escalonar para CEO
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
