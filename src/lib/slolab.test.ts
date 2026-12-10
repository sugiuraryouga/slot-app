import { describe, expect, it } from "vitest";
import machineList from "../data/machineList.json";
import slolabMachines from "../data/slolabMachines.json";
import { findSlolabEntry, normalizeMachineKey, suggestSlolabNames } from "./slolab";

function urlOf(name: string): string | undefined {
  return slolabMachines.find((e) => e.name === name)?.url;
}

describe("normalizeMachineKey", () => {
  it("absorbs full-width characters, spaces and the L/パチスロ prefixes", () => {
    expect(normalizeMachineKey("Ｌパチスロ からくりサーカス２")).toBe(
      normalizeMachineKey("からくりサーカス2"),
    );
  });

  it("strips stacked prefixes repeatedly", () => {
    expect(normalizeMachineKey("ＬＢパチスロ 獣王")).toBe("獣王");
    expect(normalizeMachineKey("スマスロ パチスロ 獣王")).toBe("獣王");
  });

  it("strips a SLOT prefix as a whole word", () => {
    expect(normalizeMachineKey("SLOT とある科学の超電磁砲")).toBe("とある科学の超電磁砲");
    expect(normalizeMachineKey("ＳＬＯＴ忍者じゃじゃ丸くん")).toBe("忍者じゃじゃ丸くん");
  });

  it("removes parenthesized readings and a trailing ver.", () => {
    expect(normalizeMachineKey("海門（うなと）決戦")).toBe("海門決戦");
    expect(normalizeMachineKey("解き放たれし槍撃ｖｅｒ．")).toBe("解き放たれし槍撃");
    expect(normalizeMachineKey("ver")).toBe("ver");
  });

  it("keeps the long vowel mark and does not strip a prefix that would leave nothing", () => {
    expect(normalizeMachineKey("マイジャグラー")).toBe("マイジャグラー");
    expect(normalizeMachineKey("スマスロ")).toBe("スマスロ");
  });
});

describe("findSlolabEntry", () => {
  it("matches names that differ only in symbols", () => {
    expect(findSlolabEntry("押忍！番長番付")?.url).toBe(urlOf("押忍！番長番付"));
    expect(findSlolabEntry("押忍番長番付")?.url).toBe(urlOf("押忍！番長番付"));
  });

  it("matches across prefixes and roman numerals", () => {
    expect(findSlolabEntry("スマスロ 獣王")?.url).toBe(urlOf("スマスロ 獣王"));
    expect(findSlolabEntry("獣王")?.url).toBe(urlOf("スマスロ 獣王"));
    expect(findSlolabEntry("マイジャグラーⅥ")?.url).toBe(urlOf("マイジャグラーⅥ"));
  });

  it("does not match a different version of the same series", () => {
    expect(findSlolabEntry("マイジャグラーⅤ")).toBeNull();
  });

  it("returns null for unknown or too-short names", () => {
    expect(findSlolabEntry("存在しないテスト機種ほげほげ")).toBeNull();
    expect(findSlolabEntry("ジャグ")).toBeNull();
    expect(findSlolabEntry("")).toBeNull();
  });

  it("returns null when containment is ambiguous", () => {
    // 「カバネリ」は複数の記事名に含まれるため1件に絞れない
    expect(findSlolabEntry("カバネリ")).toBeNull();
  });

  it("ignores furigana in parentheses and picks the specific article", () => {
    expect(findSlolabEntry("スマスロ 甲鉄城のカバネリ 海門（うなと）決戦")?.url).toBe(
      urlOf("スマスロ 甲鉄城のカバネリ 海門決戦"),
    );
  });

  it("does not match a longer article name that merely contains the input mid-string", () => {
    // 「A-SLOT＋ この素晴らしい世界に祝福を！」は別機種なので当てない
    expect(findSlolabEntry("パチスロこの素晴らしい世界に祝福を！")).toBeNull();
  });

  it("matches a name with a trailing ver. to its article", () => {
    expect(findSlolabEntry("アナザーゴッドハーデス‐解き放たれし槍撃ｖｅｒ．‐")?.url).toBe(
      urlOf("Sアナザーゴッドハーデス 解き放たれし槍撃"),
    );
  });

  it("returns the same cached result for repeated lookups", () => {
    expect(findSlolabEntry("スマスロ 獣王")).toBe(findSlolabEntry("スマスロ 獣王"));
  });

  it("matches most of the bundled default machine list (regression guard)", () => {
    const matched = machineList.filter((name) => findSlolabEntry(name) !== null);
    expect(matched.length).toBeGreaterThanOrEqual(55);
  });
});

describe("suggestSlolabNames", () => {
  it("returns an empty list for empty input", () => {
    expect(suggestSlolabNames("")).toEqual([]);
    expect(suggestSlolabNames("  ")).toEqual([]);
  });

  it("returns at most 8 names containing the input, best match first", () => {
    const names = suggestSlolabNames("番長");
    expect(names.length).toBeGreaterThan(0);
    expect(names.length).toBeLessThanOrEqual(8);
    for (const name of names) expect(name).toContain("番長");
    // いずれも部分一致なので、同順位は短い名前が先に来る
    const lengths = names.map((n) => n.length);
    expect(lengths).toEqual([...lengths].sort((a, b) => a - b));
  });

  it("ranks an exact key match before prefix and partial matches", () => {
    const names = suggestSlolabNames("獣王");
    expect(names[0]).toBe("スマスロ 獣王");
  });

  it("respects the limit", () => {
    expect(suggestSlolabNames("ジャグラー", 2)).toHaveLength(2);
  });
});

describe("slolabMachines.json", () => {
  it("has well-formed entries with decoded names", () => {
    expect(slolabMachines.length).toBeGreaterThanOrEqual(200);
    for (const entry of slolabMachines) {
      expect(entry.name).not.toBe("");
      expect(entry.url.startsWith("https://slolaboratory.com/")).toBe(true);
      expect(entry.name).not.toContain("&#");
      expect(entry.name).not.toContain("&amp;");
    }
  });
});
