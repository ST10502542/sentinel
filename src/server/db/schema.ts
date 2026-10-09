import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

// Timestamps are integer ms since epoch (UTC). Integer pks without AUTOINCREMENT so reseeding restarts ids at 1.
export const device = sqliteTable("device", {
  id: integer("id").primaryKey(),
  hostname: text("hostname").notNull().unique(),
  kind: text("kind", { enum: ["server", "workstation", "laptop", "network", "printer"] }).notNull(),
  ip: text("ip").notNull(),
  os: text("os"),
});

export const incident = sqliteTable("incident", {
  id: integer("id").primaryKey(),
  type: text("type").notNull(),
  severity: text("severity", { enum: ["critical", "high", "medium"] }).notNull(),
  title: text("title").notNull(),
  deviceId: integer("device_id").notNull().references(() => device.id),
  ip: text("ip").notNull(),
  detectedAt: integer("detected_at").notNull(),
  state: text("state", { enum: ["open", "investigating", "resolved"] }).notNull().default("open"),
  updatedAt: integer("updated_at").notNull(),
});

export const event = sqliteTable(
  "event",
  {
    id: integer("id").primaryKey(),
    incidentId: integer("incident_id").references(() => incident.id),
    deviceId: integer("device_id").notNull().references(() => device.id),
    occurredAt: integer("occurred_at").notNull(),
    kind: text("kind").notNull(),
    message: text("message").notNull(),
    sourceIp: text("source_ip"),
  },
  (t) => [index("event_incident_idx").on(t.incidentId)],
);
