export function formatDiff(n: number): string {
  if (n > 0) return `+${n.toLocaleString("ja-JP")}`;
  if (n < 0) return n.toLocaleString("ja-JP");
  return "±0";
}
