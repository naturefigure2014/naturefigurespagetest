/**
 * Resolve BLOG cover images.
 *
 * New posts can keep the cover image next to the article's index.md and
 * reference it with a relative path:
 *
 *   coverImage: "./001.jpg"
 *
 * Vite's import.meta.glob imports the local image and gives us the final
 * URL used by the browser (same mechanism as figure-images.ts).
 *
 * Legacy posts reference already-published files under public/ with an
 * absolute path such as "/images/blog/<hash>.webp"; those are passed
 * through with the site base applied.
 */

const blogImages = import.meta.glob(
  "../content/blog/**/*.{jpg,jpeg,png,webp,gif,JPG,JPEG,PNG,WEBP,GIF}",
  {
    eager: true,
    query: "?url",
    import: "default"
  }
) as Record<string, string>;

function normalize(value: string) {
  const parts: string[] = [];

  for (const part of value.replace(/\\/g, "/").split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") {
      if (parts.length > 0 && parts[parts.length - 1] !== "..") {
        parts.pop();
      } else {
        parts.push(part);
      }
      continue;
    }
    parts.push(part);
  }

  return parts.join("/");
}

export function resolveBlogCoverImage(
  entryId: string,
  ref: string | undefined
) {
  if (ref === undefined || ref === null || String(ref).trim() === "") {
    return undefined;
  }

  const value = String(ref).trim();

  // Allow absolute URLs or already-generated site paths (public/).
  if (
    value.startsWith("http://") ||
    value.startsWith("https://")
  ) {
    return value;
  }
  if (value.startsWith("/")) {
    const base = import.meta.env.BASE_URL.replace(/\/$/, "");
    return `${base}${value}`;
  }

  // Astro content IDs normally end in /index for an index.md entry.
  // Accept both /index and /index.md so the resolver is not sensitive to
  // how the content entry ID is represented.
  const cleanEntryId = normalize(entryId)
    .replace(/^\//, "")
    .replace(/\/index(?:\.md)?$/, "");

  const targetPath = normalize(
    `../content/blog/${cleanEntryId}/${value}`
  );
  if (!targetPath.startsWith("../content/blog/")) {
    return undefined;
  }

  const match = Object.entries(blogImages).find(
    ([path]) => normalize(path) === targetPath
  );

  return match?.[1];
}
