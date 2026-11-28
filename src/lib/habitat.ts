import { readFileSync } from "node:fs";
import { join } from "node:path";
import { load } from "js-yaml";
import { getSpeciesEntries } from "./species";

let habitatThemes: Map<string, string[]> | undefined;

// src/data/habitat-themes.yaml（種 → 生息域・地域テーマの対応表）を読み込む
export const getHabitatThemesBySpecies = (): Map<string, string[]> => {
  if (!habitatThemes) {
    const file = join(process.cwd(), "src", "data", "habitat-themes.yaml");
    const parsed = load(readFileSync(file, "utf8")) as
      | { species?: Record<string, string[] | undefined> }
      | undefined;
    habitatThemes = new Map(
      Object.entries(parsed?.species ?? {}).map(([species, themes]) => [
        species,
        themes ?? []
      ])
    );
  }
  return habitatThemes;
};

type FigureThemeData = Parameters<typeof getSpeciesEntries>[0] & {
  themes?: string[];
};

// フィギュアの実効テーマ = index.md の themes + 種から対応表で導出される生息域・地域テーマ
export const getEffectiveThemes = (data: FigureThemeData): Set<string> => {
  const themes = new Set<string>(data.themes ?? []);
  const bySpecies = getHabitatThemesBySpecies();
  for (const entry of getSpeciesEntries(data)) {
    for (const theme of bySpecies.get(entry.species) ?? []) themes.add(theme);
  }
  return themes;
};
