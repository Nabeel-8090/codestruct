import React, { useCallback, useEffect, useMemo, useState } from 'react';

const TIER_CONFIG = {
  vip: { label: 'VIP Front', price: 145, color: '#7c3aed', lightBg: '#f5f3ff', border: '#c4b5fd' },
  prime: { label: 'Prime Orchestra', price: 95, color: '#2563eb', lightBg: '#eff6ff', border: '#93c5fd' },
  standard: { label: 'Standard Terrace', price: 65, color: '#0d9488', lightBg: '#f0fdfa', border: '#99f6e4' },
  balcony: { label: 'Upper Balcony', price: 42, color: '#475569', lightBg: '#f8fafc', border: '#cbd5e1' },
};

const PROMO_RULES = {
  EARLY10: { type: 'percent', value: 0.1, minSubtotal: 0, description: '10% early bird discount' },
  MEMBER15: { type: 'percent', value: 0.15, minSubtotal: 80, description: '15% member savings ($80+)' },
  FLAT20: { type: 'flat', value: 20, minSubtotal: 120, description: '$20 off orders $120+' },
};

const SERVICE_FEE_RATE = 0.12;
const FACILITY_FEE_PER_SEAT = 4.5;
const TAX_RATE = 0.0825;
const DEFAULT_HOLD_SECONDS = 600;
const LOW_TIME_THRESHOLD_SECONDS = 60;

function formatCurrency(amount) {
  return `$${amount.toFixed(2)}`;
}

function formatCountdown(totalSeconds) {
  const safe = Math.max(0, totalSeconds);
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function computeOrderTotals(selectedSeats, promoCode) {
  const ticketSubtotal = selectedSeats.reduce((sum, seat) => {
    const tierPrice = TIER_CONFIG[seat.tier]?.price ?? seat.price ?? 0;
    return sum + tierPrice;
  }, 0);

  let discountAmount = 0;
  let appliedRule = null;
  const normalizedCode = (promoCode || '').trim().toUpperCase();

  if (normalizedCode && PROMO_RULES[normalizedCode] && ticketSubtotal > 0) {
    const rule = PROMO_RULES[normalizedCode];
    if (ticketSubtotal >= rule.minSubtotal) {
      appliedRule = { code: normalizedCode, ...rule };
      discountAmount = rule.type === 'percent' ? ticketSubtotal * rule.value : Math.min(ticketSubtotal, rule.value);
    }
  }

  const discountedSubtotal = Math.max(0, ticketSubtotal - discountAmount);
  const serviceFee = discountedSubtotal * SERVICE_FEE_RATE;
  const facilityFee = selectedSeats.length * FACILITY_FEE_PER_SEAT;
  const taxAmount = (discountedSubtotal + serviceFee) * TAX_RATE;
  const grandTotal = discountedSubtotal + serviceFee + facilityFee + taxAmount;

  return {
    ticketSubtotal,
    discountAmount,
    discountedSubtotal,
    serviceFee,
    facilityFee,
    taxAmount,
    grandTotal,
    appliedRule,
  };
}

function groupSeatsByRow(seats) {
  const rowMap = new Map();
  seats.forEach((seat) => {
    if (!rowMap.has(seat.row)) {
      rowMap.set(seat.row, []);
    }
    rowMap.get(seat.row).push(seat);
  });
  return Array.from(rowMap.entries()).map(([rowLabel, rowSeats]) => ({
    rowLabel,
    seats: [...rowSeats].sort((a, b) => a.number - b.number),
  }));
}

function useHoldCountdown(isActive, initialSeconds, onExpire) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  useEffect(() => {
    if (!isActive) {
      setSecondsLeft(initialSeconds);
      return undefined;
    }

    const intervalId = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(intervalId);
          onExpire();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(intervalId);
  }, [isActive, initialSeconds, onExpire]);

  const extendHold = useCallback((extraSeconds = 120) => {
    setSecondsLeft((prev) => prev + extraSeconds);
  }, []);

  return { secondsLeft, extendHold };
}

function SeatLegend() {
  const states = [
    { label: 'Available', bg: '#ffffff', border: '#94a3b8' },
    { label: 'Selected', bg: '#16a34a', border: '#15803d' },
    { label: 'Occupied', bg: '#e2e8f0', border: '#cbd5e1' },
    { label: 'Accessible', bg: '#fef9c3', border: '#ca8a04' },
  ];

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', justifyContent: 'space-between', padding: '10px 14px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
        {states.map((item) => (
          <span key={item.label} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#334155' }}>
            <span style={{ width: '14px', height: '14px', borderRadius: '4px', backgroundColor: item.bg, border: `2px solid ${item.border}`, display: 'inline-block' }} />
            {item.label}
          </span>
        ))}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
        {Object.entries(TIER_CONFIG).map(([key, tier]) => (
          <span key={key} style={{ fontSize: '11px', fontWeight: 600, padding: '2px 8px', borderRadius: '9999px', backgroundColor: tier.lightBg, color: tier.color, border: `1px solid ${tier.border}` }}>
            {tier.label}: {formatCurrency(tier.price)}
          </span>
        ))}
      </div>
    </div>
  );
}

