import React, { useEffect, useState } from 'react';

export function SeatReservationCheckout(props) {
  const allSeats = props.seats || [];
  const cap = props.maxSelectable !== undefined ? props.maxSelectable : 6;
  const initialTimer = props.holdSeconds !== undefined ? props.holdSeconds : 600;
  const titleText = props.eventTitle || 'Symphony Hall Evening Performance';

  const [pickedIds, setPickedIds] = useState([]);
  const [tierView, setTierView] = useState('all');
  const [onlyAccessible, setOnlyAccessible] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(initialTimer);
  const [extendedFlag, setExtendedFlag] = useState(false);
  const [bannerAlert, setBannerAlert] = useState('');
  const [promoText, setPromoText] = useState('');
  const [activeCode, setActiveCode] = useState('');
  const [promoMsg, setPromoMsg] = useState('');
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [termsChecked, setTermsChecked] = useState(false);
  const [formErr, setFormErr] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [hoveredSeat, setHoveredSeat] = useState(null);

  useEffect(() => {
    if (pickedIds.length === 0 || receipt) {
      setTimerSeconds(initialTimer);
      return undefined;
    }
    const id = setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          setPickedIds([]);
          setExtendedFlag(false);
          setBannerAlert('Your seat hold expired and selected seats were released.');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [pickedIds.length, receipt, initialTimer]);

  const pickedSeats = [];
  let openSeatsCount = 0;
  for (let i = 0; i < allSeats.length; i += 1) {
    if (allSeats[i].status !== 'occupied') {
      openSeatsCount += 1;
    }
    if (pickedIds.indexOf(allSeats[i].id) !== -1) {
      pickedSeats.push(allSeats[i]);
    }
  }

  let ticketSubtotal = 0;
  for (let i = 0; i < pickedSeats.length; i += 1) {
    const s = pickedSeats[i];
    if (s.tier === 'vip') ticketSubtotal += 145;
    else if (s.tier === 'prime') ticketSubtotal += 95;
    else if (s.tier === 'standard') ticketSubtotal += 65;
    else if (s.tier === 'balcony') ticketSubtotal += 42;
    else ticketSubtotal += s.price || 0;
  }

  let discount = 0;
  let promoDesc = '';
  if (activeCode === 'EARLY10' && ticketSubtotal > 0) {
    discount = ticketSubtotal * 0.1;
    promoDesc = '10% early bird discount';
  } else if (activeCode === 'MEMBER15' && ticketSubtotal >= 80) {
    discount = ticketSubtotal * 0.15;
    promoDesc = '15% member savings ($80+)';
  } else if (activeCode === 'FLAT20' && ticketSubtotal >= 120) {
    discount = Math.min(ticketSubtotal, 20);
    promoDesc = '$20 off orders $120+';
  }

  const afterDiscount = Math.max(0, ticketSubtotal - discount);
  const serviceFee = afterDiscount * 0.12;
  const facilityFee = pickedSeats.length * 4.5;
  const taxFee = (afterDiscount + serviceFee) * 0.0825;
  const finalTotal = afterDiscount + serviceFee + facilityFee + taxFee;

  const rowNames = [];
  const rowsLookup = {};
  for (let i = 0; i < allSeats.length; i += 1) {
    const item = allSeats[i];
    if (!rowsLookup[item.row]) {
      rowsLookup[item.row] = [];
      rowNames.push(item.row);
    }
    rowsLookup[item.row].push(item);
  }
  for (let i = 0; i < rowNames.length; i += 1) {
    rowsLookup[rowNames[i]].sort((a, b) => a.number - b.number);
  }

  const mins = Math.floor(Math.max(0, timerSeconds) / 60);
  const secs = Math.max(0, timerSeconds) % 60;
  const formattedClock = `${mins < 10 ? `0${mins}` : mins}:${secs < 10 ? `0${secs}` : secs}`;

  if (receipt) {
    return (
      <section style={{ maxWidth: '540px', margin: '0 auto', padding: '24px', backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #bbf7d0', fontFamily: 'system-ui, sans-serif' }}>
        <h2 style={{ marginTop: 0, color: '#15803d' }}>Reservation Confirmed</h2>
        <p style={{ color: '#334155', fontSize: '14px' }}>
          Reference <strong>{receipt.ref}</strong> sent to <strong>{receipt.email}</strong>.
        </p>
        <p style={{ fontSize: '14px', color: '#0f172a' }}>
          {receipt.count} seats reserved for {titleText} • Paid ${receipt.paid.toFixed(2)}
        </p>
        <button
          type="button"
          onClick={() => {
            setReceipt(null);
            setActiveCode('');
            setPromoText('');
            setExtendedFlag(false);
          }}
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
          <h2 style={{ margin: '0 0 4px', fontSize: '20px', color: '#0f172a' }}>{titleText}</h2>
          <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>Select up to {cap} seats to hold for checkout.</p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', justifyContent: 'space-between', padding: '10px 14px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#334155' }}>
              <span style={{ width: '14px', height: '14px', borderRadius: '4px', backgroundColor: '#ffffff', border: '2px solid #94a3b8', display: 'inline-block' }} />
              Available
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#334155' }}>
              <span style={{ width: '14px', height: '14px', borderRadius: '4px', backgroundColor: '#16a34a', border: '2px solid #15803d', display: 'inline-block' }} />
              Selected
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#334155' }}>
              <span style={{ width: '14px', height: '14px', borderRadius: '4px', backgroundColor: '#e2e8f0', border: '2px solid #cbd5e1', display: 'inline-block' }} />
              Occupied
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#334155' }}>
              <span style={{ width: '14px', height: '14px', borderRadius: '4px', backgroundColor: '#fef9c3', border: '2px solid #ca8a04', display: 'inline-block' }} />
              Accessible
            </span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: 600, padding: '2px 8px', borderRadius: '9999px', backgroundColor: '#f5f3ff', color: '#7c3aed', border: '1px solid #c4b5fd' }}>VIP Front: $145.00</span>
            <span style={{ fontSize: '11px', fontWeight: 600, padding: '2px 8px', borderRadius: '9999px', backgroundColor: '#eff6ff', color: '#2563eb', border: '1px solid #93c5fd' }}>Prime Orchestra: $95.00</span>
            <span style={{ fontSize: '11px', fontWeight: 600, padding: '2px 8px', borderRadius: '9999px', backgroundColor: '#f0fdfa', color: '#0d9488', border: '1px solid #99f6e4' }}>Standard Terrace: $65.00</span>
            <span style={{ fontSize: '11px', fontWeight: 600, padding: '2px 8px', borderRadius: '9999px', backgroundColor: '#f8fafc', color: '#475569', border: '1px solid #cbd5e1' }}>Upper Balcony: $42.00</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
            <button type="button" onClick={() => setTierView('all')} style={{ padding: '5px 10px', borderRadius: '6px', border: tierView === 'all' ? '1px solid #1e293b' : '1px solid #cbd5e1', backgroundColor: tierView === 'all' ? '#1e293b' : '#ffffff', color: tierView === 'all' ? '#ffffff' : '#334155', fontSize: '12px', cursor: 'pointer' }}>All Tiers</button>
            <button type="button" onClick={() => setTierView('vip')} style={{ padding: '5px 10px', borderRadius: '6px', border: tierView === 'vip' ? '1px solid #7c3aed' : '1px solid #cbd5e1', backgroundColor: tierView === 'vip' ? '#f5f3ff' : '#ffffff', color: tierView === 'vip' ? '#7c3aed' : '#334155', fontSize: '12px', fontWeight: tierView === 'vip' ? 600 : 400, cursor: 'pointer' }}>VIP Front</button>
            <button type="button" onClick={() => setTierView('prime')} style={{ padding: '5px 10px', borderRadius: '6px', border: tierView === 'prime' ? '1px solid #2563eb' : '1px solid #cbd5e1', backgroundColor: tierView === 'prime' ? '#eff6ff' : '#ffffff', color: tierView === 'prime' ? '#2563eb' : '#334155', fontSize: '12px', fontWeight: tierView === 'prime' ? 600 : 400, cursor: 'pointer' }}>Prime Orchestra</button>
            <button type="button" onClick={() => setTierView('standard')} style={{ padding: '5px 10px', borderRadius: '6px', border: tierView === 'standard' ? '1px solid #0d9488' : '1px solid #cbd5e1', backgroundColor: tierView === 'standard' ? '#f0fdfa' : '#ffffff', color: tierView === 'standard' ? '#0d9488' : '#334155', fontSize: '12px', fontWeight: tierView === 'standard' ? 600 : 400, cursor: 'pointer' }}>Standard Terrace</button>
            <button type="button" onClick={() => setTierView('balcony')} style={{ padding: '5px 10px', borderRadius: '6px', border: tierView === 'balcony' ? '1px solid #475569' : '1px solid #cbd5e1', backgroundColor: tierView === 'balcony' ? '#f8fafc' : '#ffffff', color: tierView === 'balcony' ? '#475569' : '#334155', fontSize: '12px', fontWeight: tierView === 'balcony' ? 600 : 400, cursor: 'pointer' }}>Upper Balcony</button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', fontSize: '12px', color: '#475569' }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
              <input type="checkbox" checked={onlyAccessible} onChange={(e) => setOnlyAccessible(e.target.checked)} />
              Accessible only
            </label>
            <span>{openSeatsCount} open</span>
            <strong>{pickedSeats.length}/{cap} selected</strong>
          </div>
        </div>

        {bannerAlert ? (
          <div role="alert" style={{ padding: '8px 12px', borderRadius: '6px', backgroundColor: '#fffbeb', border: '1px solid #fde68a', color: '#92400e', fontSize: '13px' }}>
            {bannerAlert}
          </div>
        ) : null}

        <div style={{ padding: '16px', backgroundColor: '#ffffff', borderRadius: '10px', border: '1px solid #e2e8f0', overflowX: 'auto' }}>
          <div style={{ margin: '0 auto 20px', maxWidth: '420px', padding: '8px', textAlign: 'center', backgroundColor: '#1e293b', color: '#f8fafc', borderRadius: '0 0 24px 24px', fontSize: '12px', letterSpacing: '0.12em', fontWeight: 600 }}>
            MAIN STAGE
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center' }}>
            {rowNames.map((rowName) => {
              const rowSeats = rowsLookup[rowName];
              const mid = Math.ceil(rowSeats.length / 2);
              return (
                <div key={rowName} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '24px', fontSize: '12px', fontWeight: 700, color: '#475569', textAlign: 'right' }}>{rowName}</span>
                  <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                    {rowSeats.map((s, idx) => {
                      const isSel = pickedIds.indexOf(s.id) !== -1;
                      const isOcc = s.status === 'occupied';
                      const tierMatch = tierView === 'all' || s.tier === tierView;
                      const accessMatch = !onlyAccessible || Boolean(s.accessible);
                      const price = s.tier === 'vip' ? 145 : s.tier === 'prime' ? 95 : s.tier === 'standard' ? 65 : s.tier === 'balcony' ? 42 : s.price || 0;
                      const borderCol = isOcc ? '#cbd5e1' : isSel ? '#15803d' : s.accessible ? '#ca8a04' : s.tier === 'vip' ? '#7c3aed' : s.tier === 'prime' ? '#2563eb' : s.tier === 'standard' ? '#0d9488' : '#475569';
                      const bgCol = isOcc ? '#e2e8f0' : isSel ? '#16a34a' : s.accessible ? '#fef9c3' : hoveredSeat === s.id ? '#f1f5f9' : '#ffffff';
                      return (
                        <React.Fragment key={s.id}>
                          {idx === mid ? <span style={{ width: '16px' }} aria-hidden="true" /> : null}
                          <button
                            type="button"
                            disabled={isOcc}
                            onMouseEnter={() => setHoveredSeat(s.id)}
                            onMouseLeave={() => setHoveredSeat(null)}
                            onClick={() => {
                              if (isOcc) return;
                              setBannerAlert('');
                              if (isSel) {
                                setPickedIds(pickedIds.filter((x) => x !== s.id));
                              } else if (pickedIds.length >= cap) {
                                setBannerAlert(`Maximum of ${cap} seats per reservation.`);
                              } else {
                                setPickedIds([...pickedIds, s.id]);
                              }
                            }}
                            aria-pressed={isSel}
                            title={`Row ${s.row}${s.number} ($${price.toFixed(2)})`}
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '6px 6px 3px 3px',
                              border: `2px solid ${borderCol}`,
                              backgroundColor: bgCol,
                              color: isOcc ? '#94a3b8' : isSel ? '#ffffff' : '#0f172a',
                              fontSize: '11px',
                              fontWeight: 600,
                              cursor: isOcc ? 'not-allowed' : 'pointer',
                              opacity: (!tierMatch || !accessMatch) && !isSel ? 0.28 : 1,
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            {s.accessible && !isOcc && !isSel ? 'A' : s.number}
                          </button>
                        </React.Fragment>
                      );
                    })}
                  </div>
                  <span style={{ width: '24px', fontSize: '12px', fontWeight: 700, color: '#475569', textAlign: 'left' }}>{rowName}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <aside style={{ padding: '16px', backgroundColor: '#ffffff', borderRadius: '10px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <h3 style={{ margin: 0, fontSize: '17px', color: '#0f172a' }}>Reservation Summary</h3>

        {pickedSeats.length > 0 ? (
          <div
            role="status"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '10px 12px',
              borderRadius: '8px',
              backgroundColor: timerSeconds <= 60 ? '#fef2f2' : '#eff6ff',
              border: `1px solid ${timerSeconds <= 60 ? '#fecaca' : '#bfdbfe'}`,
              color: timerSeconds <= 60 ? '#991b1b' : '#1e40af',
              fontSize: '13px',
            }}
          >
            <span>Seats held for <strong>{formattedClock}</strong></span>
            <div style={{ display: 'flex', gap: '8px' }}>
              {!extendedFlag ? (
                <button
                  type="button"
                  onClick={() => {
                    setTimerSeconds((p) => p + 120);
                    setExtendedFlag(true);
                  }}
                  style={{ padding: '4px 8px', fontSize: '12px', borderRadius: '5px', border: '1px solid currentColor', backgroundColor: 'transparent', color: 'inherit', cursor: 'pointer' }}
                >
                  +2 min
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => setPickedIds([])}
                style={{ padding: '4px 8px', fontSize: '12px', borderRadius: '5px', border: 'none', backgroundColor: '#ffffff', color: '#334155', cursor: 'pointer' }}
              >
                Clear
              </button>
            </div>
          </div>
        ) : (
          <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>Pick seats from the map to start a 10-minute hold.</p>
        )}

        {pickedSeats.length > 0 ? (
          <>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {pickedSeats.map((s) => {
                const seatPrice = s.tier === 'vip' ? 145 : s.tier === 'prime' ? 95 : s.tier === 'standard' ? 65 : s.tier === 'balcony' ? 42 : s.price || 0;
                const tierLabel = s.tier === 'vip' ? 'VIP Front' : s.tier === 'prime' ? 'Prime Orchestra' : s.tier === 'standard' ? 'Standard Terrace' : 'Upper Balcony';
                const tierColor = s.tier === 'vip' ? '#7c3aed' : s.tier === 'prime' ? '#2563eb' : s.tier === 'standard' ? '#0d9488' : '#475569';
                return (
                  <li key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', borderRadius: '6px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', fontSize: '13px' }}>
                    <div>
                      <strong>Row {s.row} • Seat {s.number}</strong>
                      <span style={{ marginLeft: '8px', fontSize: '11px', color: tierColor, fontWeight: 600 }}>{tierLabel}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontWeight: 600 }}>${seatPrice.toFixed(2)}</span>
                      <button
                        type="button"
                        onClick={() => setPickedIds(pickedIds.filter((x) => x !== s.id))}
                        style={{ border: 'none', background: 'transparent', color: '#dc2626', cursor: 'pointer', fontSize: '14px', fontWeight: 700 }}
                      >
                        ×
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const code = promoText.trim().toUpperCase();
                  if (!code) {
                    setPromoMsg('Enter a promo code.');
                    return;
                  }
                  if (code === 'EARLY10') {
                    setActiveCode(code);
                    setPromoMsg('');
                  } else if (code === 'MEMBER15') {
                    if (ticketSubtotal < 80) {
                      setPromoMsg('Code MEMBER15 requires a ticket subtotal of at least $80.00.');
                    } else {
                      setActiveCode(code);
                      setPromoMsg('');
                    }
                  } else if (code === 'FLAT20') {
                    if (ticketSubtotal < 120) {
                      setPromoMsg('Code FLAT20 requires a ticket subtotal of at least $120.00.');
                    } else {
                      setActiveCode(code);
                      setPromoMsg('');
                    }
                  } else {
                    setPromoMsg(`Code "${code}" is not recognized.`);
                  }
                }}
                style={{ display: 'flex', gap: '6px' }}
              >
                <input
                  type="text"
                  value={promoText}
                  onChange={(e) => setPromoText(e.target.value)}
                  placeholder="Promo code (e.g. EARLY10)"
                  style={{ flex: 1, padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                />
                <button type="submit" style={{ padding: '7px 12px', borderRadius: '6px', border: 'none', backgroundColor: '#334155', color: '#ffffff', fontSize: '13px', cursor: 'pointer' }}>
                  Apply
                </button>
                {activeCode ? (
                  <button
                    type="button"
                    onClick={() => {
                      setPromoText('');
                      setActiveCode('');
                      setPromoMsg('');
                    }}
                    style={{ padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', fontSize: '12px', cursor: 'pointer' }}
                  >
                    Remove
                  </button>
                ) : null}
              </form>
              {promoDesc ? <span style={{ fontSize: '12px', color: '#15803d' }}>Applied {activeCode}: {promoDesc}</span> : null}
              {promoMsg ? <span role="alert" style={{ fontSize: '12px', color: '#b91c1c' }}>{promoMsg}</span> : null}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', paddingTop: '10px', borderTop: '1px solid #e2e8f0', fontSize: '13px', color: '#334155' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Tickets ({pickedSeats.length})</span>
                <span>${ticketSubtotal.toFixed(2)}</span>
              </div>
              {discount > 0 ? (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#15803d' }}>
                  <span>Promo ({activeCode})</span>
                  <span>-${discount.toFixed(2)}</span>
                </div>
              ) : null}
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Service fee (12%)</span>
                <span>${serviceFee.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Facility fee ({pickedSeats.length} × $4.50)</span>
                <span>${facilityFee.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Estimated tax (8.25%)</span>
                <span>${taxFee.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '8px', marginTop: '4px', borderTop: '2px solid #cbd5e1', fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>
                <span>Total due</span>
                <span>${finalTotal.toFixed(2)}</span>
              </div>
            </div>
          </>
        ) : null}

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (pickedSeats.length === 0) return;
            if (!guestName.trim()) {
              setFormErr('Please enter the ticket holder name.');
              return;
            }
            if (!guestEmail.includes('@') || !guestEmail.includes('.')) {
              setFormErr('Please enter a valid confirmation email.');
              return;
            }
            if (!termsChecked) {
              setFormErr('Please accept the booking terms before checkout.');
              return;
            }
            setFormErr('');
            setSubmitting(true);
            try {
              const payload = {
                ref: `BK-${Date.now().toString(36).toUpperCase()}`,
                email: guestEmail.trim(),
                name: guestName.trim(),
                count: pickedSeats.length,
                paid: finalTotal,
                seats: pickedSeats,
              };
              if (props.onCheckout) {
                await props.onCheckout(payload);
              }
              setReceipt(payload);
              setPickedIds([]);
            } catch (err) {
              setBannerAlert(err && err.message ? err.message : 'Unable to complete booking.');
            } finally {
              setSubmitting(false);
            }
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: '10px', paddingTop: '10px', borderTop: '1px solid #e2e8f0' }}
        >
          <input
            type="text"
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            placeholder="Full name"
            disabled={pickedSeats.length === 0 || submitting}
            style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
          />
          <input
            type="email"
            value={guestEmail}
            onChange={(e) => setGuestEmail(e.target.value)}
            placeholder="Email for e-tickets"
            disabled={pickedSeats.length === 0 || submitting}
            style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
          />
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#475569', cursor: 'pointer' }}>
            <input type="checkbox" checked={termsChecked} onChange={(e) => setTermsChecked(e.target.checked)} disabled={pickedSeats.length === 0 || submitting} />
            I agree to the venue cancellation and seat hold policy.
          </label>
          {formErr ? <p role="alert" style={{ margin: 0, fontSize: '12px', color: '#b91c1c' }}>{formErr}</p> : null}
          <button
            type="submit"
            disabled={pickedSeats.length === 0 || submitting}
            style={{
              padding: '10px 14px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: pickedSeats.length === 0 ? '#94a3b8' : '#2563eb',
              color: '#ffffff',
              fontSize: '14px',
              fontWeight: 600,
              cursor: pickedSeats.length === 0 ? 'not-allowed' : submitting ? 'wait' : 'pointer',
            }}
          >
            {submitting ? 'Confirming Seats...' : `Complete Reservation ($${finalTotal.toFixed(2)})`}
          </button>
        </form>
      </aside>
    </div>
  );
}
