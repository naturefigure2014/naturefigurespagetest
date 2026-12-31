import assert from "node:assert/strict";
import test from "node:test";
import { getSculptorIndexEntry, sculptorIndex, sculptorIndexHref, sculptorIndexSettings, sculptorLinks, sculptorLinkTargets } from "../src/lib/sculptor-index.ts";
import { cacheKeyFor } from "../src/lib/cache-key.mjs";

test("resolves the normalized name and current count from the sculptor index", () => {
  const figures = [
    { data: { contentType: "figure", sculptor: "松村 しのぶ" } },
    { data: { contentType: "figure", sculptor: ["松村しのぶ", "荒木一成"] } },
    { data: { contentType: "figure", sculptor: "-" } },
  ];
  const index = sculptorIndex(figures);
  const entry = getSculptorIndexEntry(index, "松村　しのぶ");
  assert.equal(entry.name, "松村しのぶ");
  assert.equal(entry.count, 2);
  assert.equal(entry.slug, getSculptorIndexEntry(index, "松村しのぶ").slug);

  const updated = getSculptorIndexEntry(sculptorIndex([...figures, { data: { contentType: "figure", sculptor: "松村しのぶ" } }]), "松村しのぶ");
  assert.equal(updated.count, 3);
  assert.notEqual(cacheKeyFor([], [JSON.stringify(entry)]), cacheKeyFor([], [JSON.stringify(updated)]));
});

test("rejects a configured name that does not exist in the index", () => {
  assert.throws(() => getSculptorIndexEntry([], "松村しのぶ"), /Sculptor index entry not found/);
});

test("configured and unconfigured sculptors link to the correct pages", () => {
  const sculptors = sculptorIndex([{ data: { contentType: "figure", sculptor: ["松村しのぶ", "荒木一成", "古田悟郎"] } }]);
  const figures = [{ id: "sculptors/MatsumuraShinobu/index", data: { contentType: "title" } }];
  const settings = sculptorIndexSettings({ sculptors: [
    { name: "松村 しのぶ", page: "sculptors/MatsumuraShinobu", pickup: true },
    { name: "荒木一成", page: "sculptors/MatsumuraShinobu" },
  ] }, sculptors, figures);
  assert.equal(settings[0].pickup, true);
  assert.equal(settings[1].pickup, false);
  assert.equal(sculptorIndexHref(getSculptorIndexEntry(sculptors, "松村しのぶ"), settings[0]), "/figures/sculptors/MatsumuraShinobu/");
  assert.equal(sculptorIndexHref(getSculptorIndexEntry(sculptors, "荒木一成"), settings[1]), "/figures/sculptors/MatsumuraShinobu/");
  const other = getSculptorIndexEntry(sculptors, "古田悟郎");
  assert.equal(sculptorIndexHref(other), `/sculptors/by/${other.slug}/`);
  assert.equal(sculptorIndexHref(other, { name: other.name, pickup: true }), `/sculptors/by/${other.slug}/`);
});

test("rejects invalid sculptor index configuration", () => {
  const sculptors = sculptorIndex([{ data: { contentType: "figure", sculptor: "松村しのぶ" } }]);
  const figures = [{ id: "sculptors/example", data: { contentType: "figure" } }];
  assert.throws(() => sculptorIndexSettings({}, sculptors, figures), /sculptors array/);
  assert.throws(() => sculptorIndexSettings({ sculptors: [{ name: "存在しない" }] }, sculptors, figures), /entry not found/);
  assert.throws(() => sculptorIndexSettings({ sculptors: [{ name: "松村しのぶ", page: "sculptors/example" }] }, sculptors, figures), /page not found/);
  assert.throws(() => sculptorIndexSettings({ sculptors: [{ name: "松村しのぶ" }, { name: "松村 しのぶ" }] }, sculptors, figures), /Duplicate/);
  assert.throws(() => sculptorIndexSettings({ sculptors: [{ name: "松村しのぶ", pickup: "true" }] }, sculptors, figures), /Invalid pickup/);
  assert.throws(() => sculptorIndexSettings({ sculptors: [{ name: "松村しのぶ", page: "" }] }, sculptors, figures), /Invalid page/);
});

test("basic information links each credited name to the same destination as the index", () => {
  const sculptors = sculptorIndex([
    { data: { contentType: "figure", sculptor: ["松村しのぶ", "古田悟郎"] } },
  ]);
  const settings = [{ name: "松村しのぶ", page: "sculptors/MatsumuraShinobu", pickup: true }];
  const targets = sculptorLinkTargets(sculptors, settings);
  const links = sculptorLinks(["松村 しのぶ", "-", "古田悟郎"], targets);
  assert.deepEqual(links, [
    { name: "松村 しのぶ", href: "/figures/sculptors/MatsumuraShinobu/" },
    { name: "古田悟郎", href: sculptorIndexHref(getSculptorIndexEntry(sculptors, "古田悟郎")) },
  ]);
  assert.deepEqual(sculptorLinks(undefined, targets), []);
  assert.throws(() => sculptorLinks("存在しない", targets), /Sculptor index entry not found/);
  const changedTargets = sculptorLinkTargets(sculptors, []);
  assert.notEqual(cacheKeyFor([], [JSON.stringify(links)]), cacheKeyFor([], [JSON.stringify(sculptorLinks(["松村 しのぶ", "古田悟郎"], changedTargets))]));
});
