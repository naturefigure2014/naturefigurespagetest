const normalizeId = (id) => id.replace(/\/index(?:\.md)?$/, "");

/**
 * @param {{ id: string, data: { contentType: string, figureIds: string[] } }} title
 * @param {{ id: string, data: { titleId?: string } }} figure
 */
export function isTitleForFigure(title, figure) {
  if (title.data.contentType !== "title") return false;
  const titleId = normalizeId(title.id);
  const figureId = normalizeId(figure.id);
  if (titleId === normalizeId(figure.data.titleId ?? "")) return true;
  if (titleId.startsWith("sculptors/") && !figureId.startsWith(`${titleId}/`)) return false;
  return title.data.figureIds.some((id) => normalizeId(id) === figureId);
}
