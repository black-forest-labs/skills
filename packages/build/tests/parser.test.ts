import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, type TestContext } from "node:test";
import { parseRuleFile } from "../src/parser.js";

async function rule(t: TestContext, name: string, frontmatter = "") {
  const dir = await mkdtemp(join(tmpdir(), "bfl-rule-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const path = join(dir, name);
  await writeFile(path, `${frontmatter}# Test rule\n\nSome guidance.\n`);
  return path;
}

test("uses the longest configured filename prefix", async (t) => {
  const path = await rule(t, "core-layout-size.md");
  const parsed = await parseRuleFile(path, { core: 1, "core-layout": 2 });
  assert.equal(parsed.section, 2);
  assert.equal(parsed.rule.section, 2);
});

test("a positive integer section overrides the filename", async (t) => {
  const path = await rule(t, "core-layout.md", "---\nsection: ' +3 '\n---\n");
  assert.equal((await parseRuleFile(path, { core: 1 })).section, 3);
});

test("an explicit section can place a rule with an unmapped filename", async (t) => {
  const path = await rule(t, "aspect-ratios.md", "---\nsection: 3\n---\n");
  assert.equal((await parseRuleFile(path, { core: 1 })).section, 3);
});

test("rejects a rule with no section instead of assigning section 0", async (t) => {
  const path = await rule(t, "aspect-ratios.md");
  await assert.rejects(parseRuleFile(path, { core: 1 }), /aspect-ratios\.md.*sectionMap/);
});

for (const invalid of ["", "later", "2later", "1.5", "0", "-1"]) {
  test(`rejects invalid explicit section ${JSON.stringify(invalid)}`, async (t) => {
    const path = await rule(t, "core-layout.md", `---\nsection: ${invalid}\n---\n`);
    await assert.rejects(parseRuleFile(path, { core: 1 }), /core-layout\.md.*positive integer/);
  });
}
