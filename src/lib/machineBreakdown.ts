import type { BalanceRecord, Machine } from "../types/domain";

export type MachineBreakdownRow = {
  machineId: string | null;
  name: string;
  total: number;
  count: number;
  hyenaTotal: number;
  setteiTotal: number;
};

function machineName(machines: Machine[], machineId: string | undefined): string {
  if (!machineId) return "(機種未設定)";
  return machines.find((m) => m.id === machineId)?.name ?? "(削除済み機種)";
}

export function buildMachineBreakdown(
  machines: Machine[],
  records: BalanceRecord[],
): MachineBreakdownRow[] {
  const rows = new Map<string, MachineBreakdownRow>();
  for (const r of records) {
    const key = r.machineId ?? "__none__";
    const row = rows.get(key) ?? {
      machineId: r.machineId ?? null,
      name: machineName(machines, r.machineId),
      total: 0,
      count: 0,
      hyenaTotal: 0,
      setteiTotal: 0,
    };
    row.total += r.diff;
    row.count += 1;
    if (r.playType === "hyena") row.hyenaTotal += r.diff;
    else if (r.playType === "settei") row.setteiTotal += r.diff;
    rows.set(key, row);
  }
  return Array.from(rows.values()).sort((a, b) => b.total - a.total);
}
