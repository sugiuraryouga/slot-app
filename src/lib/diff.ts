export function computeDiff(investment: number | string, payout: number | string): number {
  return (Number(payout) || 0) - (Number(investment) || 0);
}
