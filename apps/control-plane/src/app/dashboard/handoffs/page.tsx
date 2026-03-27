import { api } from "@/lib/api";
import HandoffsClient from "./HandoffsClient";

export default async function HandoffsPage() {
  const handoffs = await api.handoffBoard().catch(() => []);
  const escalations = await api.escalations().catch(() => []);
  return <HandoffsClient handoffs={handoffs} escalationsCount={(escalations as unknown[]).length} />;
}
