import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const date = process.argv[2] ?? new Date().toLocaleDateString("sv-SE");
const suffix = process.argv[3] ? `-${process.argv[3]}` : "";
if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
  console.error("使い方: npm run new-blog -- [YYYY-MM-DD] [連番(省略可)]");
  process.exit(1);
}

const dir = join("src", "content", "blog", date.slice(0, 4), `${date}${suffix}`);
if (existsSync(dir)) {
  console.error(`既に存在します: ${dir}`);
  process.exit(1);
}
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, "index.md"), `---
title: ""
date: ${date}
category: note
# coverImage: "./001.jpg"
---

本文を書く。

画像1枚（"" 内がキャプション）:

![代替テキスト](./001.jpg "キャプション")

画像2枚（空行を入れず続けて書くと横並び）:

![代替テキスト](./002.jpg "左のキャプション")
![代替テキスト](./003.jpg "右のキャプション")

ツイート（URLだけの行）:

https://x.com/ユーザー名/status/0000000000000000000
`);
console.log(`作成しました: ${dir}\\index.md（画像は同じフォルダに置く）`);
