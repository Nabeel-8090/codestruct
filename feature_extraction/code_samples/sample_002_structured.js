const COMMON_SEQUENCES = ['1234', 'abcd', 'qwerty', 'password', 'admin', 'letmein', '0000'];

const CHARACTER_RULES = [
  { key: 'lowercase', regex: /[a-z]/, message: 'Missing lowercase letter' },
  { key: 'uppercase', regex: /[A-Z]/, message: 'Missing uppercase letter' },
  { key: 'digit', regex: /[0-9]/, message: 'Missing numeric digit' },
  { key: 'symbol', regex: /[^A-Za-z0-9]/, message: 'Missing special symbol' },
];

function evaluateCharacterClasses(password) {
  const missingReasons = [];
  let matchedCount = 0;

  for (const rule of CHARACTER_RULES) {
    if (rule.regex.test(password)) {
      matchedCount += 1;
    } else {
      missingReasons.push(rule.message);
    }
  }
  return { matchedCount, missingReasons };
}

function hasUsernameOverlap(password, username) {
  if (!username || username.trim().length < 3) {
    return false;
  }
  const normalizedPwd = password.toLowerCase();
  const normalizedUser = username.trim().toLowerCase();
  return normalizedPwd.includes(normalizedUser);
}

function containsCommonPattern(password) {
  const lowered = password.toLowerCase();
  const hasSequence = COMMON_SEQUENCES.some((seq) => lowered.includes(seq));
  const hasRepeatedRun = /(.)\1{2,}/.test(password);
  return hasSequence || hasRepeatedRun;
}

function classifyStrength(score) {
  if (score >= 80) return 'strong';
  if (score >= 55) return 'moderate';
  return 'weak';
}

export function evaluatePasswordPolicy(password, username = '', options = {}) {
  if (typeof password !== 'string' || password.length === 0) {
    return { valid: false, score: 0, level: 'weak', reasons: ['Password is required'] };
  }

  const minLength = options.minLength ?? 10;
  const reasons = [];
  let score = Math.min(40, password.length * 3);

  if (password.length < minLength) {
    reasons.push(`Minimum length is ${minLength} characters`);
    score -= 15;
  }

  const { matchedCount, missingReasons } = evaluateCharacterClasses(password);
  score += matchedCount * 12;
  reasons.push(...missingReasons);

  if (hasUsernameOverlap(password, username)) {
    reasons.push('Cannot contain the username');
    score -= 25;
  }
  if (containsCommonPattern(password)) {
    reasons.push('Avoid common sequences or repeated characters');
    score -= 20;
  }

  const boundedScore = Math.max(0, Math.min(100, score));
  return {
    valid: reasons.length === 0 && boundedScore >= 60,
    score: boundedScore,
    level: classifyStrength(boundedScore),
    reasons,
  };
}
