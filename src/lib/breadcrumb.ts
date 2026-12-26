import { siteUrl } from "./site-url";
import { makerNames, type MakerValue } from "./maker";

export type BreadcrumbSegment = { label: string; href?: string };

// 専用メーカーページがあるメーカーだけ、パンくずのメーカー名からリンクする。
const MAKER_PAGE_PATHS: Record<string, string> = {
  "海洋堂": "/makers/kaiyodo/",
  "海洋堂高知": "/makers/kaiyodo/",
  "海洋堂高知・四万十ファクトリー": "/makers/kaiyodo/",
  "海洋堂高知/南国堂": "/makers/kaiyodo/",
  "バンダイ": "/makers/BANDAI/BANDAI/",
  "BANDAI SPIRITS": "/makers/BANDAI/BANDAI/",
  "いきもん": "/makers/ikimon/ikimon/",
  "キタンクラブ": "/makers/ikimon/ikimon/",
  "キタンクラブ": "/makers/ikimon/ikimon/",
  "キタンクラブ、いきもん": "/makers/ikimon/ikimon/",
  "ユージン": "/makers/TTA_yujin/TTA_yujin/",
  "タカラトミーアーツ": "/makers/TTA_yujin/TTA_yujin/",
  "ユージン・タカラトミー": "/makers/TTA_yujin/TTA_yujin/",
  "エポック社": "/makers/epoch/epoch/",
  "エポック社ラクーン事業部": "/makers/epoch/epoch/",
  "SO-TA": "/makers/SO-TA/SO-TA/",
  "スタジオソータ": "/makers/SO-TA/SO-TA/"
};

const normalizeId = (id: string) => id.replace(/\/index(?:\.md)?$/, "");

type FigureEntry = { id: string; data: { title: string } };

/**
 * パンくずの2段目（メーカー名）を返す。
 * sculptors配下ではクリエイターページ名をメーカー名の位置に置く。
 * クリエイターページ自体では「クリエイターから探す」を返す。
 * makerが未設定・「-」の場合は undefined（段を省略）。
 */
export function makerBreadcrumbSegment(
  entryId: string,
  maker: MakerValue,
  figures: FigureEntry[]
): BreadcrumbSegment | undefined {
  const normalized = normalizeId(entryId);
  if (normalized.startsWith("sculptors/")) {
    const creatorId = normalized.split("/").slice(0, 2).join("/");
    if (normalized === creatorId) {
      return { label: "クリエイターから探す", href: siteUrl("/sculptors/") };
    }
    const creator = figures.find((figure) => normalizeId(figure.id) === creatorId);
    return creator
      ? { label: creator.data.title, href: siteUrl(`/figures/${creatorId}/`) }
      : undefined;
  }

  const names = makerNames(maker).filter((name) => name !== "-");
  if (names.length === 0) return undefined;
  const label = names.join("・");
  // 専用ページがないメーカーは、その他のメーカーのページへリンクする。
  const path =
    (names.length === 1 ? MAKER_PAGE_PATHS[names[0]] : undefined) ??
    "/makers/etc/etc/";
  return { label, href: siteUrl(path) };
}

/** 親タイトルがクリエイターページ自体かどうか（メーカー段と重複するため親段を省略する判定）。 */
export function isCreatorPageId(id: string): boolean {
  const normalized = normalizeId(id);
  return normalized.startsWith("sculptors/") && normalized.split("/").length === 2;
}
