// すろらぼ(slolaboratory.com)の機種解析記事一覧を取得し、
// src/data/slolabMachines.json(機種名と記事URLの静的スナップショット)を生成する。
// 実行: npm run slolab:update (デプロイ前に手動で実行する想定)
import { writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const API = "https://slolaboratory.com/wp-json/wp/v2/posts";
const CATEGORY_ID = 53;
const MIN_ROWS = 200;
const OUT_PATH = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../src/data/slolabMachines.json",
);

const NAMED_ENTITIES = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  hellip: "…",
};

// title.renderedに含まれるHTMLエンティティ(&#8217; / &#039; / &#x2019; / &amp; / &nbsp; など)を文字に戻す
function decodeEntities(s) {
  return s.replace(/&(#\d+|#x[0-9a-f]+|amp|lt|gt|quot|apos|nbsp|hellip);/gi, (_, code) => {
    const lower = code.toLowerCase();
    if (lower.startsWith("#x")) return String.fromCodePoint(Number.parseInt(lower.slice(2), 16));
    if (lower.startsWith("#")) return String.fromCodePoint(Number.parseInt(lower.slice(1), 10));
    return NAMED_ENTITIES[lower];
  });
}

// タイトルに混ざるHTMLタグ(<span>等)を除いてからエンティティを戻す
function toPlainTitle(rendered) {
  return decodeEntities(rendered.replace(/<[^>]*>/g, "")).trim();
}

async function fetchPage(page) {
  const url = `${API}?categories=${CATEGORY_ID}&per_page=100&page=${page}&_fields=title,link`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  const totalPages = Number(res.headers.get("x-wp-totalpages") ?? "1");
  const posts = await res.json();
  return { posts, totalPages };
}

async function main() {
  const rows = [];
  let totalPages = 1;
  for (let page = 1; page <= totalPages; page++) {
    const result = await fetchPage(page);
    totalPages = result.totalPages;
    for (const post of result.posts) {
      rows.push({ name: toPlainTitle(post.title.rendered), url: post.link });
    }
  }

  // 未対応のエンティティが残っていたら、壊れた名前を書き込まないよう中止する
  const undecoded = rows.filter((row) => /&[a-z]+;/i.test(row.name));
  if (undecoded.length > 0) {
    throw new Error(
      `未デコードのHTMLエンティティが残っています。書き込みを中止しました: ${undecoded.map((r) => r.name).join(", ")}`,
    );
  }

  // URL単位で重複を除き、名前順に並べる
  const byUrl = new Map();
  for (const row of rows) {
    if (row.name && row.url && !byUrl.has(row.url)) byUrl.set(row.url, row);
  }
  const entries = [...byUrl.values()].sort((a, b) => a.name.localeCompare(b.name, "ja"));

  if (entries.length < MIN_ROWS) {
    throw new Error(
      `取得件数が少なすぎます(${entries.length}件 < ${MIN_ROWS}件)。書き込みを中止しました`,
    );
  }

  writeFileSync(OUT_PATH, `${JSON.stringify(entries, null, 1)}\n`);
  console.log(`${entries.length}件を書き込みました: ${OUT_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
