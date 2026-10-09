import { KpiCards } from "@/components/app/kpi-cards";
import { getDashboard } from "@/server/services/dashboard";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const { kpis } = getDashboard();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Security overview</h1>
      <KpiCards kpis={kpis} />
    </div>
  );
}
