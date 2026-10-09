import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { db } from "@/server/db";
import { env } from "@/server/env";
import { seedDemo } from "@/server/seed/demo";
import { explainIncident } from "@/server/analyst/explain";
import { getAnalystReport } from "@/server/services/analyst";
import { getIncident } from "@/server/services/incidents";

const orig = { llm: env.ASSISTANT_LLM, model: env.OLLAMA_MODEL };
const reply = (response: unknown, init?: ResponseInit) => new Response(JSON.stringify({ response }), init);
const enable = () => {
  env.ASSISTANT_LLM = "auto";
  env.OLLAMA_MODEL = "test-model";
};
let ver = 0; // unique updatedAt per call so the summary cache never leaks between tests
const run = (id = 1) => getAnalystReport({ ...getIncident(id)!, updatedAt: ++ver });
const ruleSummary = () => explainIncident(getIncident(1)!).summary;
const keep = () => `${ruleSummary()} (reworded)`;

beforeAll(() => seedDemo(db, Date.UTC(2026, 9, 9, 12, 0, 0)));
afterEach(() => {
  env.ASSISTANT_LLM = orig.llm;
  env.OLLAMA_MODEL = orig.model;
  vi.unstubAllGlobals();
});

describe("local AI wording", () => {
  it("off by default: no network call", async () => {
    const f = vi.fn(() => Promise.reject(new Error("network")));
    vi.stubGlobal("fetch", f);
    expect((await run()).label).toBe("Rule-based");
    env.ASSISTANT_LLM = "off";
    env.OLLAMA_MODEL = "test-model";
    expect((await run()).label).toBe("Rule-based");
    expect(f).not.toHaveBeenCalled();
  });

  it("prompt asks for short verbatim wording and keeps the model loaded", async () => {
    enable();
    const f = vi.fn(async (...a: [string, RequestInit]) => (void a, reply(keep())));
    vi.stubGlobal("fetch", f);
    await run();
    const body = JSON.parse(f.mock.calls[0][1].body as string);
    expect(body.keep_alive).toBe("30m");
    expect(body.prompt).toMatch(/at most 45 words/);
    expect(body.prompt).toMatch(/exactly as written/);
  });

  it("rejects wording that drops the IP or hostname, or runs too long; accepts one that keeps them", async () => {
    enable();
    const rule = ruleSummary();
    const ip = rule.match(/\b\d{1,3}(?:\.\d{1,3}){3}\b/)![0];
    vi.stubGlobal("fetch", vi.fn(async () => reply(rule.replace(ip, "an external address"))));
    expect((await run()).label).toBe("Rule-based");
    vi.stubGlobal("fetch", vi.fn(async () => reply(`${rule} ${"x".repeat(rule.length * 2)}`)));
    expect((await run()).label).toBe("Rule-based");
    vi.stubGlobal("fetch", vi.fn(async () => reply(rule.toUpperCase())));
    expect((await run()).label).toBe("Local AI");
  });

  it("caches a successful reword per incident id + updatedAt; failures are not cached", async () => {
    enable();
    const d = getIncident(1)!;
    const f = vi.fn(async () => reply(keep()));
    vi.stubGlobal("fetch", f);
    const a = await getAnalystReport({ ...d, updatedAt: 777_001 });
    const b = await getAnalystReport({ ...d, updatedAt: 777_001 });
    expect(b).toEqual(a);
    expect(f).toHaveBeenCalledTimes(1);
    await getAnalystReport({ ...d, updatedAt: 777_002 }); // state changed -> new key
    expect(f).toHaveBeenCalledTimes(2);

    const bad = vi.fn(() => Promise.reject(new Error("down")));
    vi.stubGlobal("fetch", bad);
    const fail = { ...d, updatedAt: 777_003 };
    expect((await getAnalystReport(fail)).label).toBe("Rule-based");
    vi.stubGlobal("fetch", f);
    expect((await getAnalystReport(fail)).label).toBe("Local AI");
  });

  it("rewords only the summary; steps and why stay rule-based", async () => {
    enable();
    vi.stubGlobal("fetch", vi.fn(async () => reply(keep())));
    const r = await run();
    const rule = explainIncident(getIncident(1)!);
    expect(r.label).toBe("Local AI");
    expect(r.summary).toBe(keep());
    expect(r.steps).toEqual(rule.steps);
    expect(r.whyItMatters).toBe(rule.whyItMatters);
  });

  it("prompt fences untrusted text and strips control characters", async () => {
    enable();
    const f = vi.fn(async (...a: [string, RequestInit]) => (void a, reply("ok")));
    vi.stubGlobal("fetch", f);
    await run();
    const body = JSON.parse(f.mock.calls[0][1].body as string);
    expect(body.prompt).toContain('"""');
    expect(body.stream).toBe(false);
  });

  it.each([
    ["network error", () => Promise.reject(new Error("down"))],
    ["http 500", async () => reply("x", { status: 500 })],
    ["timeout", () => Promise.reject(new DOMException("timed out", "TimeoutError"))],
    ["new IP", async () => reply("Attack from 198.51.100.99 happened")],
    ["link", async () => reply("See http://evil.test now")],
    ["email", async () => reply("Contact a@b now")],
    ["non-string", async () => reply(42)],
  ])("falls back to Rule-based on %s", async (_n, impl) => {
    enable();
    vi.stubGlobal("fetch", vi.fn(impl));
    const r = await run();
    expect(r.label).toBe("Rule-based");
    expect(r.summary).toBe(explainIncident(getIncident(1)!).summary);
  });

  it("caps output length and strips angle brackets", async () => {
    enable();
    vi.stubGlobal("fetch", vi.fn(async () => reply("<b>" + keep() + "</b>")));
    const r = await run();
    expect(r.label).toBe("Local AI");
    expect(r.summary).not.toMatch(/[<>]/);
  });
});
