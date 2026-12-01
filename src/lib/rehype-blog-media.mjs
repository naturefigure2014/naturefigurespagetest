// ブログ記事用: 画像の段落を figure に、ツイートURLだけの段落を埋め込み用 blockquote に変換する。
const TWEET_URL = /^https?:\/\/(?:www\.)?(?:twitter|x)\.com\/(\w+)\/status\/(\d+)/;

const isBlank = (node) => node.type === "text" && node.value.trim() === "";
const isBreak = (node) => node.type === "element" && node.tagName === "br";
const meaningful = (children) => children.filter((node) => !isBlank(node) && !isBreak(node));

function tweetUrl(paragraph) {
  const [only, ...rest] = meaningful(paragraph.children);
  if (!only || rest.length) return null;
  const href = only.type === "element" && only.tagName === "a" ? only.properties?.href : only.type === "text" ? only.value.trim() : null;
  const match = typeof href === "string" ? href.match(TWEET_URL) : null;
  return match ? `https://twitter.com/${match[1]}/status/${match[2]}` : null;
}

function toFigure(img) {
  const caption = img.properties?.title;
  delete img.properties.title;
  const children = [img];
  if (caption) children.push({ type: "element", tagName: "figcaption", properties: {}, children: [{ type: "text", value: String(caption) }] });
  return { type: "element", tagName: "figure", properties: {}, children };
}

function walk(node) {
  if (!node.children) return;
  node.children = node.children.map((child) => {
    if (child.type !== "element" || child.tagName !== "p") {
      walk(child);
      return child;
    }
    const items = meaningful(child.children);
    if (items.length && items.every((n) => n.type === "element" && n.tagName === "img")) {
      return {
        type: "element",
        tagName: "div",
        properties: { className: ["photo-group"], dataCount: Math.min(items.length, 2) },
        children: items.map(toFigure)
      };
    }
    const url = tweetUrl(child);
    if (url) {
      return {
        type: "element",
        tagName: "blockquote",
        properties: { className: ["twitter-tweet"] },
        children: [{ type: "element", tagName: "a", properties: { href: url }, children: [{ type: "text", value: url }] }]
      };
    }
    return child;
  });
}

export default function rehypeBlogMedia() {
  return (tree, file) => {
    if (!/[\\/]content[\\/]blog[\\/]/.test(file.path ?? "")) return;
    walk(tree);
  };
}
