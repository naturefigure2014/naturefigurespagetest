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

export interface SculptorIndexSetting {
  name: string;
  page?: string;
  pickup: boolean;
}

export interface SculptorLink {
  name: string;
  href: string;
}

// sculptor欄は単名（文字列）と複数名（配列）の両方を受ける。
export const sculptorNames = (sculptor?: string | string[]): string[] =>
  (Array.isArray(sculptor) ? sculptor : sculptor ? [sculptor] : [])
    .map((name) => name.trim())
    .filter((name) => name && name !== "-");

export const formatSculptors = (sculptor?: string | string[]): string =>
  sculptorNames(sculptor).join("、");

export function sculptorIndex<T extends { data: { sculptor?: string | string[]; contentType?: string } }>(figures: T[]): SculptorEntry[] {
  const counts = new Map<string, number>();
  for (const figure of figures) {
    if (figure.data.contentType !== "figure") continue;
    for (const raw of sculptorNames(figure.data.sculptor)) {
      const name = normalizeSculptorName(raw);
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, slug: sculptorSlug(name), count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "ja"));
}

export function getSculptorIndexEntry(sculptors: SculptorEntry[], name: string): SculptorEntry {
  const entry = sculptors.find((sculptor) => sculptor.name === normalizeSculptorName(name));
  if (!entry) throw new Error(`Sculptor index entry not found: "${name}"`);
  return entry;
}

export function sculptorIndexSettings(
  config: unknown,
  sculptors: SculptorEntry[],
  figures: { id: string; data: { contentType: string } }[],
): SculptorIndexSetting[] {
  if (!config || typeof config !== "object" || !("sculptors" in config) || !Array.isArray(config.sculptors)) {
    throw new Error("Sculptor index configuration must contain a sculptors array");
  }
  const seen = new Set<string>();
  return config.sculptors.map((setting: unknown) => {
    if (!setting || typeof setting !== "object" || !("name" in setting) ||
        typeof setting.name !== "string" || !setting.name.trim()) {
      throw new Error("Sculptor index configuration requires a name");
    }
    if ("pickup" in setting && typeof setting.pickup !== "boolean") {
      throw new Error(`Invalid pickup setting for "${setting.name}"`);
    }
    if ("page" in setting && (typeof setting.page !== "string" || !setting.page.trim())) {
      throw new Error(`Invalid page for "${setting.name}"`);
    }
    const name = getSculptorIndexEntry(sculptors, setting.name).name;
    if (seen.has(name)) throw new Error(`Duplicate sculptor index setting: "${name}"`);
    seen.add(name);
    const page = "page" in setting && typeof setting.page === "string" ? setting.page.trim() : undefined;
    if (page && !figures.some((figure) =>
      figure.id.replace(/\/index(?:\.md)?$/, "") === page && figure.data.contentType === "title"
    )) {
      throw new Error(`Sculptor index page not found: "${page}"`);
    }
    return { name, page, pickup: "pickup" in setting && setting.pickup === true };
  });
}

export function sculptorIndexHref(sculptor: SculptorEntry, setting?: SculptorIndexSetting): string {
  return setting?.page ? `/figures/${setting.page}/` : `/sculptors/by/${sculptor.slug}/`;
}

export function sculptorLinkTargets(sculptors: SculptorEntry[], settings: SculptorIndexSetting[]): Map<string, string> {
  const settingsByName = new Map(settings.map((setting) => [setting.name, setting]));
  return new Map(sculptors.map((sculptor) =>
    [sculptor.name, sculptorIndexHref(sculptor, settingsByName.get(sculptor.name))]
  ));
}

export function sculptorLinks(sculptor: string | string[] | undefined, targets: Map<string, string>): SculptorLink[] {
  return sculptorNames(sculptor).map((name) => {
    const href = targets.get(normalizeSculptorName(name));
    if (!href) throw new Error(`Sculptor index entry not found: "${name}"`);
    return { name, href };
  });
}
