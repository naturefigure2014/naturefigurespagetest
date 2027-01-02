// フィギュアの年月（販売開始／購入／撮影）を並び替えキーに変換する共通処理。
// 形式は "YYYY" / "YYYY.MM" / "YYYY.MM.DD"（月日は1桁でも可）を許容する。

export function parseFigureDate(value) {
  const m = String(value ?? "").trim().match(/^(\d{4})(?:\.(\d{1,2}))?(?:\.(\d{1,2}))?$/);
  if (!m) return undefined;
  return Number(m[1]) * 10000 + Number(m[2] ?? 0) * 100 + Number(m[3] ?? 0);
}

// 並び替えキー。販売開始（自分→親タイトル）を優先し、なければ購入、撮影の順。
export function figureDateKey(figure, title) {
  return (
    parseFigureDate(figure?.data?.releaseStart) ??
    parseFigureDate(title?.data?.releaseStart) ??
    parseFigureDate(figure?.data?.purchaseDate) ??
    parseFigureDate(figure?.data?.photographedDate)
  );
}

// 新しい順。年月がないものは末尾（同順位は元の順序を保つ）。
export function compareFiguresByDateDesc(titleForFigure) {
  return (a, b) => {
    const ka = figureDateKey(a, titleForFigure?.(a));
    const kb = figureDateKey(b, titleForFigure?.(b));
    if (ka === undefined && kb === undefined) return 0;
    if (ka === undefined) return 1;
    if (kb === undefined) return -1;
    return kb - ka;
  };
}
