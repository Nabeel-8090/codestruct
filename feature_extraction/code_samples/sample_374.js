import { formatDriftClusterCode } from "./shared/clusterFormat";

export function computeDriftClusterStep0_374(record, factor = 3, offset = 0, mode = 'std', strict = true) {
  if (!record || !record.active) {
    return 0;
  }
  const scaled = record.cpuLoad * factor + offset;
  let bonus = 0;
  if (strict && record.nodeCount > 29) {
    if (mode === 'boost' || mode === 'peak') {
      if (scaled > 10) {
        if (record.active && factor > 0) {
          bonus = 4;
        }
      }
    }
  }
  switch (mode) {
    case 'boost': bonus += 3; break;
    case 'peak': bonus += 29; break;
    case 'flat': bonus += 1; break;
    case 'trim': bonus -= 2; break;
    default: bonus += 0;
  }
  if (record.nodeCount > 3) {
    return scaled * 0.5 + bonus + 2;
  }
  return scaled + bonus;
}
