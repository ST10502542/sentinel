import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { EventHistory } from "@/components/app/event-history";
import { IncidentFeed } from "@/components/app/incident-feed";

const item = { id: 7, title: "Test <b>title</b>", severity: "critical", state: "open", detectedAt: Date.UTC(2026, 9, 9, 23, 59), deviceHostname: "nw-x-01" } as const;

describe("IncidentFeed", () => {
  it("renders one link per incident with severity word, UTC time and escaped text", () => {
    const html = renderToStaticMarkup(createElement(IncidentFeed, { items: [item] }));
    expect(html).toContain('href="/incidents/7"');
    expect(html).toContain("CRITICAL");
    expect(html).toContain("Oct 09, 2026, 23:59 UTC");
    expect(html).toContain("group-hover:text-muted-foreground");
    expect(html).not.toContain("<b>");
  });
  it("renders the empty state", () => {
    expect(renderToStaticMarkup(createElement(IncidentFeed, { items: [] }))).toContain("No incidents recorded.");
  });
});

describe("EventHistory", () => {
  it("renders the empty state", () => {
    expect(renderToStaticMarkup(createElement(EventHistory, { events: [] }))).toContain("No events recorded");
  });
  it("renders one row per event", () => {
    const events = [1, 2, 3].map((id) => ({ id, kind: "k", message: `m${id}`, occurredAt: id * 60000, sourceIp: null }));
    const html = renderToStaticMarkup(createElement(EventHistory, { events }));
    expect(html.match(/data-testid="event-row"/g)).toHaveLength(3);
    expect(html).toContain("3 events");
  });
  it("shows sourceIp only when the message lacks it", () => {
    const events = [
      { id: 1, kind: "k", message: "from 1.2.3.4", occurredAt: 1, sourceIp: "1.2.3.4" },
      { id: 2, kind: "k", message: "login", occurredAt: 2, sourceIp: "5.6.7.8" },
    ];
    const html = renderToStaticMarkup(createElement(EventHistory, { events }));
    expect(html.match(/1\.2\.3\.4/g)).toHaveLength(1);
    expect(html).toContain("5.6.7.8");
  });
});
