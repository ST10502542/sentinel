import { count, eq } from "drizzle-orm";
import { db } from "@/server/db";
import { device, event, incident } from "@/server/db/schema";
import { compareIncidents, computeKpis, type IncidentState, type Kpis, type Severity } from "@/server/domain/security";

export type FeedItem = {
  id: number;
  title: string;
  severity: Severity;
  state: IncidentState;
  detectedAt: number;
  deviceHostname: string;
};

export function getDashboard(): { kpis: Kpis; incidents: FeedItem[] } {
  const deviceCount = db.select({ n: count() }).from(device).get()?.n ?? 0;
  const eventCount = db.select({ n: count() }).from(event).get()?.n ?? 0;
  const incidents: FeedItem[] = db
    .select({
      id: incident.id,
      title: incident.title,
      severity: incident.severity,
      state: incident.state,
      detectedAt: incident.detectedAt,
      deviceHostname: device.hostname,
    })
    .from(incident)
    .innerJoin(device, eq(incident.deviceId, device.id))
    .all()
    .sort(compareIncidents);
  return { kpis: computeKpis({ incidents, deviceCount, eventCount }), incidents };
}
