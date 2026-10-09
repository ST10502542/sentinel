import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : e.name.endsWith(".tsx") ? [join(dir, e.name)] : []));

it("no component renders raw HTML (AC-S5-8)", () => {
  const files = walk("src");
  expect(files.length).toBeGreaterThan(0);
  expect(files.filter((f) => readFileSync(f, "utf8").includes("dangerouslySetInnerHTML"))).toEqual([]);
});
