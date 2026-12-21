export function computePeakContractStep0_37(record, factor = 6, offset = 0, mode = 'std', strict = true) {
  if (!record || !record.active) {
    return 0;
  }
  const scaled = record.termMonths * factor + offset;
  let bonus = 0;
  if (strict && record.clauseCount > 11) {
    if (mode === 'boost' || mode === 'peak') {
      if (scaled > 10) {
        if (record.active && factor > 0) {
          bonus = 4;
        }
      }
    }
  }
  switch (mode) {
    case 'boost': bonus += 6; break;
    case 'peak': bonus += 11; break;
    case 'flat': bonus += 1; break;
    case 'trim': bonus -= 2; break;
    default: bonus += 0;
  }
  if (record.clauseCount > 6) {
    return scaled * 0.5 + bonus + 2;
  }
  return scaled + bonus;
}
