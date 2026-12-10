export function formatDiff(n: number): string {
  if (n > 0) return `+${n.toLocaleString("ja-JP")}`;
  if (n < 0) return n.toLocaleString("ja-JP");
  return "±0";
}

// 稼働時間の数値表記(単位なし)。15分単位(0.25)を表せるよう小数第2位まで(例: 3.75)
export function formatHours(h: number): string {
  return (Math.round(h * 100) / 100).toLocaleString("ja-JP");
}

// 符号を付けない金額表記(正負は色で表す箇所向け)
export function formatAmount(n: number): string {
  return Math.abs(n).toLocaleString("ja-JP");
}
