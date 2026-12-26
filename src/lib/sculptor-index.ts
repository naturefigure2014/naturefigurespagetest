import { createHash } from "node:crypto";

// 原型制作クレジット（sculptor欄）から原型師索引を作る。
// 「菅谷 中」「菅谷中」のような空白の有無は同一人物として寄せる。
export const normalizeSculptorName = (name: string) => name.replace(/[\s　]+/g, "");

export const sculptorSlug = (name: string) =>
  `u-${createHash("sha256").update(normalizeSculptorName(name)).digest("hex").slice(0, 16)}`;

export interface SculptorEntry {
  name: string;
  slug: string;
  count: number;
}

export function sculptorIndex<T extends { data: { sculptor?: string } }>(figures: T[]): SculptorEntry[] {
  const counts = new Map<string, number>();
  for (const figure of figures) {
    const raw = figure.data.sculptor?.trim();
    if (!raw || raw === "-") continue;
    const name = normalizeSculptorName(raw);
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, slug: sculptorSlug(name), count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "ja"));
}
