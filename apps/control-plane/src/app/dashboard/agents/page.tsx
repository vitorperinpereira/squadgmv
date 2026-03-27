import { api } from "@/lib/api";
import AgentsClient from "./AgentsClient";

export default async function AgentsPage() {
  let agents = await api.agents().catch(() => []);
  return <AgentsClient agents={agents} />;
}
