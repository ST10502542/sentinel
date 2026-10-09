import { describe, expect, it } from "vitest";
import { formatCount, formatUtc } from "@/lib/format";

describe("format", () => {
  it("formatUtc renders a fixed UTC shape", () => {
    expect(formatUtc(Date.UTC(2026, 9, 9, 23, 59))).toBe("Oct 09, 2026, 23:59 UTC");
  });
  it("formatUtc uses 00 not 24 after midnight", () => {
    expect(formatUtc(Date.UTC(2026, 9, 10, 0, 1))).toContain("Oct 10, 2026, 00:01");
  });
  it("formatCount groups thousands", () => {
    expect(formatCount(12482)).toBe("12,482");
  });
});
