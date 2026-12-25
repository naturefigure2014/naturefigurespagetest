// topics の comment はプレーンテキストとして表示するが、
// [テキスト](URL) 形式のリンクだけはリンクとして表示する。
export function renderTopicComment(comment: string): string {
  const escaped = comment
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
  return escaped.replace(
    /\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]*)\)/g,
    '<a href="$2">$1</a>',
  );
}
