const utcFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  year: "numeric",
  month: "short",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** "Oct 09, 2026, 23:59 UTC" */
export function formatUtc(ms: number): string {
  return `${utcFormatter.format(ms)} UTC`;
}

export function formatCount(n: number): string {
  return n.toLocaleString("en-US");
}
