import { explainIncident, INVESTIGATING_SUFFIX, RESOLVED_PREFIX } from "@/server/analyst/explain";
import { rephrase } from "@/server/analyst/ollama";
import type { IncidentDetail } from "@/server/services/incidents";

export { explainIncident };

export type AnalystReport = { label: "Rule-based" | "Local AI"; summary: string; whyItMatters: string; steps: string[] };

// shortcut: per-process cache, lost on restart; fine for a single-user local app. Successes only, so a cold-start timeout retries.
const CACHE_MAX = 50;
const cache = new Map<string, string>();

/** Local AI rewords only the factual sentence(s); the state sentence is re-attached here so it can never be dropped or altered.
 * Local AI rewords only the summary; whyItMatters and steps (so the recommended action) always come from the rule engine. */
export async function getAnalystReport(detail: IncidentDetail): Promise<AnalystReport> {
  const rule = explainIncident(detail);
  const facts = rule.summary.replace(`${RESOLVED_PREFIX} `, "").replace(` ${INVESTIGATING_SUFFIX}`, "");
  const withState = (f: string) =>
    detail.state === "resolved" ? `${RESOLVED_PREFIX} ${f}` : detail.state === "investigating" ? `${f} ${INVESTIGATING_SUFFIX}` : f;
  const key = `${detail.id}:${detail.updatedAt}`;
  const reworded = cache.get(key) ?? (await rephrase([facts]));
  if (!reworded) return { label: "Rule-based", ...rule };
  if (!cache.has(key)) {
    if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value!);
    cache.set(key, reworded);
  }
  return { label: "Local AI", ...rule, summary: withState(reworded) };
}
