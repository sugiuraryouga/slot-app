import slolabMachines from "../data/slolabMachines.json";

export type SlolabEntry = { name: string; url: string };

// 比較時に無視する記号類(長音記号「ー」は機種名の一部なので残す)
const IGNORED_CHARS = /[\s\-‐‑–—～~・:：!！?？☆★’'"“”.,、。()（）【】「」/]/g;
const PREFIX = /^(slot|lb|l|s|スマスロ|パチスロ|スロット)/;
// 括弧書きの読み仮名など(例: 海門（うなと）決戦)。NFKC後は半角括弧になる
const PARENTHESIZED = /\([^()]*\)/g;
const VER_SUFFIX = "ver";

// 機種名の表記ゆれ(全角/半角・空白・記号・読み仮名・末尾の「ver.」・「スマスロ」「L」などの接頭辞)を吸収した比較用キー
export function normalizeMachineKey(s: string): string {
  let key = s.normalize("NFKC").toLowerCase().replace(PARENTHESIZED, "").replace(IGNORED_CHARS, "");
  if (key.endsWith(VER_SUFFIX) && key.length > VER_SUFFIX.length) {
    key = key.slice(0, -VER_SUFFIX.length);
  }
  for (let i = 0; i < 3; i++) {
    const stripped = key.replace(PREFIX, "");
    if (stripped === key || stripped === "") break;
    key = stripped;
  }
  return key;
}

type IndexedEntry = SlolabEntry & { key: string };

// 照合用インデックスはモジュール読み込み時に一度だけ作る
const INDEX: IndexedEntry[] = (slolabMachines as SlolabEntry[]).map((e) => ({
  ...e,
  key: normalizeMachineKey(e.name),
}));
const BY_KEY = new Map<string, IndexedEntry[]>();
for (const entry of INDEX) {
  const list = BY_KEY.get(entry.key);
  if (list) list.push(entry);
  else BY_KEY.set(entry.key, [entry]);
}

const MIN_CONTAIN_LENGTH = 4;
const VERSION_CHAR = /[0-9ivx]/;

function splitByLength(a: string, b: string): [string, string] {
  return a.length <= b.length ? [a, b] : [b, a];
}

// 候補キーが入力キーに含まれるか、候補キーが入力キーで始まるか(短い方は4文字以上)。
// 候補の方が長い場合に途中一致まで許すと「A-SLOT＋ ○○」のような別機種に誤って当たるため前方一致に限る
function isCandidate(inputKey: string, candidateKey: string): boolean {
  if (Math.min(inputKey.length, candidateKey.length) < MIN_CONTAIN_LENGTH) return false;
  return candidateKey.length > inputKey.length
    ? candidateKey.startsWith(inputKey)
    : inputKey.includes(candidateKey);
}

// 含まれた位置の直後に数字やローマ数字が続く場合は別バージョンの機種とみなす
// (例: マイジャグラーⅤ「…v」とマイジャグラーⅥ「…vi」)
function isVersionMismatch(a: string, b: string): boolean {
  const [shorter, longer] = splitByLength(a, b);
  const next = longer.charAt(longer.indexOf(shorter) + shorter.length);
  return VERSION_CHAR.test(next);
}

// 機種名に対応するすろらぼの記事を探す。確実に1件に絞れない場合はnull
function lookupSlolabEntry(name: string): SlolabEntry | null {
  const key = normalizeMachineKey(name);
  if (key === "") return null;

  const exact = BY_KEY.get(key);
  if (exact) return exact.length === 1 ? { name: exact[0].name, url: exact[0].url } : null;

  const contained = INDEX.filter((e) => isCandidate(key, e.key));
  // より具体的な候補を優先する(他の候補キーに含まれる短い候補は除外)
  const candidates = contained.filter(
    (e) => !contained.some((other) => other.key !== e.key && other.key.includes(e.key)),
  );
  if (candidates.length !== 1) return null;
  const [match] = candidates;
  if (isVersionMismatch(key, match.key)) return null;
  return { name: match.name, url: match.url };
}

// 同じ機種名で何度も描画されるため、照合結果を機種名(生の文字列)ごとにキャッシュする
const lookupCache = new Map<string, SlolabEntry | null>();

export function findSlolabEntry(name: string): SlolabEntry | null {
  const cached = lookupCache.get(name);
  if (cached !== undefined) return cached;
  const result = lookupSlolabEntry(name);
  lookupCache.set(name, result);
  return result;
}

// 入力途中の文字列に対する公式機種名の候補(完全一致→前方一致→部分一致、同順位は短い名前を優先)
export function suggestSlolabNames(input: string, limit = 8): string[] {
  const key = normalizeMachineKey(input);
  if (key === "") return [];

  const ranked: { name: string; rank: number }[] = [];
  for (const entry of INDEX) {
    let rank: number;
    if (entry.key === key) rank = 0;
    else if (entry.key.startsWith(key)) rank = 1;
    else if (entry.key.includes(key)) rank = 2;
    else continue;
    ranked.push({ name: entry.name, rank });
  }
  ranked.sort((a, b) => a.rank - b.rank || a.name.length - b.name.length);
  return ranked.slice(0, limit).map((r) => r.name);
}
