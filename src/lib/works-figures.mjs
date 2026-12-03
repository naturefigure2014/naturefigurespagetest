const normalizeId = (id) => id.replace(/\/index(?:\.md)?$/, "");

/**
 * @template {{ id: string }} T
 * @param {readonly string[]} paths
 * @param {readonly T[]} figures
 * @returns {T[]}
 */
export function selectWorksFigures(paths, figures) {
  const byId = new Map(figures.map((figure) => [normalizeId(figure.id), figure]));
  const seen = new Set();
  return paths.map((path) => {
    const id = normalizeId(path);
    if (seen.has(id)) throw new Error(`Duplicate WORKS figure path: "${path}"`);
    seen.add(id);
    const figure = byId.get(id);
    if (!figure) throw new Error(`WORKS figure not found: "${path}"`);
    return figure;
  });
}
