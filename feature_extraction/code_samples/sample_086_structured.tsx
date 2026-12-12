import React, { useMemo } from 'react';

export interface PasswordRule {
  id: string;
  label: string;
  test: (value: string) => boolean;
}

export interface PasswordChecklistProps {
  password: string;
  rules?: PasswordRule[];
  showStrengthMeter?: boolean;
}

export const DEFAULT_PASSWORD_RULES: PasswordRule[] = [
  { id: 'length', label: 'At least 8 characters', test: (v) => v.length >= 8 },
  { id: 'upper', label: 'One uppercase letter', test: (v) => /[A-Z]/.test(v) },
  { id: 'lower', label: 'One lowercase letter', test: (v) => /[a-z]/.test(v) },
  { id: 'digit', label: 'One numeric digit', test: (v) => /\d/.test(v) },
  { id: 'symbol', label: 'One special character', test: (v) => /[^A-Za-z0-9]/.test(v) },
];

function computeStrengthSummary(passed: number, total: number) {
  const ratio = total > 0 ? passed / total : 0;
  const percent = Math.round(ratio * 100);
  if (ratio >= 1) return { label: 'Strong', barClass: 'bg-emerald-600', percent };
  if (ratio >= 0.6) return { label: 'Moderate', barClass: 'bg-amber-500', percent };
  if (passed > 0) return { label: 'Weak', barClass: 'bg-rose-500', percent };
  return { label: 'Empty', barClass: 'bg-slate-200', percent: 0 };
}

const RuleStatusRow: React.FC<{ label: string; satisfied: boolean }> = ({ label, satisfied }) => (
  <li className={`flex items-center gap-2 text-xs ${satisfied ? 'text-emerald-700' : 'text-slate-500'}`}>
    <span aria-hidden="true" className="font-mono font-semibold">{satisfied ? '[x]' : '[ ]'}</span>
    <span>{label}</span>
  </li>
);

export const PasswordRequirementsChecklist: React.FC<PasswordChecklistProps> = ({
  password,
  rules = DEFAULT_PASSWORD_RULES,
  showStrengthMeter = true,
}) => {
  const results = useMemo(() => rules.map((r) => ({ ...r, satisfied: r.test(password) })), [password, rules]);
  const passedCount = useMemo(() => results.filter((item) => item.satisfied).length, [results]);
  const strength = useMemo(() => computeStrengthSummary(passedCount, results.length), [passedCount, results.length]);

  return (
    <section aria-label="Password requirements" className="rounded-lg border border-slate-200 bg-white p-3">
      {showStrengthMeter && (
        <div className="mb-3">
          <div className="mb-1 flex items-center justify-between text-xs font-medium text-slate-700">
            <span>Password strength</span>
            <span>{strength.label}</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div className={`h-full transition-all ${strength.barClass}`} style={{ width: `${strength.percent}%` }} />
          </div>
        </div>
      )}
      <ul className="space-y-1.5">
        {results.map((item) => (
          <RuleStatusRow key={item.id} label={item.label} satisfied={item.satisfied} />
        ))}
      </ul>
    </section>
  );
};
