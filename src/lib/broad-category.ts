import { getSpeciesEntries, getSpeciesGroups, type SpeciesData } from "./species";

// species.yaml のグループを、ラインナップの分類フィルタ用の大分類に束ねる。
// フィギュア側に filterTags 等の特殊タグは付けず、species から自動で引く。
const BROAD_CATEGORIES: [string, string[]][] = [
  ["哺乳類", ["霊長類", "食肉類", "齧歯・兎類", "偶蹄類", "奇蹄類", "ゾウ類", "クジラ・イルカ類", "海牛類", "コウモリ類", "有袋類", "異節類", "食虫類", "その他哺乳類"]],
  ["鳥類", ["小鳥・身近な鳥", "カラス・ハト類", "オウム・インコ類", "猛禽類", "キジ・ニワトリ類", "水鳥", "海鳥", "ペンギン類", "ブッポウソウ・カワセミ類", "キツツキ類", "オオハシ類", "ハチドリ類", "走鳥類", "その他鳥類"]],
  ["爬虫類・両生類", ["ヘビ類", "トカゲ類", "カメ類", "ワニ類", "カエル類", "イモリ・サンショウウオ類", "その他爬虫類", "その他両生類"]],
  ["魚類", ["古代魚類", "サメ・エイ類", "ウナギ・ナマズ類", "コイ・フナ類", "スズキ目の魚類", "クマノミ・スズメダイ類", "アジ類", "チョウチョウウオ・キンチャクダイ類", "ハゼ類", "ハタ類", "カジキ類", "バス類", "カジカ類", "アンコウ・カエルアンコウ類", "タツノオトシゴ類", "深海魚類", "熱帯魚類", "カレイ・ヒラメ類", "フグ・カワハギ類", "マグロ・カツオ類", "サケ・マス類", "その他魚類"]],
  ["昆虫・クモなど", ["カブトムシ・クワガタ類", "その他の甲虫類", "チョウ・ガ類", "カマキリ・ナナフシ類", "ハチ・アリ類", "トンボ類", "カメムシ類", "セミ類", "ハエ類", "その他昆虫", "バッタ・コオロギ類", "クモ類", "ムカデ・ヤスデ類", "サソリ類", "その他節足動物"]],
  ["海の生き物", ["エビ類", "カニ類", "ヤドカリ・ロブスター類", "ダンゴムシ・ワラジムシ類", "フジツボ類", "その他甲殻類", "イカ類", "タコ類", "オウムガイ類", "カタツムリ・ナメクジ類", "ウミウシ類", "巻貝類", "二枚貝類", "クリオネ類", "クラゲ・イソギンチャク類", "サンゴ類", "棘皮動物類", "尾索動物類"]],
  ["恐竜・翼竜", ["獣脚類", "竜脚類", "鳥脚類", "角竜類", "装盾類", "堅頭竜類", "翼竜類"]],
  ["古代の生物", ["古代の海生爬虫類", "古代の鳥類", "古代のアンモナイト類", "その他古生物", "古代の哺乳類", "古代の魚類", "古代の両生類", "古代の節足動物", "古生物/古代の爬虫類"]],
  ["幻獣・妖怪", ["UMA", "幻獣", "妖怪"]],
  ["その他", ["キャラクター", "分類未設定", "クマムシ類", "その他の動物", "その他/未分類"]],
];

export const BROAD_CATEGORY_ORDER = BROAD_CATEGORIES.map(([name]) => name);

const categoryByGroup = new Map<string, string>(
  BROAD_CATEGORIES.flatMap(([name, groups]) => groups.map((group) => [group, name] as const)),
);

// フィギュアの species（複数種可）から大分類を引く。species「-」や未設定は「その他」。
export function broadCategoriesForFigure(data: SpeciesData): string[] {
  const entries = getSpeciesEntries(data).filter((entry) => entry.species !== "-");
  if (entries.length === 0) return ["その他"];
  return Array.from(
    new Set(entries.map((entry) => categoryByGroup.get(entry.speciesGroup) ?? "その他")),
  );
}

// species.yaml のグループ名そのままの粒度で引く版。選択肢の並びは species.yaml のグループ順。
export const SPECIES_GROUP_ORDER = Object.keys(getSpeciesGroups());

export function speciesGroupsForFigure(data: SpeciesData): string[] {
  const entries = getSpeciesEntries(data).filter((entry) => entry.species !== "-");
  if (entries.length === 0) return ["その他"];
  return Array.from(new Set(entries.map((entry) => entry.speciesGroup)));
}
