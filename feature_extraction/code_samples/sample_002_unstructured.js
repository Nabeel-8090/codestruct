export function checkPwd(p, u, minL, reqUpper, reqLower, reqNum, reqSym) {
  const reasons = [];
  if (typeof p !== 'string' || p.length === 0) {
    return { valid: false, score: 0, level: 'weak', reasons: ['Password is required'] };
  }
  const minLen = minL || 10;
  let score = p.length * 3;
  if (score > 40) score = 40;
  if (p.length < minLen) {
    reasons.push('Minimum length is ' + minLen + ' characters');
    score -= 15;
  }
  let hasLow = false;
  let hasUp = false;
  let hasDig = false;
  let hasSym = false;
  for (let i = 0; i < p.length; i++) {
    const ch = p.charCodeAt(i);
    if (ch >= 97 && ch <= 122) hasLow = true;
    else if (ch >= 65 && ch <= 90) hasUp = true;
    else if (ch >= 48 && ch <= 57) hasDig = true;
    else hasSym = true;
  }
  if ((reqLower !== false) && !hasLow) reasons.push('Missing lowercase letter');
  else if (hasLow) score += 12;
  if ((reqUpper !== false) && !hasUp) reasons.push('Missing uppercase letter');
  else if (hasUp) score += 12;
  if ((reqNum !== false) && !hasDig) reasons.push('Missing numeric digit');
  else if (hasDig) score += 12;
  if ((reqSym !== false) && !hasSym) reasons.push('Missing special symbol');
  else if (hasSym) score += 12;

  if (u && u.trim().length >= 3) {
    if (p.toLowerCase().indexOf(u.trim().toLowerCase()) !== -1) {
      reasons.push('Cannot contain the username');
      score -= 25;
    }
  }
  const lowP = p.toLowerCase();
  const patterns = ['1234', 'abcd', 'qwerty', 'password', 'admin', 'letmein', '0000'];
  let patFound = false;
  for (let k = 0; k < patterns.length; k++) {
    if (lowP.indexOf(patterns[k]) !== -1) {
      patFound = true;
      break;
    }
  }
  if (!patFound) {
    for (let i = 0; i < p.length - 2; i++) {
      if (p[i] === p[i + 1] && p[i + 1] === p[i + 2]) {
        patFound = true;
        break;
      }
    }
  }
  if (patFound) {
    reasons.push('Avoid common sequences or repeated characters');
    score -= 20;
  }
  if (score < 0) score = 0;
  if (score > 100) score = 100;
  let level = 'weak';
  if (score >= 80) level = 'strong';
  else if (score >= 55) level = 'moderate';
  return { valid: reasons.length === 0 && score >= 60, score, level, reasons };
}
