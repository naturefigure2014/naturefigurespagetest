export type MakerValue = string | string[] | undefined;

export const makerNames = (maker: MakerValue): string[] =>
  maker ? (Array.isArray(maker) ? maker : [maker]).filter((name) => name.trim() !== "") : [];

export const makerBadgeClass = (maker: string) => {
  switch (maker) {
    case "海洋堂": return "maker-kaiyodo";
    case "バンダイ": return "maker-bandai";
    case "タカラトミー": return "maker-takaratomy";
    case "タカラトミーアーツ": return "maker-takaratomy";
    case "リーメント": return "maker-re-ment";
    case "キタンクラブ": return "maker-kitan-club";
    case "ユージン": return "maker-yujin";
    default: return "maker-default";
  }
};
