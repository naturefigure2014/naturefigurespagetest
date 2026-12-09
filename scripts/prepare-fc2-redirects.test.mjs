import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { buildRedirectPlan, renderRedirect } from "./prepare-fc2-redirects.mjs";

test("matches backups and blog legacy paths, leaving ambiguous pages untouched", (t) => {
  const root = mkdtempSync(path.join(os.tmpdir(), "fc2-redirect-test-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const old = path.join(root, "old");
  const content = path.join(root, "content");
  const write = (base, relative, value) => {
    const file = path.join(base, ...relative.split("/"));
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, value);
  };
  write(old, "old-series/index.html", "unique");
  write(old, "old-series/index2.html", "ambiguous");
  write(old, "old-series/japanese.html", "japanese");
  write(old, "blog/blog20200101.html", "blog");
  write(old, "test/index.html", "unique");
  write(content, "figures/maker/series/index.md", "---\ntitle: series\n---\n");
  write(content, "figures/maker/series/_legacy/index.html.bak", "unique");
  write(content, "figures/maker/series/_legacy/index2.html.bak", "ambiguous");
  write(content, "figures/maker/other/index.md", "---\ntitle: other\n---\n");
  write(content, "figures/maker/other/_legacy/index.html.bak", "ambiguous");
  write(content, "figures/maker/日本/index.md", "---\ntitle: 日本\n---\n");
  write(content, "figures/maker/日本/_legacy/index.html.bak", "japanese");
  write(content, "blog/2020/2020-01-01/index.md", '---\nlegacyPath: "/blog/blog20200101.html"\n---\n');

  const plan = buildRedirectPlan(old, content);
  assert.deepEqual(plan.redirects.map(({ source, target }) => [source, target]), [
    ["blog/blog20200101.html", "/blog/2020/2020-01-01/"],
    ["old-series/index.html", "/figures/maker/series/"],
    ["old-series/japanese.html", "/figures/maker/u-cf2abf0c5be326cb/"]
  ]);
  assert.deepEqual(plan.unmatched.map(({ source }) => source), ["old-series/index2.html"]);
  assert.match(plan.unmatched[0].reason, /複数/);
});

test("redirects preserve query and fragment with a fallback and reject unsafe targets", () => {
  const html = renderRedirect("/figures/maker/series/");
  assert.match(html, /location\.search \+ location\.hash/);
  assert.match(html, /http-equiv="refresh"/);
  assert.match(html, /href="\/figures\/maker\/series\/"/);
  let destination;
  const script = html.match(/<script>(.*?)<\/script>/)[1];
  runInNewContext(script, {
    location: { search: "?ref=x", hash: "#part", replace: (value) => { destination = value; } }
  });
  assert.equal(destination, "/figures/maker/series/?ref=x#part");
  assert.throws(() => renderRedirect("//example.com/"));
  assert.throws(() => renderRedirect('/figures/" onload="/'));
});
