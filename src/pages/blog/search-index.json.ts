import { getSortedCollection as getCollection } from "../../lib/content";

// ブログ全文検索用のインデックス。記事一覧ページから遅延取得される。
// 各記事のタイトル・概要・タグ・本文テキストを正規化して返す。

const normalizeId = (id: string) => id.replace(/\/index(?:\.md)?$/, "");

function bodyToText(body: string): string {
  return body
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/!\[(.*?)\]\([^)]*\)/g, "$1")
    .replace(/\[(.*?)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/[#>*`_~|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function GET() {
  const items = await getCollection("blog");
  const index = items.map((item) => {
    const text = [
      item.data.title,
      item.data.description ?? "",
      ...(item.data.tags ?? []),
      bodyToText(item.body ?? "")
    ]
      .join(" ")
      .normalize("NFKC")
      .toLowerCase();
    return [normalizeId(item.id), text];
  });

  return new Response(JSON.stringify(index), {
    headers: { "Content-Type": "application/json; charset=utf-8" }
  });
}
