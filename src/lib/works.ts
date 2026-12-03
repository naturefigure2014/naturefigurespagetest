import type { CollectionEntry } from "astro:content";

type Work = CollectionEntry<"works"> & {
  data: Extract<CollectionEntry<"works">["data"], { type: string }>;
};

export function isWork(entry: CollectionEntry<"works">): entry is Work {
  return "type" in entry.data;
}
