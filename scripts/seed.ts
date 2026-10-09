import { db, runMigrations } from "@/server/db";
import { seedDemo } from "@/server/seed/demo";

try {
  runMigrations(db);
  const r = seedDemo(db);
  console.log(`Seeded Northwind Dynamics: ${r.devices} devices, ${r.incidents} incidents, ${r.events} events.`);
} catch (e) {
  console.error("Seeding failed:", e);
  process.exit(1);
}
