import type { Db } from "@/server/db";
import { device, event, incident } from "@/server/db/schema";
import {
  DAY, DEVICE_COUNT, DOMAINS, ENDPOINT_OS, EVENT_COUNT, INCIDENTS, NAMED_DEVICES, PRNG_SEED, USERS,
  type SeedDevice,
} from "./data";

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type EventRow = typeof event.$inferInsert;

function chunked<T>(rows: T[], size = 500) {
  const out: T[][] = [];
  for (let i = 0; i < rows.length; i += size) out.push(rows.slice(i, i + size));
  return out;
}

/** Wipes and reseeds the demo in one synchronous transaction. Deterministic for a given `now`. */
export function seedDemo(db: Db, now: number = Date.now()): { devices: number; incidents: number; events: number } {
  const rand = mulberry32(PRNG_SEED);
  const pick = <T>(xs: T[]) => xs[Math.floor(rand() * xs.length)];

  const devices: SeedDevice[] = [...NAMED_DEVICES];
  for (let i = 1; i <= DEVICE_COUNT - NAMED_DEVICES.length; i++) {
    devices.push({
      hostname: `nw-ep-${String(i).padStart(3, "0")}`,
      kind: i % 3 === 0 ? "laptop" : "workstation",
      ip: `10.20.10.${i}`,
      os: pick(ENDPOINT_OS),
    });
  }

  return db.transaction((tx) => {
    tx.delete(event).run();
    tx.delete(incident).run();
    tx.delete(device).run();

    // Explicit ids 1..n in insertion order keep seeded ids stable.
    for (const c of chunked(devices.map((d, i) => ({ id: i + 1, ...d })))) tx.insert(device).values(c).run();
    const deviceId = new Map(devices.map((d, i) => [d.hostname, i + 1]));

    const linked: EventRow[] = [];
    INCIDENTS.forEach((inc, idx) => {
      const id = idx + 1;
      const detectedAt = now - inc.offsetMs;
      const devId = deviceId.get(inc.hostname)!;
      tx.insert(incident).values({
        id, type: inc.type, severity: inc.severity, title: inc.title, deviceId: devId, ip: inc.ip,
        detectedAt, state: inc.state, updatedAt: inc.state === "resolved" ? detectedAt + DAY : detectedAt,
      }).run();
      const msgs = inc.events.flatMap((m) => Array.from({ length: m.count }, () => m));
      msgs.forEach((m, k) =>
        linked.push({
          incidentId: id, deviceId: devId, occurredAt: detectedAt - (msgs.length - 1 - k) * inc.stepMs,
          kind: m.kind, message: m.message, sourceIp: inc.ip,
        }),
      );
    });

    const generators: (() => [string, string])[] = [
      () => ["auth_success", `Successful login for user '${pick(USERS)}'`],
      () => ["dns_query", `DNS query for ${pick(DOMAINS)}`],
      () => ["firewall_allow", `Allowed outbound TCP to 192.0.2.${1 + Math.floor(rand() * 254)}:443`],
      () => ["av_scan", "Scheduled antivirus scan completed: no threats found"],
      () => ["patch_check", "Patch status check: up to date"],
    ];
    const background: EventRow[] = [];
    for (let i = 0; i < EVENT_COUNT - linked.length; i++) {
      const dIdx = Math.floor(rand() * devices.length);
      const occurredAt = Math.floor((now - Math.floor(rand() * 30 * DAY)) / 1000) * 1000;
      const [kind, message] = generators[Math.floor(rand() * generators.length)]();
      background.push({ incidentId: null, deviceId: dIdx + 1, occurredAt, kind, message, sourceIp: devices[dIdx].ip });
    }

    for (const c of chunked([...linked, ...background])) tx.insert(event).values(c).run();
    return { devices: devices.length, incidents: INCIDENTS.length, events: linked.length + background.length };
  });
}
