import { createHash } from "node:crypto";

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
 */
export function cacheKeyFor(entries) {
  const hash = createHash("sha256");
  for (const entry of entries) {
    hash.update(entry.id);
    hash.update("\0");
    hash.update(entryFingerprint(entry));
    hash.update("\0");
  }
  return hash.digest("hex");
}
