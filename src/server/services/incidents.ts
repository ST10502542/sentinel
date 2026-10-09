import { asc, eq } from "drizzle-orm";
import { db } from "@/server/db";
import { device, event, incident } from "@/server/db/schema";
import { notFound } from "@/server/errors";
import type { IncidentState, Severity } from "@/server/domain/security";

export type IncidentDetail = {
  id: number;
  type: string;
  title: string;
  severity: Severity;
  state: IncidentState;
  ip: string;
  detectedAt: number;
  updatedAt: number;
  device: { id: number; hostname: string; kind: string; ip: string; os: string | null };
  events: { id: number; kind: string; message: string; occurredAt: number; sourceIp: string | null }[];
};

/** Strict positive integer, max 9 digits, no leading zero; anything else is null. */
export function parseIncidentId(raw: string): number | null {
  return /^[1-9]\d{0,8}$/.test(raw) ? Number(raw) : null;
}

export function getIncident(id: number): IncidentDetail | null {
  const row = db
    .select({ i: incident, d: device })
    .from(incident)
    .innerJoin(device, eq(incident.deviceId, device.id))
    .where(eq(incident.id, id))
    .get();
  if (!row) return null;
  const events = db
    .select({ id: event.id, kind: event.kind, message: event.message, occurredAt: event.occurredAt, sourceIp: event.sourceIp })
    .from(event)
    .where(eq(event.incidentId, id))
    .orderBy(asc(event.occurredAt), asc(event.id))
    .all();
  const { i, d } = row;
  return {
    id: i.id,
    type: i.type,
    title: i.title,
    severity: i.severity,
    state: i.state,
    ip: i.ip,
    detectedAt: i.detectedAt,
    updatedAt: i.updatedAt,
    device: { id: d.id, hostname: d.hostname, kind: d.kind, ip: d.ip, os: d.os },
    events,
  };
}

/** One synchronous transaction: no event rows are touched, so Events Analysed never moves. */
export function setIncidentState(id: number, state: IncidentState, now: number = Date.now()) {
  return db.transaction((tx) => {
    const row = tx.select({ state: incident.state, updatedAt: incident.updatedAt }).from(incident).where(eq(incident.id, id)).get();
    if (!row) throw notFound();
    if (row.state === state) return { id, state, updatedAt: row.updatedAt, changed: false };
    tx.update(incident).set({ state, updatedAt: now }).where(eq(incident.id, id)).run();
    return { id, state, updatedAt: now, changed: true };
  });
}
