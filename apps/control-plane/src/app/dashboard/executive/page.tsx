import { api } from "@/lib/api";
import ExecutiveClient from "./ExecutiveClient";

export default async function ExecutivePage() {
  const [report, board, sectorBoard] = await Promise.allSettled([
    api.executiveReport(),
    api.executiveBoard(),
    api.sectorBoard(),
  ]);

  return (
    <ExecutiveClient
      report={report.status === "fulfilled" ? report.value : null}
      execBoard={board.status === "fulfilled" ? board.value : null}
      sectorBoard={sectorBoard.status === "fulfilled" ? sectorBoard.value : null}
    />
  );
}
