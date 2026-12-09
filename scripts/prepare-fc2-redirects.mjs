import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { load } from "js-yaml";

const hash = (data) => createHash("sha256").update(data).digest("hex");
const safeSegment = (segment) => /^[A-Za-z0-9._-]+$/.test(segment)
  ? segment
  : `u-${hash(segment).slice(0, 16)}`;

function filesUnder(directory, ignored = new Set()) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    if (ignored.has(entry.name.toLowerCase())) return [];
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return filesUnder(fullPath, ignored);
    return entry.isFile() ? [fullPath] : [];
  });
}

function frontmatter(file) {
  const content = readFileSync(file, "utf8");
  const match = content.match(/^---\s*\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) throw new Error(`Missing frontmatter: ${file}`);
  return load(match[1]);
}

function route(prefix, relativeDirectory) {
  return `/${prefix}/${relativeDirectory.split(path.sep).map(safeSegment).join("/")}/`;
}

export function buildRedirectPlan(oldRoot, contentRoot) {
  const figureRoot = path.join(contentRoot, "figures");
  const blogRoot = path.join(contentRoot, "blog");
  const oldFiles = filesUnder(oldRoot, new Set(["_vti_cnf", "_vti_pvt", "test"]))
    .filter((file) => /\.html?$/i.test(file));
  const oldByRelativePath = new Map(oldFiles.map((file) => [path.relative(oldRoot, file).toLowerCase(), file]));
  const destinations = new Map();
  const reasons = new Map();
  const backupsByHash = new Map();

  for (const file of filesUnder(figureRoot)) {
    if (path.basename(path.dirname(file)) !== "_legacy" || !/\.html\.bak$/i.test(file)) continue;
    const targetDirectory = path.dirname(path.dirname(file));
    if (!existsSync(path.join(targetDirectory, "index.md"))) continue;
    const digest = hash(readFileSync(file));
    const target = route("figures", path.relative(figureRoot, targetDirectory));
    const targets = backupsByHash.get(digest) ?? new Set();
    targets.add(target);
    backupsByHash.set(digest, targets);
  }

  function add(oldFile, target, evidence) {
    const relative = path.relative(oldRoot, oldFile);
    if (relative.split(path.sep).some((segment) => !/^[A-Za-z0-9._-]+$/.test(segment))) {
      reasons.set(oldFile, "FC2で利用できない可能性がある旧パス");
      return;
    }
    const existing = destinations.get(oldFile);
    if (existing && existing.target !== target) {
      throw new Error(`Conflicting destinations for ${oldFile}: ${existing.target}, ${target}`);
    }
    destinations.set(oldFile, { source: relative.split(path.sep).join("/"), target, evidence });
  }

  for (const file of oldFiles) {
    const targets = backupsByHash.get(hash(readFileSync(file)));
    if (targets?.size === 1) add(file, [...targets][0], "旧HTMLバックアップとSHA-256が一致");
    else if (targets?.size > 1) reasons.set(file, "複数の移行先に一致");
  }

  for (const file of filesUnder(blogRoot)) {
    if (path.basename(file) !== "index.md") continue;
    const data = frontmatter(file);
    if (!data?.legacyPath) continue;
    if (!/^\/blog\/[A-Za-z0-9._-]+\.html$/i.test(data.legacyPath)) {
      throw new Error(`Unsupported legacyPath in ${file}: ${data.legacyPath}`);
    }
    const oldFile = oldByRelativePath.get(data.legacyPath.slice(1).replaceAll("/", path.sep).toLowerCase());
    if (!oldFile) throw new Error(`Legacy blog page not found: ${data.legacyPath}`);
    add(oldFile, route("blog", path.relative(blogRoot, path.dirname(file))), "ブログのlegacyPath");
  }

  return {
    redirects: [...destinations.values()].sort((a, b) => a.source.localeCompare(b.source)),
    unmatched: oldFiles.filter((file) => !destinations.has(file)).map((file) => ({
      source: path.relative(oldRoot, file).split(path.sep).join("/"),
      reason: reasons.get(file) ?? "移行先を特定できない"
    })).sort((a, b) => a.source.localeCompare(b.source))
  };
}

export function renderRedirect(target) {
  if (!/^\/(?:[A-Za-z0-9_-][A-Za-z0-9._-]*\/)+$/.test(target)) {
    throw new Error(`Unsafe destination: ${target}`);
  }
  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="robots" content="noindex">
<meta http-equiv="refresh" content="1;url=${target}">
<title>ページを移転しました</title>
<script>location.replace(${JSON.stringify(target)} + location.search + location.hash);</script>
</head>
<body><p>ページを移転しました。移動しない場合は<a href="${target}">こちら</a>を開いてください。</p></body>
</html>
`;
}

function main() {
  const [oldRootArg, contentRootArg, outputArg] = process.argv.slice(2);
  if (!oldRootArg || !contentRootArg || !outputArg || process.argv.length !== 5) {
    throw new Error("Usage: node scripts/prepare-fc2-redirects.mjs <old-site> <content-root> <new-output-directory>");
  }
  const oldRoot = path.resolve(oldRootArg);
  const contentRoot = path.resolve(contentRootArg);
  const output = path.resolve(outputArg);
  if (existsSync(output)) throw new Error(`Output already exists: ${output}`);
  for (const protectedRoot of [oldRoot, contentRoot]) {
    const relative = path.relative(protectedRoot, output);
    if (relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative))) {
      throw new Error(`Output must be outside source directories: ${output}`);
    }
  }
  const plan = buildRedirectPlan(oldRoot, contentRoot);
  mkdirSync(output);
  for (const redirect of plan.redirects) {
    const file = path.join(output, "redirects", ...redirect.source.split("/"));
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, renderRedirect(redirect.target), { flag: "wx" });
  }
  writeFileSync(path.join(output, "mapping.json"), JSON.stringify(plan, null, 2) + "\n", { flag: "wx" });
  console.log(`Prepared ${plan.redirects.length} redirects; ${plan.unmatched.length} pages require review. Output: ${output}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
