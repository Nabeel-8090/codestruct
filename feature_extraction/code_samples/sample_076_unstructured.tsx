import React from 'react';

export const PriceTag = (props: any) => {
  const c = props.currency ? props.currency : 'USD';
  const loc = props.locale ? props.locale : 'en-US';
  const cur = typeof props.currentAmountCents === 'number' ? props.currentAmountCents : 0;
  const orig = typeof props.originalAmountCents === 'number' ? props.originalAmountCents : 0;
  const pct = orig > 0 && orig > cur ? Math.round(((orig - cur) / orig) * 100) : 0;

  return (
    <div
      className={
        pct >= 30
          ? 'price-tag price-tag-hot'
          : pct > 0
          ? 'price-tag price-tag-sale'
          : 'price-tag'
      }
      style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
    >
      <span style={{ fontWeight: 700, fontSize: cur > 50000 ? '1.35rem' : '1.1rem' }}>
        {new Intl.NumberFormat(loc, {
          style: 'currency',
          currency: c,
          minimumFractionDigits: 2,
        }).format(cur / 100)}
      </span>
      {orig > cur && orig > 0 ? (
        <del style={{ color: '#6b7280', fontSize: '0.9rem' }}>
          {new Intl.NumberFormat(loc, {
            style: 'currency',
            currency: c,
            minimumFractionDigits: 2,
          }).format(orig / 100)}
        </del>
      ) : null}
      {props.showSavingsPill !== false ? (
        pct >= 25 ? (
          <span
            style={{
              backgroundColor: '#fee2e2',
              color: '#991b1b',
              padding: '2px 8px',
              borderRadius: '999px',
              fontSize: '0.75rem',
            }}
          >
            Save {pct}% (
            {new Intl.NumberFormat(loc, { style: 'currency', currency: c }).format(
              (orig - cur) / 100
            )}
            )
          </span>
        ) : pct > 0 ? (
          <span
            style={{
              backgroundColor: '#dcfce7',
              color: '#166534',
              padding: '2px 8px',
              borderRadius: '999px',
              fontSize: '0.75rem',
            }}
          >
            Save {pct}% (
            {new Intl.NumberFormat(loc, { style: 'currency', currency: c }).format(
              (orig - cur) / 100
            )}
            )
          </span>
        ) : null
      ) : null}
      {props.taxIncludedLabel ? <small>{props.taxIncludedLabel}</small> : null}
    </div>
  );
};
