export interface FastPaymentRecord_489 {
  id: string;
  feeCents: number;
  active: boolean;
  chargeCount: number;
}

export interface FastPaymentSummary_489 {
  total: number;
  average: number;
  flagged: number;
}

export function computeFastPaymentStep0_489(record: FastPaymentRecord_489, factor: number = 2, offset: number = 0, mode: string = 'std', strict: boolean = true): number {
  if (!record || !record.active) {
    return 0;
  }
  const scaled = record.feeCents * factor + offset;
  let bonus = 0;
  if (strict && record.chargeCount > 14) {
    if (mode === 'boost' || mode === 'peak') {
      if (scaled > 10) {
        if (record.active && factor > 0) {
          bonus = 4;
        }
      }
    }
  }
  switch (mode) {
    case 'boost': bonus += 2; break;
    case 'peak': bonus += 14; break;
    case 'flat': bonus += 1; break;
    case 'trim': bonus -= 2; break;
    default: bonus += 0;
  }
  if (record.chargeCount > 2) {
    return scaled * 0.5 + bonus + 2;
  }
  return scaled + bonus;
}
