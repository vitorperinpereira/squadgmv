import { api } from "@/lib/api";
import MissionControlClient from "./MissionControlClient";

// Server component — fetch na hora do render, dados reais
export default async function DashboardPage() {
  // Busca os dois boards em paralelo
  const [board, sectorBoard, handoffs] = await Promise.allSettled([
    api.executiveBoard(),
    api.sectorBoard(),
    api.handoffBoard(),
  ]);

  const execBoard = board.status === "fulfilled" ? board.value : null;
  const sectors = sectorBoard.status === "fulfilled" ? sectorBoard.value : null;
  const pendingHandoffs =
    handoffs.status === "fulfilled"
      ? handoffs.value.filter((h) => h.status === "pending")
      : [];

  return (
    <MissionControlClient
      execBoard={execBoard}
      sectors={sectors}
      pendingHandoffs={pendingHandoffs}
    />
  );
}
