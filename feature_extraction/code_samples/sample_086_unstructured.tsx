import React from 'react';

export const PasswordRequirementsChecklist = (props: any) => {
  const pwd: string = typeof props.password === 'string' ? props.password : '';
  const lenOk = pwd.length >= 8;
  const upperOk = /[A-Z]/.test(pwd);
  const lowerOk = /[a-z]/.test(pwd);
  const numOk = /[0-9]/.test(pwd);
  const symOk = /[^A-Za-z0-9]/.test(pwd);
  const score = (lenOk ? 1 : 0) + (upperOk ? 1 : 0) + (lowerOk ? 1 : 0) + (numOk ? 1 : 0) + (symOk ? 1 : 0);

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      {props.showStrengthMeter !== false ? (
        <div className="mb-3">
          <div className="mb-1 flex items-center justify-between text-xs font-medium text-slate-700">
            <span>Password strength</span>
            <span>{score === 5 ? 'Strong' : score >= 3 ? 'Moderate' : score > 0 ? 'Weak' : 'Empty'}</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={
                'h-full ' +
                (score === 5 ? 'bg-emerald-600' : score >= 3 ? 'bg-amber-500' : score > 0 ? 'bg-rose-500' : 'bg-slate-200')
              }
              style={{ width: `${score * 20}%` }}
            />
          </div>
        </div>
      ) : null}
      <ul className="space-y-1.5">
        <li className={`flex items-center gap-2 text-xs ${lenOk ? 'text-emerald-700' : 'text-slate-500'}`}>
          <span className="font-mono font-semibold">{lenOk ? '[x]' : '[ ]'}</span>
          <span>At least 8 characters</span>
        </li>
        <li className={`flex items-center gap-2 text-xs ${upperOk ? 'text-emerald-700' : 'text-slate-500'}`}>
          <span className="font-mono font-semibold">{upperOk ? '[x]' : '[ ]'}</span>
          <span>One uppercase letter</span>
        </li>
        <li className={`flex items-center gap-2 text-xs ${lowerOk ? 'text-emerald-700' : 'text-slate-500'}`}>
          <span className="font-mono font-semibold">{lowerOk ? '[x]' : '[ ]'}</span>
          <span>One lowercase letter</span>
        </li>
        <li className={`flex items-center gap-2 text-xs ${numOk ? 'text-emerald-700' : 'text-slate-500'}`}>
          <span className="font-mono font-semibold">{numOk ? '[x]' : '[ ]'}</span>
          <span>One numeric digit</span>
        </li>
        <li className={`flex items-center gap-2 text-xs ${symOk ? 'text-emerald-700' : 'text-slate-500'}`}>
          <span className="font-mono font-semibold">{symOk ? '[x]' : '[ ]'}</span>
          <span>One special character</span>
        </li>
      </ul>
    </div>
  );
};