function SeatFilterBar({ tierFilter, onTierChange, accessibleOnly, onToggleAccessible, availableCount, selectedCount, maxSelectable }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
        <button
          type="button"
          onClick={() => onTierChange('all')}
          style={{ padding: '5px 10px', borderRadius: '6px', border: tierFilter === 'all' ? '1px solid #1e293b' : '1px solid #cbd5e1', backgroundColor: tierFilter === 'all' ? '#1e293b' : '#ffffff', color: tierFilter === 'all' ? '#ffffff' : '#334155', fontSize: '12px', cursor: 'pointer' }}
        >
          All Tiers
        </button>
        {Object.entries(TIER_CONFIG).map(([key, tier]) => {
          const active = tierFilter === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onTierChange(key)}
              style={{ padding: '5px 10px', borderRadius: '6px', border: active ? `1px solid ${tier.color}` : '1px solid #cbd5e1', backgroundColor: active ? tier.lightBg : '#ffffff', color: active ? tier.color : '#334155', fontSize: '12px', fontWeight: active ? 600 : 400, cursor: 'pointer' }}
            >
              {tier.label}
            </button>
          );
        })}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', fontSize: '12px', color: '#475569' }}>
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
          <input type="checkbox" checked={accessibleOnly} onChange={(e) => onToggleAccessible(e.target.checked)} />
          Accessible only
        </label>
        <span>{availableCount} open</span>
        <strong>
          {selectedCount}/{maxSelectable} selected
        </strong>
      </div>
    </div>
  );
}

function getSeatPalette(seat, tier, isSelected) {
  if (seat.status === 'occupied') return { backgroundColor: '#e2e8f0', borderColor: '#cbd5e1', color: '#94a3b8' };
  if (isSelected) return { backgroundColor: '#16a34a', borderColor: '#15803d', color: '#ffffff' };
  if (seat.accessible) return { backgroundColor: '#fef9c3', borderColor: '#ca8a04', color: '#0f172a' };
  return { backgroundColor: '#ffffff', borderColor: tier.color, color: '#0f172a' };
}

function SeatButton({ seat, isSelected, isDimmed, onToggle }) {
  const tier = TIER_CONFIG[seat.tier] || TIER_CONFIG.standard;
  const isOccupied = seat.status === 'occupied';
  const palette = getSeatPalette(seat, tier, isSelected);
  const buttonStyle = {
    width: '32px', height: '32px', borderRadius: '6px 6px 3px 3px', border: `2px solid ${palette.borderColor}`,
    backgroundColor: palette.backgroundColor, color: palette.color, fontSize: '11px', fontWeight: 600,
    cursor: isOccupied ? 'not-allowed' : 'pointer', opacity: isDimmed && !isSelected ? 0.28 : 1,
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
  };

  return (
    <button
      type="button"
      disabled={isOccupied}
      onClick={() => onToggle(seat)}
      aria-pressed={isSelected}
      aria-label={`Row ${seat.row} Seat ${seat.number}, ${tier.label}, ${formatCurrency(tier.price)}${isOccupied ? ', occupied' : ''}${seat.accessible ? ', accessible' : ''}`}
      title={`Row ${seat.row}${seat.number} • ${tier.label} (${formatCurrency(tier.price)})`}
      style={buttonStyle}
    >
      {seat.accessible && !isOccupied && !isSelected ? 'A' : seat.number}
    </button>
  );
}

