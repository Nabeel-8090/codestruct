import React, { useMemo } from 'react';

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'CAD' | 'AUD';

export interface PriceTagProps {
  currentAmountCents: number;
  originalAmountCents?: number;
  currency?: CurrencyCode;
  locale?: string;
  showSavingsPill?: boolean;
  taxIncludedLabel?: string;
}

const formatCurrency = (amountCents: number, currency: CurrencyCode, locale: string): string =>
  new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amountCents / 100);

const computeDiscountPercent = (currentCents: number, originalCents?: number): number => {
  if (!originalCents || originalCents <= currentCents || originalCents <= 0) return 0;
  return Math.round(((originalCents - currentCents) / originalCents) * 100);
};

const SavingsPill: React.FC<{ discountPercent: number; savedFormatted: string }> = ({
  discountPercent,
  savedFormatted,
}) => {
  if (discountPercent <= 0) return null;
  return (
    <span className="price-savings-pill" data-testid="savings-pill">
      Save {discountPercent}% ({savedFormatted})
    </span>
  );
};

export const PriceTag: React.FC<PriceTagProps> = ({
  currentAmountCents,
  originalAmountCents,
  currency = 'USD',
  locale = 'en-US',
  showSavingsPill = true,
  taxIncludedLabel,
}) => {
  const formattedCurrent = useMemo(
    () => formatCurrency(currentAmountCents, currency, locale),
    [currentAmountCents, currency, locale]
  );
  const discountPercent = computeDiscountPercent(currentAmountCents, originalAmountCents);
  const hasDiscount = discountPercent > 0 && originalAmountCents !== undefined;
  const formattedOriginal = hasDiscount ? formatCurrency(originalAmountCents, currency, locale) : null;
  const formattedSaved = hasDiscount
    ? formatCurrency(originalAmountCents - currentAmountCents, currency, locale)
    : '';

  return (
    <div className="price-tag-container" aria-label={`Price ${formattedCurrent}`}>
      <span className="price-current">{formattedCurrent}</span>
      {formattedOriginal && (
        <del className="price-original" aria-label={`Original price ${formattedOriginal}`}>
          {formattedOriginal}
        </del>
      )}
      {showSavingsPill && <SavingsPill discountPercent={discountPercent} savedFormatted={formattedSaved} />}
      {taxIncludedLabel && <small className="price-tax-note">{taxIncludedLabel}</small>}
    </div>
  );
};
