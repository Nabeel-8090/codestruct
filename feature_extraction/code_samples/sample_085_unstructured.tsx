import React, { useState } from 'react';

export const MultiRoomHotelBookingFlow = (props: any) => {
  const [step, setStep] = useState<number>(1);
  const [checkIn, setCheckIn] = useState<string>(props.initialCheckIn || '2026-06-10');
  const [checkOut, setCheckOut] = useState<string>(props.initialCheckOut || '2026-06-13');
  const [roomState, setRoomState] = useState<any>({});
  const [pickedAddons, setPickedAddons] = useState<any[]>([]);
  const [promoText, setPromoText] = useState<string>('');
  const [promoObj, setPromoObj] = useState<any>(null);
  const [promoErr, setPromoErr] = useState<string>('');
  const [firstName, setFirstName] = useState<string>('');
  const [lastName, setLastName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [arrival, setArrival] = useState<string>('16:00 - 18:00');
  const [requests, setRequests] = useState<string>('');
  const [errMap, setErrMap] = useState<any>({});
  const [busy, setBusy] = useState<boolean>(false);

  const sym = props.currencySymbol || '$';
  const catalog: any[] = Array.isArray(props.roomCatalog) ? props.roomCatalog : [];
  const addons: any[] = Array.isArray(props.availableAddons) ? props.availableAddons : [];
  const promos: any[] = Array.isArray(props.promoCodes) ? props.promoCodes : [];
  const taxPct = typeof props.taxRatePercent === 'number' ? props.taxRatePercent : 12;

  const startMs = Date.parse(checkIn);
  const endMs = Date.parse(checkOut);
  const nights = !isNaN(startMs) && !isNaN(endMs) && endMs > startMs ? Math.round((endMs - startMs) / 86400000) : 0;

  let roomSubtotal = 0;
  let guestTotal = 0;
  const activeRooms: any[] = [];
  for (let i = 0; i < catalog.length; i++) {
    const rm = catalog[i];
    const st = roomState[rm.id] || { roomTypeId: rm.id, quantity: 0, adults: 0, children: 0 };
    if (st.quantity > 0) {
      roomSubtotal += (rm.nightlyRateCents || 0) * st.quantity * nights;
      guestTotal += (st.adults || 0) + (st.children || 0);
      activeRooms.push(st);
    }
  }

  let addonSubtotal = 0;
  for (let i = 0; i < addons.length; i++) {
    const a = addons[i];
    if (pickedAddons.indexOf(a.id) >= 0) {
      if (a.pricingBasis === 'per_night') {
        addonSubtotal += (a.priceCents || 0) * nights;
      } else if (a.pricingBasis === 'per_guest') {
        addonSubtotal += (a.priceCents || 0) * guestTotal;
      } else {
        addonSubtotal += a.priceCents || 0;
      }
    }
  }

  const discountVal = promoObj ? Math.round((roomSubtotal * (promoObj.discountPercent || 0)) / 100) : 0;
  const taxable = Math.max(0, roomSubtotal - discountVal + addonSubtotal);
  const taxVal = Math.round((taxable * taxPct) / 100);
  const grandTotal = taxable + taxVal;

  const incRoom = (rm: any, delta: number) => {
    const cur = roomState[rm.id] || { roomTypeId: rm.id, quantity: 0, adults: 0, children: 0 };
    const nextQty = Math.max(0, Math.min(rm.availableUnits || 5, cur.quantity + delta));
    const maxCap = nextQty * (rm.maxOccupancy || 2);
    const nextAdults = nextQty === 0 ? 0 : Math.max(1, Math.min(cur.adults || 1, maxCap));
    const nextChildren = nextQty === 0 ? 0 : Math.max(0, Math.min(cur.children || 0, maxCap - nextAdults));
    setRoomState({
      ...roomState,
      [rm.id]: { roomTypeId: rm.id, quantity: nextQty, adults: nextAdults, children: nextChildren },
    });
  };

  const incAdult = (rm: any, delta: number) => {
    const cur = roomState[rm.id];
    if (!cur || cur.quantity <= 0) return;
    const cap = cur.quantity * (rm.maxOccupancy || 2);
    const next = Math.max(1, Math.min(cap - (cur.children || 0), (cur.adults || 1) + delta));
    setRoomState({ ...roomState, [rm.id]: { ...cur, adults: next } });
  };

  const incChild = (rm: any, delta: number) => {
    const cur = roomState[rm.id];
    if (!cur || cur.quantity <= 0) return;
    const cap = cur.quantity * (rm.maxOccupancy || 2);
    const next = Math.max(0, Math.min(cap - (cur.adults || 1), (cur.children || 0) + delta));
    setRoomState({ ...roomState, [rm.id]: { ...cur, children: next } });
  };

  const handleContinue = () => {
    const nextErrs: any = {};
    if (step === 1) {
      if (nights <= 0) {
        nextErrs.dates = 'Check-out date must be after check-in date.';
      }
      if (activeRooms.length === 0) {
        nextErrs.rooms = 'Select at least one room to continue.';
      } else {
        for (let i = 0; i < activeRooms.length; i++) {
          const ar = activeRooms[i];
          const found = catalog.find((x: any) => x.id === ar.roomTypeId);
          if (found && ar.adults + ar.children > found.maxOccupancy * ar.quantity) {
            nextErrs.rooms = 'Guest count exceeds capacity for ' + found.name + '.';
            break;
          }
        }
      }
    } else if (step === 3) {
      if (!firstName.trim()) nextErrs.firstName = 'First name is required.';
      if (!lastName.trim()) nextErrs.lastName = 'Last name is required.';
      if (email.indexOf('@') < 0) nextErrs.email = 'Enter a valid email address.';
      if (phone.trim().length < 7) nextErrs.phone = 'Enter a valid contact phone number.';
    }
    setErrMap(nextErrs);
    if (Object.keys(nextErrs).length === 0 && step < 4) {
      setStep(step + 1);
    }
  };

  const handlePromo = () => {
    const code = promoText.trim().toUpperCase();
    let hit: any = null;
    for (let i = 0; i < promos.length; i++) {
      if (String(promos[i].code || '').toUpperCase() === code) {
        hit = promos[i];
        break;
      }
    }
    if (!hit) {
      setPromoObj(null);
      setPromoErr('Promo code not recognized.');
    } else {
      setPromoObj(hit);
      setPromoErr('');
    }
  };

  const handleFinalSubmit = async () => {
    setBusy(true);
    try {
      await props.onSubmitReservation({
        checkInDate: checkIn,
        checkOutDate: checkOut,
        rooms: activeRooms,
        addonIds: pickedAddons,
        guest: {
          firstName,
          lastName,
          email,
          phone,
          arrivalWindow: arrival,
          specialRequests: requests,
        },
        promoCode: promoObj ? promoObj.code : null,
        totals: {
          nights,
          totalGuests: guestTotal,
          roomSubtotalCents: roomSubtotal,
          addonSubtotalCents: addonSubtotal,
          discountCents: discountVal,
          taxCents: taxVal,
          totalCents: grandTotal,
        },
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="hotel-booking-flow">
      <nav aria-label="Booking progress" className="booking-steps-nav">
        <button
          type="button"
          disabled={1 > step}
          className={step === 1 ? 'step-item step-active' : step > 1 ? 'step-item step-complete' : 'step-item'}
          onClick={() => setStep(1)}
        >
          <span className="step-num">1</span>
          <span>Dates & Rooms</span>
        </button>
        <button
          type="button"
          disabled={2 > step}
          className={step === 2 ? 'step-item step-active' : step > 2 ? 'step-item step-complete' : 'step-item'}
          onClick={() => setStep(2)}
        >
          <span className="step-num">2</span>
          <span>Add-ons</span>
        </button>
        <button
          type="button"
          disabled={3 > step}
          className={step === 3 ? 'step-item step-active' : step > 3 ? 'step-item step-complete' : 'step-item'}
          onClick={() => setStep(3)}
        >
          <span className="step-num">3</span>
          <span>Guest Details</span>
        </button>
        <button
          type="button"
          disabled={4 > step}
          className={step === 4 ? 'step-item step-active' : 'step-item'}
          onClick={() => setStep(4)}
        >
          <span className="step-num">4</span>
          <span>Review & Confirm</span>
        </button>
      </nav>

      <div className="booking-layout">
        <div className="booking-main-pane">
          {step === 1 ? (
            <div className="dates-rooms-step">
              <div className="date-range-bar">
                <div>
                  <label>Check-in</label>
                  <input type="date" value={checkIn} onChange={(e: any) => setCheckIn(e.target.value)} />
                </div>
                <div>
                  <label>Check-out</label>
                  <input type="date" value={checkOut} onChange={(e: any) => setCheckOut(e.target.value)} />
                </div>
                <span className="nights-pill">{nights + ' nights'}</span>
              </div>
              {errMap.dates ? <p className="field-error">{errMap.dates}</p> : null}
              {errMap.rooms ? <p className="field-error">{errMap.rooms}</p> : null}
              <div className="room-catalog-list">
                {catalog.map((rm: any, idx: number) => {
                  const sel = roomState[rm.id] || { roomTypeId: rm.id, quantity: 0, adults: 0, children: 0 };
                  return (
                    <article key={rm.id || idx} className="room-card">
                      <div className="room-card-info">
                        <h3>{rm.name}</h3>
                        <p>{'Up to ' + rm.maxOccupancy + ' guests per room · ' + rm.availableUnits + ' available'}</p>
                        <ul className="room-amenities">
                          {(rm.amenities || []).map((am: any, j: number) => (
                            <li key={j}>{am}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="room-card-controls">
                        <strong className="room-rate">
                          {sym + ((rm.nightlyRateCents || 0) / 100).toFixed(2) + ' / night'}
                        </strong>
                        <div className="stepper-group">
                          <span>Rooms</span>
                          <button type="button" onClick={() => incRoom(rm, -1)} disabled={sel.quantity === 0}>
                            -
                          </button>
                          <span>{sel.quantity}</span>
                          <button
                            type="button"
                            onClick={() => incRoom(rm, 1)}
                            disabled={sel.quantity >= rm.availableUnits}
                          >
                            +
                          </button>
                        </div>
                        {sel.quantity > 0 ? (
                          <div className="guest-steppers">
                            <div className="stepper-group">
                              <span>Adults</span>
                              <button type="button" onClick={() => incAdult(rm, -1)}>
                                -
                              </button>
                              <span>{sel.adults}</span>
                              <button type="button" onClick={() => incAdult(rm, 1)}>
                                +
                              </button>
                            </div>
                            <div className="stepper-group">
                              <span>Children</span>
                              <button type="button" onClick={() => incChild(rm, -1)}>
                                -
                              </button>
                              <span>{sel.children}</span>
                              <button type="button" onClick={() => incChild(rm, 1)}>
                                +
                              </button>
                            </div>
                          </div>
                        ) : null}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ) : step === 2 ? (
            <div className="addons-step">
              <h3>Enhance Your Stay</h3>
              <div className="addon-list">
                {addons.map((a: any, idx: number) => {
                  const isChecked = pickedAddons.indexOf(a.id) >= 0;
                  const est =
                    a.pricingBasis === 'per_night'
                      ? (a.priceCents || 0) * nights
                      : a.pricingBasis === 'per_guest'
                        ? (a.priceCents || 0) * guestTotal
                        : a.priceCents || 0;
                  return (
                    <label key={a.id || idx} className="addon-option">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {
                          if (isChecked) {
                            setPickedAddons(pickedAddons.filter((x: any) => x !== a.id));
                          } else {
                            setPickedAddons([...pickedAddons, a.id]);
                          }
                        }}
                      />
                      <div className="addon-meta">
                        <strong>{a.name}</strong>
                        <p>{a.description}</p>
                      </div>
                      <div className="addon-price">
                        <strong>{sym + (est / 100).toFixed(2)}</strong>
                        <small>{String(a.pricingBasis || 'flat').replace('_', ' ')}</small>
                      </div>
                    </label>
                  );
                })}
              </div>
              <div className="promo-box">
                <label>Promo Code</label>
                <div className="promo-input-row">
                  <input
                    type="text"
                    value={promoText}
                    onChange={(e: any) => setPromoText(e.target.value)}
                    placeholder="Enter code"
                  />
                  <button type="button" onClick={handlePromo}>
                    Apply
                  </button>
                </div>
                {promoObj ? (
                  <p className="promo-applied">
                    {'Code ' + promoObj.code + ' applied (' + promoObj.discountPercent + '% off room subtotal)'}
                  </p>
                ) : null}
                {promoErr ? <p className="promo-feedback">{promoErr}</p> : null}
              </div>
            </div>
          ) : step === 3 ? (
            <div className="guest-details-step">
              <h3>Primary Guest Information</h3>
              <div className="guest-form-grid">
                <div className="field-group">
                  <label>First Name</label>
                  <input type="text" value={firstName} onChange={(e: any) => setFirstName(e.target.value)} />
                  {errMap.firstName ? <span className="field-error">{errMap.firstName}</span> : null}
                </div>
                <div className="field-group">
                  <label>Last Name</label>
                  <input type="text" value={lastName} onChange={(e: any) => setLastName(e.target.value)} />
                  {errMap.lastName ? <span className="field-error">{errMap.lastName}</span> : null}
                </div>
                <div className="field-group">
                  <label>Email</label>
                  <input type="email" value={email} onChange={(e: any) => setEmail(e.target.value)} />
                  {errMap.email ? <span className="field-error">{errMap.email}</span> : null}
                </div>
                <div className="field-group">
                  <label>Phone</label>
                  <input type="tel" value={phone} onChange={(e: any) => setPhone(e.target.value)} />
                  {errMap.phone ? <span className="field-error">{errMap.phone}</span> : null}
                </div>
                <div className="field-group">
                  <label>Estimated Arrival</label>
                  <select value={arrival} onChange={(e: any) => setArrival(e.target.value)}>
                    <option value="14:00 - 16:00">14:00 - 16:00</option>
                    <option value="16:00 - 18:00">16:00 - 18:00</option>
                    <option value="18:00 - 20:00">18:00 - 20:00</option>
                    <option value="20:00 - 22:00">20:00 - 22:00</option>
                    <option value="After 22:00">After 22:00</option>
                  </select>
                </div>
                <div className="field-group field-full">
                  <label>Special Requests</label>
                  <textarea rows={3} value={requests} onChange={(e: any) => setRequests(e.target.value)} />
                </div>
              </div>
            </div>
          ) : (
            <div className="review-confirm-step">
              <h3>Review Reservation</h3>
              <p>{'Guest: ' + firstName + ' ' + lastName + ' (' + email + ', ' + phone + ')'}</p>
              <p>{'Arrival Window: ' + arrival}</p>
              {requests ? <p>{'Requests: ' + requests}</p> : null}
              <p>{'Total Due: ' + sym + (grandTotal / 100).toFixed(2)}</p>
            </div>
          )}

          <div className="booking-nav-actions">
            {step > 1 ? (
              <button type="button" onClick={() => setStep(step - 1)}>
                Back
              </button>
            ) : null}
            {step < 4 ? (
              <button type="button" onClick={handleContinue}>
                Continue
              </button>
            ) : (
              <button type="button" disabled={busy} onClick={handleFinalSubmit}>
                {busy ? 'Confirming...' : 'Confirm Reservation'}
              </button>
            )}
          </div>
        </div>

        <aside className="booking-summary-sidebar">
          <h3>{props.hotelName || 'Hotel Reservation'}</h3>
          <p className="summary-dates">
            {(checkIn || 'Select') + ' → ' + (checkOut || 'Select') + ' (' + nights + ' nights)'}
          </p>
          <ul className="summary-room-list">
            {activeRooms.map((item: any, idx: number) => {
              const rm = catalog.find((r: any) => r.id === item.roomTypeId);
              const cost = (rm ? rm.nightlyRateCents : 0) * item.quantity * nights;
              return (
                <li key={item.roomTypeId || idx}>
                  <span>
                    {item.quantity + ' × ' + (rm ? rm.name : item.roomTypeId) + ' (' + item.adults + 'A, ' + item.children + 'C)'}
                  </span>
                  <strong>{sym + (cost / 100).toFixed(2)}</strong>
                </li>
              );
            })}
          </ul>
          <dl className="summary-totals">
            <div>
              <dt>Rooms Subtotal</dt>
              <dd>{sym + (roomSubtotal / 100).toFixed(2)}</dd>
            </div>
            <div>
              <dt>Add-ons</dt>
              <dd>{sym + (addonSubtotal / 100).toFixed(2)}</dd>
            </div>
            {discountVal > 0 ? (
              <div>
                <dt>Promo Discount</dt>
                <dd>{'-' + sym + (discountVal / 100).toFixed(2)}</dd>
              </div>
            ) : null}
            <div>
              <dt>Taxes & Fees</dt>
              <dd>{sym + (taxVal / 100).toFixed(2)}</dd>
            </div>
            <div className="summary-grand-total">
              <dt>Total</dt>
              <dd>{sym + (grandTotal / 100).toFixed(2)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </section>
  );
};
