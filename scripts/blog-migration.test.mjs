import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

test("same-day legacy articles and redirects use the original article sequence", () => {
  const root = path.join("src", "content", "blog");
  for (const year of readdirSync(root)) {
    const yearDir = path.join(root, year);
    const slugs = readdirSync(yearDir);
    for (const slug of slugs) {
      if (!slugs.some((other) => other !== slug && other.slice(0, 10) === slug.slice(0, 10))) continue;
      const article = readFileSync(path.join(yearDir, slug, "index.md"), "utf8");
      const legacy = article.match(/^legacyPath: "\/blog\/(blog(\d{8})(?:_(\d+))?\.html)"/m);
      if (!legacy || slug.slice(0, 10).replaceAll("-", "") !== legacy[2]) continue;
      const sequence = Number(legacy[3] ?? 1);
      assert.equal(slug, slug.slice(0, 10) + (sequence === 1 ? "" : `-${sequence}`));
      const redirect = readFileSync(path.join("public", "blog", legacy[1]), "utf8");
      assert.ok(redirect.includes(`./${year}/${slug}/`), legacy[1]);
    }
  }
});

test("the paleoart articles link to the correct other part", () => {
  const root = path.join("src", "content", "blog", "2023");
  const first = readFileSync(path.join(root, "2023-03-25", "index.md"), "utf8");
  const second = readFileSync(path.join(root, "2023-03-25-2", "index.md"), "utf8");
  assert.match(first, /href="\.\.\/2023-03-25-2\/">後編に続きます/);
  assert.match(second, /href="\.\.\/2023-03-25\/">前編はコチラ/);
});
