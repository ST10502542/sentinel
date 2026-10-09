import { IncidentFeed } from "@/components/app/incident-feed";
import { KpiCards } from "@/components/app/kpi-cards";
import { isActive } from "@/server/domain/security";
import { getDashboard } from "@/server/services/dashboard";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const { kpis, incidents } = getDashboard();
  const open = incidents.filter((i) => isActive(i.state)).length;
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Security overview</h1>
      <KpiCards kpis={kpis} />
      <section aria-labelledby="incidents-title" className="space-y-3">
        <div className="flex items-baseline gap-3">
          <h2 id="incidents-title" className="text-lg font-semibold">
            Incidents
          </h2>
          <p className="data text-muted-foreground">{open} open</p>
        </div>
        <IncidentFeed items={incidents} />
      </section>
    </div>
  );
}
