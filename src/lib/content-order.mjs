/**
 * @param {{ id: string }} a
 * @param {{ id: string }} b
 */
export function compareContentId(a, b) {
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

/**
 * @template {{ id: string }} T
 * @param {readonly T[]} entries
 * @returns {T[]}
 */
export function sortContentById(entries) {
  return [...entries].sort(compareContentId);
}

/**
 * @param {{ id: string, data: { date?: Date } }} a
 * @param {{ id: string, data: { date?: Date } }} b
 */
export function compareBlogChronology(a, b) {
  const dateDiff = (a.data.date?.getTime() ?? 0) - (b.data.date?.getTime() ?? 0);
  if (dateDiff) return dateDiff;

  /** @param {string} id */
  const sequence = (id) => id.match(/(?:^|\/)(\d{4}-\d{2}-\d{2})(?:-(\d+))?\/index(?:\.md)?$/);
  const aMatch = sequence(a.id);
  const bMatch = sequence(b.id);
  if (aMatch && bMatch && aMatch[1] === bMatch[1]) {
    const sequenceDiff = Number(aMatch[2] ?? 1) - Number(bMatch[2] ?? 1);
    if (sequenceDiff) return sequenceDiff;
  }
  return compareContentId(a, b);
}

/**
 * @template {{ id: string, data: { date?: Date, contentType: string, titleId?: string } }} T
 * @param {readonly T[]} entries
 * @param {number} limit
 * @returns {T[]}
 */
export function selectRecentFigures(entries, limit) {
  /** @param {string} id */
  const normalizeId = (id) => id.replace(/\/index(?:\.md)?$/, "");
  let candidates = entries
    .filter((entry) => entry.data.date)
    .sort((a, b) => (b.data.date?.getTime() ?? 0) - (a.data.date?.getTime() ?? 0) || compareContentId(a, b));

  while (true) {
    const recent = candidates.slice(0, limit);
    const titleIds = new Set(recent.filter((entry) => entry.data.contentType === "title").map((entry) => normalizeId(entry.id)));
    const remaining = candidates.filter((entry) =>
      entry.data.contentType !== "figure" || !entry.data.titleId || !titleIds.has(normalizeId(entry.data.titleId))
    );
    if (remaining.length === candidates.length) return recent;
    candidates = remaining;
  }
}
