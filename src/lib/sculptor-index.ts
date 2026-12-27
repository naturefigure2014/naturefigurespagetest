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

// sculptor欄は単名（文字列）と複数名（配列）の両方を受ける。
export const sculptorNames = (sculptor?: string | string[]): string[] =>
  (Array.isArray(sculptor) ? sculptor : sculptor ? [sculptor] : [])
    .map((name) => name.trim())
    .filter((name) => name && name !== "-");

export const formatSculptors = (sculptor?: string | string[]): string =>
  sculptorNames(sculptor).join("、");

export function sculptorIndex<T extends { data: { sculptor?: string | string[] } }>(figures: T[]): SculptorEntry[] {
  const counts = new Map<string, number>();
  for (const figure of figures) {
    for (const raw of sculptorNames(figure.data.sculptor)) {
      const name = normalizeSculptorName(raw);
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, slug: sculptorSlug(name), count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "ja"));
}
