"use client";

import type { ExecutiveReport, ExecutiveBoard, SectorBoard } from "@/lib/api";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface Props {
  report: ExecutiveReport | null;
  execBoard: ExecutiveBoard | null;
  sectorBoard: SectorBoard | null;
}

export default function ExecutiveClient({ report, execBoard, sectorBoard }: Props) {
  const router = useRouter();
  const [generating, setGenerating] = useState(false);

  const handleGenerateReport = async () => {
    setGenerating(true);
    try {
      await fetch("http://localhost:3001/api/reports/executive/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-gmv-role": "founder" },
        body: JSON.stringify({ trigger: "manual", reason: "Gerado manualmente via Control Plane" }),
      });
      setTimeout(() => { router.refresh(); setGenerating(false); }, 3000);
    } catch {
      setGenerating(false);
    }
  };

  const hColor = (h: number) => (h >= 90 ? "#006B33" : h >= 70 ? "#785000" : "#BA1A1A");

  // Calcular saúde por setor a partir do sectorBoard
  const sectorEntries = sectorBoard
    ? Object.entries(sectorBoard.sectors).map(([name, data]) => {
        const total = data.planningItems;
        const health = total > 0 ? Math.round(((total - data.blockedItems) / total) * 100) : 100;
        return { name, ...data, health };
      })
    : [];

  const metrics = report?.metrics;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <p style={{ fontSize: "0.625rem", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--color-outline)", marginBottom: "0.375rem" }}>
            PAINEL EXECUTIVO
          </p>
          <h1 style={{ fontSize: "1.875rem", fontWeight: 900, letterSpacing: "-0.02em", marginBottom: "0.25rem" }}>
            Visão Executiva
          </h1>
          <p style={{ color: "var(--color-on-surface-variant)" }}>
            {report
              ? `Relatório gerado em ${new Date(report.generatedAt).toLocaleString("pt-BR")}`
              : "Resumo operacional da GMV AI Company"}
          </p>
        </div>
        <button
          className="btn-primary"
          onClick={handleGenerateReport}
          disabled={generating}
          style={{ opacity: generating ? 0.7 : 1, cursor: generating ? "wait" : "pointer" }}
        >
          {generating ? "⏳ Gerando..." : "⚡ Gerar Relatório"}
        </button>
      </div>

      {/* KPI Hero Row — do report ou do execBoard */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1rem" }}>
        {[
          {
            label: "TOTAL MISSÕES",
            value: metrics?.missionsTotal ?? execBoard?.missions.total ?? "—",
            icon: "🚀",
            color: "var(--color-primary-base)",
          },
          {
            label: "HANDOFFS PENDENTES",
            value: metrics?.handoffsPending ?? execBoard?.handoffs.pending ?? "—",
            icon: "🔄",
            color: "#B55000",
          },
          {
            label: "APROVAÇÕES PENDENTES",
            value: metrics?.approvalsPending ?? execBoard?.approvals.pending ?? "—",
            icon: "⏳",
            color: "#BA1A1A",
          },
          {
            label: "WORKFLOWS ATIVOS",
            value: metrics?.workflowsRunning ?? "—",
            icon: "⚡",
            color: "var(--color-secondary-base)",
          },
        ].map((k) => (
          <div key={k.label} className="gradient-border pulse-hover" style={{ padding: "1.5rem" }}>
            <p style={{ fontSize: "0.625rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--color-outline)", marginBottom: "0.75rem" }}>
              {k.label}
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <span style={{ fontSize: "1.5rem" }}>{k.icon}</span>
              <span style={{ fontSize: "1.875rem", fontWeight: 900, color: k.color, letterSpacing: "-0.03em" }}>{k.value}</span>
            </div>
          </div>
        ))}
      </div>

      {/* AI Summary */}
      {report?.summary && (
        <div style={{ background: "var(--color-surface)", borderRadius: "8px", padding: "1.5rem", boxShadow: "var(--shadow-soft)" }}>
          <p style={{ fontSize: "0.625rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--color-outline)", marginBottom: "0.875rem" }}>
            🤖 RESUMO GERADO POR IA
          </p>
          <p style={{ fontSize: "0.9375rem", color: "var(--color-on-surface)", lineHeight: 1.7 }}>{report.summary}</p>
        </div>
      )}

      {/* Highlights + Risks */}
      {report && (report.highlights.length > 0 || report.risks.length > 0) && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.25rem" }}>
          {/* Highlights */}
          {report.highlights.length > 0 && (
            <div style={{ background: "var(--color-surface)", borderRadius: "8px", padding: "1.25rem", boxShadow: "var(--shadow-soft)" }}>
              <p style={{ fontSize: "0.625rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#006B33", marginBottom: "0.875rem" }}>
                ✅ DESTAQUES
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem" }}>
                {report.highlights.map((h, i) => (
                  <div key={i} style={{ display: "flex", gap: "0.625rem" }}>
                    <span style={{ color: "var(--color-tertiary-base)", fontWeight: 700, flexShrink: 0 }}>→</span>
                    <p style={{ fontSize: "0.875rem", color: "var(--color-on-surface)", lineHeight: 1.5 }}>{h}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Risks */}
          {report.risks.length > 0 && (
            <div style={{ background: "var(--color-surface)", borderRadius: "8px", padding: "1.25rem", boxShadow: "var(--shadow-soft)" }}>
              <p style={{ fontSize: "0.625rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#B55000", marginBottom: "0.875rem" }}>
                ⚠️ RISCOS
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem" }}>
                {report.risks.map((r, i) => (
                  <div key={i} style={{ display: "flex", gap: "0.625rem" }}>
                    <span style={{ color: "#B55000", fontWeight: 700, flexShrink: 0 }}>!</span>
                    <p style={{ fontSize: "0.875rem", color: "var(--color-on-surface)", lineHeight: 1.5 }}>{r}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Sector Health Grid */}
      {sectorEntries.length > 0 && (
        <div>
          <h2 style={{ fontWeight: 700, marginBottom: "1rem" }}>Saúde por Setor</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem" }}>
            {sectorEntries.map((s) => (
              <div key={s.name} className="pulse-hover" style={{ background: "var(--color-surface)", borderRadius: "8px", padding: "1.25rem", boxShadow: "var(--shadow-soft)" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
                  <p style={{ fontWeight: 700, fontSize: "0.9375rem", textTransform: "capitalize" }}>{s.name}</p>
                  <span style={{ padding: "0.25rem 0.625rem", background: s.blockedItems > 0 ? "rgba(120,80,0,0.1)" : "rgba(0,107,51,0.1)", color: s.blockedItems > 0 ? "#785000" : "#006B33", borderRadius: "4px", fontSize: "0.6875rem", fontWeight: 700 }}>
                    {s.blockedItems > 0 ? "⚠ Warning" : "✓ Healthy"}
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <div style={{ flex: 1, background: "var(--color-surface-high)", borderRadius: "4px", height: "6px", overflow: "hidden" }}>
                    <div style={{ width: `${s.health}%`, height: "100%", background: hColor(s.health), borderRadius: "4px" }} />
                  </div>
                  <span style={{ fontWeight: 800, fontSize: "0.875rem", color: hColor(s.health) }}>{s.health}%</span>
                </div>
                <div style={{ display: "flex", gap: "1rem", marginTop: "0.75rem", fontSize: "0.6875rem", color: "var(--color-outline)" }}>
                  <span>📋 {s.planningItems}</span>
                  <span>▶ {s.inProgressItems}</span>
                  <span>✅ {s.completedItems}</span>
                  {s.blockedItems > 0 && <span style={{ color: "#BA1A1A", fontWeight: 700 }}>⛔ {s.blockedItems}</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Extended Metrics */}
      {metrics && (
        <div style={{ background: "var(--color-surface)", borderRadius: "8px", padding: "1.5rem", boxShadow: "var(--shadow-soft)" }}>
          <p style={{ fontSize: "0.625rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--color-outline)", marginBottom: "1.125rem" }}>
            MÉTRICAS COMPLETAS
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1rem" }}>
            {[
              { label: "Itens de Planejamento", value: metrics.planningItemsTotal },
              { label: "Validações Abertas", value: metrics.validationsOpen },
              { label: "Workflows com Falha", value: metrics.workflowsFailed },
              { label: "Registros de Memória", value: metrics.memoryRecordsTotal },
            ].map((m) => (
              <div key={m.label} style={{ background: "var(--color-surface-low)", borderRadius: "8px", padding: "1rem" }}>
                <p style={{ fontSize: "0.6875rem", color: "var(--color-outline)", marginBottom: "0.375rem" }}>{m.label}</p>
                <p style={{ fontSize: "1.5rem", fontWeight: 900, color: "var(--color-on-surface)", letterSpacing: "-0.02em" }}>{m.value}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No data state */}
      {!report && !execBoard && (
        <div style={{ background: "var(--color-surface)", borderRadius: "8px", padding: "3rem", textAlign: "center", boxShadow: "var(--shadow-soft)" }}>
          <p style={{ fontSize: "2rem", marginBottom: "1rem" }}>📊</p>
          <p style={{ fontWeight: 700, marginBottom: "0.5rem" }}>Sem relatório disponível</p>
          <p style={{ fontSize: "0.875rem", color: "var(--color-outline)", marginBottom: "1.5rem" }}>
            Gere o primeiro relatório executivo para visualizar os dados.
          </p>
          <button className="btn-primary" onClick={handleGenerateReport} disabled={generating}>
            {generating ? "Gerando..." : "⚡ Gerar Relatório Agora"}
          </button>
        </div>
      )}
    </div>
  );
}
