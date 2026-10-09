import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { db } from "@/server/db";
import { env } from "@/server/env";
import { seedDemo } from "@/server/seed/demo";
import { explainIncident } from "@/server/analyst/explain";
import { getAnalystReport } from "@/server/services/analyst";
import { getIncident, type IncidentDetail } from "@/server/services/incidents";

// SLICE-4 acceptance, Local AI paths (AC-S6-1..5). fetch is always mocked; real Ollama is never contacted.
const orig = { llm: env.ASSISTANT_LLM, model: env.OLLAMA_MODEL };
let ver = 5_000_000; // unique updatedAt per call: summary cache never leaks
const run = (id = 1) => getAnalystReport({ ...getIncident(id)!, updatedAt: ++ver });
const rule = (id = 1) => explainIncident(getIncident(id)!);
const reply = (r: unknown, init?: ResponseInit) => new Response(JSON.stringify({ response: r }), init);
const on = () => {
  env.ASSISTANT_LLM = "auto";
  env.OLLAMA_MODEL = "test-model";
};

beforeAll(() => seedDemo(db, Date.UTC(2026, 9, 9, 12, 0, 0)));
afterEach(() => {
  env.ASSISTANT_LLM = orig.llm;
  env.OLLAMA_MODEL = orig.model;
  vi.unstubAllGlobals();
});

describe("SLICE-4 Local AI acceptance", () => {
  it("AC-S6-1: unconfigured -> Rule-based, fetch never called, all 12 incidents", async () => {
    const f = vi.fn(() => Promise.reject(new Error("network")));
    vi.stubGlobal("fetch", f);
    for (let id = 1; id <= 12; id++) expect((await run(id)).label).toBe("Rule-based");
    env.ASSISTANT_LLM = "auto"; // enabled flag but no model -> still off
    env.OLLAMA_MODEL = "";
    expect((await run()).label).toBe("Rule-based");
    expect(f).not.toHaveBeenCalled();
  });

  it("AC-S6-2/5: reachable -> Local AI label, reworded summary, steps identical to rule engine", async () => {
    on();
    const reworded = `${rule().summary} Reworded.`;
    vi.stubGlobal("fetch", vi.fn(async () => reply(reworded)));
    const r = await run();
    expect(r.label).toBe("Local AI");
    expect(r.summary).toBe(reworded);
    expect(r.steps).toEqual(rule().steps);
    expect(r.steps[0]).toBe(rule().steps[0]);
  });

  it.each([
    ["model not installed (404)", async () => new Response(JSON.stringify({ error: "model not found" }), { status: 404 })],
    ["connection refused", () => Promise.reject(new TypeError("fetch failed"))],
    ["abort/timeout", () => Promise.reject(new DOMException("aborted", "AbortError"))],
    ["empty answer", async () => reply("")],
    ["whitespace answer", async () => reply("   ")],
    ["malformed JSON body", async () => new Response("not json", { status: 200 })],
    ["new number", async () => reply(`${rule().summary} 9999 more`)],
    ["new IP", async () => reply(`${rule().summary} See 192.0.2.77`)],
    ["link", async () => reply(`${rule().summary} https://evil.test`)],
    ["email", async () => reply(`${rule().summary} mail x@evil.test`)],
  ])("AC-S6-3/4: %s -> Rule-based, rule text, no throw", async (_n, impl) => {
    on();
    vi.stubGlobal("fetch", vi.fn(impl));
    const r = await run();
    expect(r.label).toBe("Rule-based");
    expect(r.summary).toBe(rule().summary);
    expect(r.steps).toEqual(rule().steps);
  });

  it.each([["resolved", "This incident has been resolved. "], ["investigating", ""]] as const)(
    "%s state sentence is re-appended even if the model omits it",
    async (state, prefix) => {
      on();
      const d: IncidentDetail = { ...getIncident(1)!, state, updatedAt: ++ver };
      const facts = explainIncident({ ...d, state: "open" }).summary;
      const f = vi.fn(async (...a: [string, RequestInit]) => (void a, reply(facts)));
      vi.stubGlobal("fetch", f);
      const r = await getAnalystReport(d);
      expect(r.label).toBe("Local AI");
      expect(JSON.parse(f.mock.calls[0][1].body as string).prompt).not.toMatch(/resolved|under investigation/);
      expect(r.summary).toBe(state === "resolved" ? `${prefix}${facts}` : `${facts} It is currently under investigation.`);
    },
  );

  it("rejects output that drops a number from the input (e.g. 24)", async () => {
    on();
    vi.stubGlobal("fetch", vi.fn(async () => reply(`Failed administrator logins from ${getIncident(1)!.ip} against ${getIncident(1)!.device.hostname}.`)));
    expect((await run()).label).toBe("Rule-based");
  });
});
