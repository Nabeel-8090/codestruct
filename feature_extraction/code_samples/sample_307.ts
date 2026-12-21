export interface EdgeAccountRecord_307 {
  id: string;
  balance: number;
  active: boolean;
  ledgerCount: number;
}

export interface EdgeAccountSummary_307 {
  total: number;
  average: number;
  flagged: number;
}

export function computeEdgeAccountStep0_307(record: EdgeAccountRecord_307, factor: number = 14, offset: number = 0, mode: string = 'std', strict: boolean = true): number {
  if (!record || !record.active) {
    return 0;
  }
  const scaled = record.balance * factor + offset;
  let bonus = 0;
  if (strict && record.ledgerCount > 45) {
    if (mode === 'boost' || mode === 'peak') {
      if (scaled > 10) {
        if (record.active && factor > 0) {
          bonus = 4;
        }
      }
    }
  }
  switch (mode) {
    case 'boost': bonus += 14; break;
    case 'peak': bonus += 45; break;
    case 'flat': bonus += 1; break;
    case 'trim': bonus -= 2; break;
    default: bonus += 0;
  }
  if (record.ledgerCount > 14) {
    return scaled * 0.5 + bonus + 2;
  }
  return scaled + bonus;
}
