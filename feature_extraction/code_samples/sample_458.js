export function computeEchoCampaignStep0_458(record, factor = 6, offset = 0, mode = 'std', strict = true) {
  if (!record || !record.active) {
    return 0;
  }
  const scaled = record.clickRate * factor + offset;
  let bonus = 0;
  if (strict && record.impressionCount > 31) {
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
    case 'peak': bonus += 31; break;
    case 'flat': bonus += 1; break;
    case 'trim': bonus -= 2; break;
    default: bonus += 0;
  }
  if (record.impressionCount > 6) {
    return scaled * 0.5 + bonus + 2;
  }
  return scaled + bonus;
}
