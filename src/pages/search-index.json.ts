import { getSortedCollection } from "../lib/content";
import { makerNames } from "../lib/maker";
import { sculptorNames } from "../lib/sculptor-index";
import { siteUrl } from "../lib/site-url";

const normalizeContentId = (id: string) => id.replace(/\/index(?:\.md)?$/, "");

export async function GET() {
  const entries = await getSortedCollection("figures");
  const searchEntries = entries.map((entry) => {
    const { data } = entry;
    const makers = makerNames(data.maker);
    const species = [
      ...(data.speciesEntries?.map((item) => item.species) ?? []),
      data.species
    ].filter((item): item is string => Boolean(item));
    const seriesNames = data.seriesName
      ? Array.isArray(data.seriesName) ? data.seriesName : [data.seriesName]
      : [];
    const isTitle = data.contentType === "title";
    const titleParts = [
      data.title,
      data.shortTitle,
      data.titleEyebrow,
      data.titleSubtitle,
      data.title1,
      data.title2
    ].filter((item): item is string => Boolean(item));
    const keywords = [
      ...titleParts,
      ...makers,
      ...species,
      data.speciesGroup,
      data.scientificName,
      ...sculptorNames(data.sculptor),
      ...seriesNames,
      ...data.series,
      ...data.tags,
      ...data.genre,
      ...data.freetag.flatMap((tag) => [tag.label, tag.value])
    ].filter((item): item is string => Boolean(item));
    const details = [
      isTitle ? "タイトル" : "フィギュア",
      ...makers,
      ...species,
      ...seriesNames
    ].join(" ・ ");

    return {
      title: data.title,
      details,
      href: siteUrl(`/figures/${normalizeContentId(entry.id)}/`),
      searchText: keywords.join(" ")
    };
  });

  return new Response(JSON.stringify(searchEntries), {
    headers: { "Content-Type": "application/json; charset=utf-8" }
  });
}
