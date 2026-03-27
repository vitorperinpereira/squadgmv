// ─────────────────────────────────────────────────────────────────────────────
// GMV AI Runtime API Client
// Base URL: http://localhost:3001 (porta do Fastify runtime)
// ─────────────────────────────────────────────────────────────────────────────

export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

// ── SHARED TYPES (espelhando os contratos do backend) ──────────────────────

export type Priority = "low" | "medium" | "high" | "critical";
export type Sector =
  | "marketing"
  | "sales"
  | "technology"
  | "brand"
  | "quality"
  | "operations"
  | "support";

export type MissionStatus =
  | "draft"
  | "accepted"
  | "projected"
  | "in_execution"
  | "blocked"
  | "completed"
  | "archived";

export type HandoffStatus =
  | "pending"
  | "accepted"
  | "running"
  | "completed"
  | "rejected"
  | "escalated"
  | "expired"
  | "failed";

export type ActorType =
  | "founder"
  | "ceo"
  | "c_level"
  | "specialist"
  | "worker"
  | "human_operator"
  | "system";

export type AgentStatus = "active" | "paused" | "disabled";

// ── API RESPONSE SHAPES ────────────────────────────────────────────────────

export interface Mission {
  id: string;
  title: string;
  objective: string;
  priority: Priority;
  status: MissionStatus;
  processType: string;
  successCriteria: string[];
  notionProjectUrl?: string;
  correlationId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Agent {
  id: string;
  name: string;
  slug: string;
  actorType: ActorType;
  sector: string;
  phase: string;
  status: AgentStatus;
  roles: string[];
  createdAt: string;
}

export interface Handoff {
  id: string;
  taskId: string;
  originAgentId: string;
  targetAgentId: string;
  taskType: string;
  priority: Priority;
  context: Record<string, unknown>;
  input: Record<string, unknown>;
  expectedOutput: string | Record<string, unknown>;
  deadline?: string | null;
  validationRules: string[];
  status: HandoffStatus;
  result: Record<string, unknown>;
  confidence?: number | null;
  notes: string;
  needsValidation: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ExecutiveBoard {
  missions: {
    total: number;
    byStatus: Record<string, number>;
  };
  handoffs: {
    total: number;
    pending: number;
    needsValidation: number;
  };
  approvals: {
    pending: number;
    total: number;
  };
  planning: {
    bySector: Record<
      string,
      { ready: number; inProgress: number; blocked: number }
    >;
  };
}

export interface SectorBoard {
  sectors: Record<
    string,
    {
      planningItems: number;
      readyItems: number;
      inProgressItems: number;
      blockedItems: number;
      completedItems: number;
      handoffsIn: number;
      handoffsOut: number;
      pendingApprovals: number;
      pendingValidations: number;
    }
  >;
}

export interface ExecutiveReport {
  generatedAt: string;
  summary: string;
  highlights: string[];
  risks: string[];
  missingData: string[];
  metrics: {
    missionsTotal: number;
    planningItemsTotal: number;
    handoffsPending: number;
    approvalsPending: number;
    validationsOpen: number;
    workflowsRunning: number;
    workflowsFailed: number;
    memoryRecordsTotal: number;
  };
  bySector: Record<
    string,
    { planningItems: number; queuedOrRunning: number; blocked: number }
  >;
}

export interface HealthCheck {
  ok: boolean;
  mode: string;
  queueDriver: string;
  notion: unknown;
}

// ── FETCH HELPER ──────────────────────────────────────────────────────────

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      // Role header para autorização (founder tem acesso total)
      "x-gmv-role": "founder",
      ...(options?.headers ?? {}),
    },
    // Next.js 16: sem cache por padrão para dados operacionais em tempo real
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new Error(`API ${path} → ${res.status}: ${text}`);
  }

  return res.json() as Promise<T>;
}

// ── API METHODS ───────────────────────────────────────────────────────────

export const api = {
  /** Saúde do sistema */
  health: () => apiFetch<HealthCheck>("/health"),

  /** Board executivo: contagens de missões, handoffs, aprovações */
  executiveBoard: () => apiFetch<ExecutiveBoard>("/api/boards/executive"),

  /** Board de setores: métricas por setor */
  sectorBoard: () => apiFetch<SectorBoard>("/api/boards/sectors"),

  /** Lista de handoffs em aberto */
  handoffBoard: () => apiFetch<Handoff[]>("/api/boards/handoffs"),

  /** Lista completa de agentes */
  agents: (filters?: {
    sector?: string;
    status?: AgentStatus;
    actorType?: ActorType;
  }) => {
    const params = new URLSearchParams();
    if (filters?.sector) params.set("sector", filters.sector);
    if (filters?.status) params.set("status", filters.status);
    if (filters?.actorType) params.set("actorType", filters.actorType);
    const qs = params.toString();
    return apiFetch<Agent[]>(`/api/agents${qs ? `?${qs}` : ""}`);
  },

  /** Detalhe de uma missão */
  mission: (id: string) =>
    apiFetch<{ mission: Mission }>(`/api/missions/${id}`),

  /** Relatório executivo gerado por IA */
  executiveReport: () => apiFetch<ExecutiveReport>("/api/reports/executive"),

  /** Histórico de relatórios executivos */
  executiveReportHistory: (limit?: number) =>
    apiFetch<unknown[]>(
      `/api/reports/executive/history${limit ? `?limit=${limit}` : ""}`
    ),

  /** Responder a um handoff (aprovar/rejeitar) */
  respondHandoff: (
    id: string,
    body: {
      status: "completed" | "rejected" | "failed" | "needs_changes";
      result?: Record<string, unknown>;
      confidence?: number;
      notes?: string;
      needs_validation?: boolean;
    }
  ) =>
    apiFetch<Handoff>(`/api/handoffs/${id}/respond`, {
      method: "POST",
      body: JSON.stringify(body),
    }),

  /** Escalonar handoff */
  escalateHandoff: (id: string, reason: string, note?: string) =>
    apiFetch(`/api/handoffs/${id}/escalate`, {
      method: "POST",
      body: JSON.stringify({ reason, note: note ?? "" }),
    }),

  /** Stats da fila */
  queueStats: () => apiFetch("/api/queue/stats"),

  /** Escalonamentos em aberto */
  escalations: (status?: "open" | "resolved") =>
    apiFetch<unknown[]>(
      `/api/escalations${status ? `?status=${status}` : ""}`
    ),

  /** Gerar relatório executivo on-demand */
  generateReport: (reason?: string) =>
    apiFetch("/api/reports/executive/generate", {
      method: "POST",
      body: JSON.stringify({
        trigger: "manual",
        reason: reason ?? "Gerado manualmente via Control Plane",
      }),
    }),
};
