import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";

function entryFingerprint(entry) {
  const hash = createHash("sha256");
  hash.update(String(entry.digest ?? ""));
  hash.update("\0");
  hash.update(JSON.stringify(entry.data ?? {}));
  hash.update("\0");
  hash.update(entry.body ?? "");
  return hash.digest("hex");
}

/**
 * Build a cacheKey for Astro's experimental incremental build from the
 * full set of content entries a page's rendering depends on. The key
 * changes whenever any of those entries' data or body changes, so a
 * page is only skipped when everything it renders from is unchanged.
 * `extraParts` mixes in additional fingerprints (e.g. dataFileHash
 * results for YAML files that are read via fs and therefore sit
 * outside the module dependency graph).
 */
export function cacheKeyFor(entries, extraParts = []) {
  const hash = createHash("sha256");
  for (const part of extraParts) {
    hash.update(String(part));
    hash.update("\0");
  }
  for (const entry of entries) {
    hash.update(entry.id);
    hash.update("\0");
    hash.update(entryFingerprint(entry));
    hash.update("\0");
  }
  return hash.digest("hex");
}

/**
 * Fingerprint a file under src/data/ (species.yaml, themes.yaml, ...)
 * by content. These files are loaded with readFileSync at runtime, so
 * Astro's module-graph invalidation does not cover them; pages that
 * render from them must include this hash in their cacheKey.
 */
export function dataFileHash(name) {
  const file = join(process.cwd(), "src", "data", name);
  return createHash("sha256").update(readFileSync(file)).digest("hex");
}