function SeatMapGrid({ rows, selectedIds, tierFilter, accessibleOnly, onToggleSeat }) {
  return (
    <div style={{ padding: '16px', backgroundColor: '#ffffff', borderRadius: '10px', border: '1px solid #e2e8f0', overflowX: 'auto' }}>
      <div style={{ margin: '0 auto 20px', maxWidth: '420px', padding: '8px', textAlign: 'center', backgroundColor: '#1e293b', color: '#f8fafc', borderRadius: '0 0 24px 24px', fontSize: '12px', letterSpacing: '0.12em', fontWeight: 600 }}>
        MAIN STAGE
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center' }}>
        {rows.map(({ rowLabel, seats }) => {
          const splitIndex = Math.ceil(seats.length / 2);
          return (
            <div key={rowLabel} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: '24px', fontSize: '12px', fontWeight: 700, color: '#475569', textAlign: 'right' }}>{rowLabel}</span>
              <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                {seats.map((seat, idx) => {
                  const matchesTier = tierFilter === 'all' || seat.tier === tierFilter;
                  const matchesAccess = !accessibleOnly || Boolean(seat.accessible);
                  return (
                    <React.Fragment key={seat.id}>
                      {idx === splitIndex && <span style={{ width: '16px' }} aria-hidden="true" />}
                      <SeatButton seat={seat} isSelected={selectedIds.includes(seat.id)} isDimmed={!matchesTier || !matchesAccess} onToggle={onToggleSeat} />
                    </React.Fragment>
                  );
                })}
              </div>
              <span style={{ width: '24px', fontSize: '12px', fontWeight: 700, color: '#475569', textAlign: 'left' }}>{rowLabel}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function HoldTimerBanner({ secondsLeft, hasExtended, onExtend, onReleaseAll }) {
  const isLow = secondsLeft <= LOW_TIME_THRESHOLD_SECONDS;
  return (
    <div
      role="status"
      style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderRadius: '8px', backgroundColor: isLow ? '#fef2f2' : '#eff6ff', border: `1px solid ${isLow ? '#fecaca' : '#bfdbfe'}`, color: isLow ? '#991b1b' : '#1e40af', fontSize: '13px' }}
    >
      <span>
        Seats held for <strong>{formatCountdown(secondsLeft)}</strong>
      </span>
      <div style={{ display: 'flex', gap: '8px' }}>
        {!hasExtended && (
          <button type="button" onClick={onExtend} style={{ padding: '4px 8px', fontSize: '12px', borderRadius: '5px', border: '1px solid currentColor', backgroundColor: 'transparent', color: 'inherit', cursor: 'pointer' }}>
            +2 min
          </button>
        )}
        <button type="button" onClick={onReleaseAll} style={{ padding: '4px 8px', fontSize: '12px', borderRadius: '5px', border: 'none', backgroundColor: '#ffffff', color: '#334155', cursor: 'pointer' }}>
          Clear
        </button>
      </div>
    </div>
  );
}

function SelectedSeatList({ seats, onRemove }) {
  return (
    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {seats.map((seat) => {
        const tier = TIER_CONFIG[seat.tier] || TIER_CONFIG.standard;
        return (
          <li key={seat.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', borderRadius: '6px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', fontSize: '13px' }}>
            <div>
              <strong>Row {seat.row} • Seat {seat.number}</strong>
              <span style={{ marginLeft: '8px', fontSize: '11px', color: tier.color, fontWeight: 600 }}>{tier.label}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontWeight: 600 }}>{formatCurrency(tier.price)}</span>
              <button type="button" onClick={() => onRemove(seat.id)} aria-label={`Remove Row ${seat.row} Seat ${seat.number}`} style={{ border: 'none', background: 'transparent', color: '#dc2626', cursor: 'pointer', fontSize: '14px', fontWeight: 700 }}>
                ×
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function PromoCodeBox({ activePromo, promoError, onApply, onClear }) {
  const [inputCode, setInputCode] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    onApply(inputCode);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '6px' }}>
        <input type="text" value={inputCode} onChange={(e) => setInputCode(e.target.value)} placeholder="Promo code (e.g. EARLY10)" aria-label="Promo code" style={{ flex: 1, padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }} />
        <button type="submit" style={{ padding: '7px 12px', borderRadius: '6px', border: 'none', backgroundColor: '#334155', color: '#ffffff', fontSize: '13px', cursor: 'pointer' }}>
          Apply
        </button>
        {activePromo && (
          <button
            type="button"
            onClick={() => {
              setInputCode('');
              onClear();
            }}
            style={{ padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', fontSize: '12px', cursor: 'pointer' }}
          >
            Remove
          </button>
        )}
      </form>
      {activePromo && <span style={{ fontSize: '12px', color: '#15803d' }}>Applied {activePromo.code}: {activePromo.description}</span>}
      {promoError && <span role="alert" style={{ fontSize: '12px', color: '#b91c1c' }}>{promoError}</span>}
    </div>
  );
}

function FeeBreakdown({ totals, seatCount }) {
  const rows = [
    { label: `Tickets (${seatCount})`, value: formatCurrency(totals.ticketSubtotal) },
    totals.discountAmount > 0 ? { label: `Promo (${totals.appliedRule?.code})`, value: `-${formatCurrency(totals.discountAmount)}`, highlight: '#15803d' } : null,
    { label: 'Service fee (12%)', value: formatCurrency(totals.serviceFee) },
    { label: `Facility fee (${seatCount} × ${formatCurrency(FACILITY_FEE_PER_SEAT)})`, value: formatCurrency(totals.facilityFee) },
    { label: 'Estimated tax (8.25%)', value: formatCurrency(totals.taxAmount) },
  ].filter(Boolean);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', paddingTop: '10px', borderTop: '1px solid #e2e8f0', fontSize: '13px', color: '#334155' }}>
      {rows.map((row) => (
        <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', color: row.highlight || 'inherit' }}>
          <span>{row.label}</span>
          <span>{row.value}</span>
        </div>
      ))}
      <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '8px', marginTop: '4px', borderTop: '2px solid #cbd5e1', fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>
        <span>Total due</span>
        <span>{formatCurrency(totals.grandTotal)}</span>
      </div>
    </div>
  );
}

function CheckoutGuestForm({ disabled, totalAmount, isSubmitting, onSubmit }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [validationError, setValidationError] = useState('');

  function handleFormSubmit(event) {
    event.preventDefault();
    if (!fullName.trim()) {
      setValidationError('Please enter the ticket holder name.');
      return;
    }
    if (!email.includes('@') || !email.includes('.')) {
      setValidationError('Please enter a valid confirmation email.');
      return;
    }
    if (!acceptedTerms) {
      setValidationError('Please accept the booking terms before checkout.');
      return;
    }
    setValidationError('');
    onSubmit({ fullName: fullName.trim(), email: email.trim() });
  }

  return (
    <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px', paddingTop: '10px', borderTop: '1px solid #e2e8f0' }}>
      <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Full name" aria-label="Guest full name" disabled={disabled || isSubmitting} style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }} />
      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email for e-tickets" aria-label="Guest email" disabled={disabled || isSubmitting} style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }} />
      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#475569', cursor: 'pointer' }}>
        <input type="checkbox" checked={acceptedTerms} onChange={(e) => setAcceptedTerms(e.target.checked)} disabled={disabled || isSubmitting} />
        I agree to the venue cancellation and seat hold policy.
      </label>
      {validationError && <p role="alert" style={{ margin: 0, fontSize: '12px', color: '#b91c1c' }}>{validationError}</p>}
      <button
        type="submit"
        disabled={disabled || isSubmitting}
        style={{ padding: '10px 14px', borderRadius: '8px', border: 'none', backgroundColor: disabled ? '#94a3b8' : '#2563eb', color: '#ffffff', fontSize: '14px', fontWeight: 600, cursor: disabled ? 'not-allowed' : isSubmitting ? 'wait' : 'pointer' }}
      >
        {isSubmitting ? 'Confirming Seats...' : `Complete Reservation (${formatCurrency(totalAmount)})`}
      </button>
    </form>
  );
}

export function SeatReservationCheckout({
  eventTitle = 'Symphony Hall Evening Performance',
  seats = [],
  maxSelectable = 6,
  holdSeconds = DEFAULT_HOLD_SECONDS,
  onCheckout,
}) {
  const [selectedIds, setSelectedIds] = useState([]);
  const [tierFilter, setTierFilter] = useState('all');
  const [accessibleOnly, setAccessibleOnly] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [promoError, setPromoError] = useState('');
  const [noticeMessage, setNoticeMessage] = useState('');
  const [hasExtended, setHasExtended] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);

  const handleHoldExpired = useCallback(() => {
    setSelectedIds([]);
    setHasExtended(false);
    setNoticeMessage('Your seat hold expired and selected seats were released.');
  }, []);

  const { secondsLeft, extendHold } = useHoldCountdown(selectedIds.length > 0 && !confirmation, holdSeconds, handleHoldExpired);

  const groupedRows = useMemo(() => groupSeatsByRow(seats), [seats]);
  const selectedSeats = useMemo(() => seats.filter((seat) => selectedIds.includes(seat.id)), [seats, selectedIds]);
  const availableCount = useMemo(() => seats.filter((seat) => seat.status !== 'occupied').length, [seats]);
  const totals = useMemo(() => computeOrderTotals(selectedSeats, promoCode), [selectedSeats, promoCode]);

  function handleToggleSeat(seat) {
    if (seat.status === 'occupied') return;
    setNoticeMessage('');
    setSelectedIds((prev) => {
      if (prev.includes(seat.id)) return prev.filter((id) => id !== seat.id);
      if (prev.length >= maxSelectable) {
        setNoticeMessage(`Maximum of ${maxSelectable} seats per reservation.`);
        return prev;
      }
      return [...prev, seat.id];
    });
  }

  function handleApplyPromo(rawCode) {
    const normalized = rawCode.trim().toUpperCase();
    if (!normalized) {
      setPromoError('Enter a promo code.');
      return;
    }
    const rule = PROMO_RULES[normalized];
    if (!rule) {
      setPromoError(`Code "${normalized}" is not recognized.`);
      return;
    }
    if (totals.ticketSubtotal < rule.minSubtotal) {
      setPromoError(`Code ${normalized} requires a ticket subtotal of at least ${formatCurrency(rule.minSubtotal)}.`);
      return;
    }
    setPromoCode(normalized);
    setPromoError('');
  }

  async function handleCompleteBooking(guestInfo) {
    setIsSubmitting(true);
    try {
      const bookingPayload = {
        bookingRef: `BK-${Date.now().toString(36).toUpperCase()}`,
        guest: guestInfo,
        seats: selectedSeats,
        totals,
      };
      if (onCheckout) await onCheckout(bookingPayload);
      setConfirmation(bookingPayload);
      setSelectedIds([]);
    } catch (err) {
      setNoticeMessage(err?.message || 'Unable to complete booking.');
    } finally {
      setIsSubmitting(false);
    }
  }

  if (confirmation) {
    return (
      <section style={{ maxWidth: '540px', margin: '0 auto', padding: '24px', backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #bbf7d0' }}>
        <h2 style={{ marginTop: 0, color: '#15803d' }}>Reservation Confirmed</h2>
        <p style={{ color: '#334155', fontSize: '14px' }}>
          Reference <strong>{confirmation.bookingRef}</strong> sent to <strong>{confirmation.guest.email}</strong>.
        </p>
        <p style={{ fontSize: '14px', color: '#0f172a' }}>
          {confirmation.seats.length} seats reserved for {eventTitle} • Paid {formatCurrency(confirmation.totals.grandTotal)}
        </p>
        <button
          type="button"
          onClick={() => { setConfirmation(null); setPromoCode(''); setHasExtended(false); }}
          style={{ padding: '8px 14px', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc', cursor: 'pointer' }}
        >
          Book Another Order
        </button>
      </section>
    );
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.6fr) minmax(300px, 1fr)', gap: '20px', alignItems: 'start', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div>
          <h2 style={{ margin: '0 0 4px', fontSize: '20px', color: '#0f172a' }}>{eventTitle}</h2>
          <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>Select up to {maxSelectable} seats to hold for checkout.</p>
        </div>
        <SeatLegend />
        <SeatFilterBar tierFilter={tierFilter} onTierChange={setTierFilter} accessibleOnly={accessibleOnly} onToggleAccessible={setAccessibleOnly} availableCount={availableCount} selectedCount={selectedSeats.length} maxSelectable={maxSelectable} />
        {noticeMessage && (
          <div role="alert" style={{ padding: '8px 12px', borderRadius: '6px', backgroundColor: '#fffbeb', border: '1px solid #fde68a', color: '#92400e', fontSize: '13px' }}>
            {noticeMessage}
          </div>
        )}
        <SeatMapGrid rows={groupedRows} selectedIds={selectedIds} tierFilter={tierFilter} accessibleOnly={accessibleOnly} onToggleSeat={handleToggleSeat} />
      </div>

      <aside style={{ padding: '16px', backgroundColor: '#ffffff', borderRadius: '10px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <h3 style={{ margin: 0, fontSize: '17px', color: '#0f172a' }}>Reservation Summary</h3>
        {selectedSeats.length > 0 ? (
          <HoldTimerBanner secondsLeft={secondsLeft} hasExtended={hasExtended} onExtend={() => { extendHold(120); setHasExtended(true); }} onReleaseAll={() => setSelectedIds([])} />
        ) : (
          <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>Pick seats from the map to start a 10-minute hold.</p>
        )}

        {selectedSeats.length > 0 && (
          <>
            <SelectedSeatList seats={selectedSeats} onRemove={(id) => setSelectedIds((prev) => prev.filter((item) => item !== id))} />
            <PromoCodeBox activePromo={totals.appliedRule} promoError={promoError} onApply={handleApplyPromo} onClear={() => { setPromoCode(''); setPromoError(''); }} />
            <FeeBreakdown totals={totals} seatCount={selectedSeats.length} />
          </>
        )}

        <CheckoutGuestForm disabled={selectedSeats.length === 0} totalAmount={totals.grandTotal} isSubmitting={isSubmitting} onSubmit={handleCompleteBooking} />
      </aside>
    </div>
  );
}
