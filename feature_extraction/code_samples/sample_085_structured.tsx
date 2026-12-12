import React, { useMemo, useState } from 'react';

export interface RoomTypeOption {
  id: string;
  name: string;
  maxOccupancy: number;
  nightlyRateCents: number;
  amenities: string[];
  availableUnits: number;
}

export interface SelectedRoomItem {
  roomTypeId: string;
  quantity: number;
  adults: number;
  children: number;
}

export type AddonPricingBasis = 'per_night' | 'per_guest' | 'flat';

export interface BookingAddon {
  id: string;
  name: string;
  description: string;
  priceCents: number;
  pricingBasis: AddonPricingBasis;
}

export interface GuestDetails {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  arrivalWindow: string;
  specialRequests: string;
}

export interface PromoCodeRule {
  code: string;
  discountPercent: number;
}

export interface ReservationTotals {
  nights: number;
  totalGuests: number;
  roomSubtotalCents: number;
  addonSubtotalCents: number;
  discountCents: number;
  taxCents: number;
  totalCents: number;
}

export interface ReservationPayload {
  checkInDate: string;
  checkOutDate: string;
  rooms: SelectedRoomItem[];
  addonIds: string[];
  guest: GuestDetails;
  promoCode: string | null;
  totals: ReservationTotals;
}

export interface HotelBookingFlowProps {
  hotelName: string;
  currencySymbol?: string;
  roomCatalog: RoomTypeOption[];
  availableAddons: BookingAddon[];
  taxRatePercent?: number;
  promoCodes?: PromoCodeRule[];
  initialCheckIn?: string;
  initialCheckOut?: string;
  onSubmitReservation: (payload: ReservationPayload) => Promise<void> | void;
}

type BookingStep = 1 | 2 | 3 | 4;
const STEP_LABELS: readonly { step: BookingStep; title: string }[] = [
  { step: 1, title: 'Dates & Rooms' },
  { step: 2, title: 'Add-ons' },
  { step: 3, title: 'Guest Details' },
  { step: 4, title: 'Review & Confirm' },
];
const ARRIVAL_WINDOWS: readonly string[] = ['14:00 - 16:00', '16:00 - 18:00', '18:00 - 20:00', '20:00 - 22:00', 'After 22:00'];
const MS_PER_DAY = 86_400_000;

export function calculateStayNights(checkIn: string, checkOut: string): number {
  const start = Date.parse(checkIn);
  const end = Date.parse(checkOut);
  if (!checkIn || !checkOut || Number.isNaN(start) || Number.isNaN(end) || end <= start) return 0;
  return Math.round((end - start) / MS_PER_DAY);
}

export function formatMoney(cents: number, symbol: string): string {
  return `${symbol}${(cents / 100).toFixed(2)}`;
}

export function computeAddonCents(addon: BookingAddon, nights: number, totalGuests: number): number {
  if (addon.pricingBasis === 'per_night') return addon.priceCents * nights;
  if (addon.pricingBasis === 'per_guest') return addon.priceCents * totalGuests;
  return addon.priceCents;
}

export function computeReservationTotals(
  nights: number,
  selectedRooms: SelectedRoomItem[],
  roomCatalog: RoomTypeOption[],
  selectedAddonIds: string[],
  availableAddons: BookingAddon[],
  discountPercent: number,
  taxRatePercent: number
): ReservationTotals {
  const roomMap = new Map(roomCatalog.map((room) => [room.id, room]));
  let roomSubtotalCents = 0;
  let totalGuests = 0;

  for (const item of selectedRooms) {
    if (item.quantity <= 0) continue;
    const spec = roomMap.get(item.roomTypeId);
    if (spec) roomSubtotalCents += spec.nightlyRateCents * item.quantity * nights;
    totalGuests += item.adults + item.children;
  }

  const addonSubtotalCents = availableAddons
    .filter((addon) => selectedAddonIds.includes(addon.id))
    .reduce((sum, addon) => sum + computeAddonCents(addon, nights, totalGuests), 0);

  const discountCents = Math.round((roomSubtotalCents * discountPercent) / 100);
  const taxableBase = Math.max(0, roomSubtotalCents - discountCents + addonSubtotalCents);
  const taxCents = Math.round((taxableBase * taxRatePercent) / 100);
  return { nights, totalGuests, roomSubtotalCents, addonSubtotalCents, discountCents, taxCents, totalCents: taxableBase + taxCents };
}

function validateBookingStep(
  step: BookingStep,
  nights: number,
  selectedRooms: SelectedRoomItem[],
  roomCatalog: RoomTypeOption[],
  guest: GuestDetails
): Record<string, string> {
  const errors: Record<string, string> = {};
  if (step === 1) {
    if (nights <= 0) errors.dates = 'Check-out date must be after check-in date.';
    const activeRooms = selectedRooms.filter((r) => r.quantity > 0);
    if (activeRooms.length === 0) {
      errors.rooms = 'Select at least one room to continue.';
    } else {
      const roomMap = new Map(roomCatalog.map((r) => [r.id, r]));
      const overCap = activeRooms.find((item) => {
        const spec = roomMap.get(item.roomTypeId);
        return spec && item.adults + item.children > spec.maxOccupancy * item.quantity;
      });
      if (overCap) errors.rooms = `Guest count exceeds capacity for ${roomMap.get(overCap.roomTypeId)?.name}.`;
    }
  }
  if (step === 3) {
    if (!guest.firstName.trim()) errors.firstName = 'First name is required.';
    if (!guest.lastName.trim()) errors.lastName = 'Last name is required.';
    if (!guest.email.includes('@')) errors.email = 'Enter a valid email address.';
    if (guest.phone.trim().length < 7) errors.phone = 'Enter a valid contact phone number.';
  }
  return errors;
}

const StepProgressBar: React.FC<{ currentStep: BookingStep; onJumpToStep: (step: BookingStep) => void }> = ({
  currentStep,
  onJumpToStep,
}) => (
  <nav aria-label="Booking progress" className="booking-steps-nav">
    {STEP_LABELS.map(({ step, title }) => (
      <button
        key={step}
        type="button"
        disabled={step > currentStep}
        className={step === currentStep ? 'step-item step-active' : step < currentStep ? 'step-item step-complete' : 'step-item'}
        onClick={() => onJumpToStep(step)}
      >
        <span className="step-num">{step}</span>
        <span>{title}</span>
      </button>
    ))}
  </nav>
);

const StepperControl: React.FC<{
  label: string;
  value: number;
  disableDec?: boolean;
  disableInc?: boolean;
  onDecrement: () => void;
  onIncrement: () => void;
}> = ({ label, value, disableDec, disableInc, onDecrement, onIncrement }) => (
  <div className="stepper-group">
    <span>{label}</span>
    <button type="button" onClick={onDecrement} disabled={disableDec}>-</button>
    <span>{value}</span>
    <button type="button" onClick={onIncrement} disabled={disableInc}>+</button>
  </div>
);

const RoomSelectionRow: React.FC<{
  room: RoomTypeOption;
  selection: SelectedRoomItem;
  currencySymbol: string;
  onUpdate: (next: SelectedRoomItem) => void;
}> = ({ room, selection, currencySymbol, onUpdate }) => {
  const maxGuests = room.maxOccupancy * Math.max(1, selection.quantity);

  const updateQuantity = (delta: number) => {
    const nextQty = Math.max(0, Math.min(room.availableUnits, selection.quantity + delta));
    const nextAdults = nextQty === 0 ? 0 : Math.max(1, Math.min(selection.adults || 1, nextQty * room.maxOccupancy));
    const nextChildren = nextQty === 0 ? 0 : Math.max(0, Math.min(selection.children, nextQty * room.maxOccupancy - nextAdults));
    onUpdate({ roomTypeId: room.id, quantity: nextQty, adults: nextAdults, children: nextChildren });
  };

  const updateGuests = (field: 'adults' | 'children', delta: number) => {
    if (selection.quantity === 0) return;
    const minVal = field === 'adults' ? 1 : 0;
    const otherCount = field === 'adults' ? selection.children : selection.adults;
    const nextVal = Math.max(minVal, Math.min(maxGuests - otherCount, selection[field] + delta));
    onUpdate({ ...selection, [field]: nextVal });
  };

  return (
    <article className="room-card">
      <div className="room-card-info">
        <h3>{room.name}</h3>
        <p>Up to {room.maxOccupancy} guests per room · {room.availableUnits} available</p>
        <ul className="room-amenities">{room.amenities.map((item) => <li key={item}>{item}</li>)}</ul>
      </div>
      <div className="room-card-controls">
        <strong className="room-rate">{formatMoney(room.nightlyRateCents, currencySymbol)} / night</strong>
        <StepperControl
          label="Rooms"
          value={selection.quantity}
          disableDec={selection.quantity === 0}
          disableInc={selection.quantity >= room.availableUnits}
          onDecrement={() => updateQuantity(-1)}
          onIncrement={() => updateQuantity(1)}
        />
        {selection.quantity > 0 && (
          <div className="guest-steppers">
            <StepperControl
              label="Adults"
              value={selection.adults}
              onDecrement={() => updateGuests('adults', -1)}
              onIncrement={() => updateGuests('adults', 1)}
            />
            <StepperControl
              label="Children"
              value={selection.children}
              onDecrement={() => updateGuests('children', -1)}
              onIncrement={() => updateGuests('children', 1)}
            />
          </div>
        )}
      </div>
    </article>
  );
};

const AddonsStep: React.FC<{
  addons: BookingAddon[];
  selectedAddonIds: string[];
  nights: number;
  totalGuests: number;
  currencySymbol: string;
  promoInput: string;
  appliedPromo: PromoCodeRule | null;
  promoMessage: string | null;
  onToggleAddon: (addonId: string) => void;
  onPromoInputChange: (val: string) => void;
  onApplyPromo: () => void;
}> = ({
  addons, selectedAddonIds, nights, totalGuests, currencySymbol,
  promoInput, appliedPromo, promoMessage, onToggleAddon, onPromoInputChange, onApplyPromo,
}) => (
  <div className="addons-step">
    <h3>Enhance Your Stay</h3>
    <div className="addon-list">
      {addons.map((addon) => (
        <label key={addon.id} className="addon-option">
          <input type="checkbox" checked={selectedAddonIds.includes(addon.id)} onChange={() => onToggleAddon(addon.id)} />
          <div className="addon-meta">
            <strong>{addon.name}</strong>
            <p>{addon.description}</p>
          </div>
          <div className="addon-price">
            <strong>{formatMoney(computeAddonCents(addon, nights, totalGuests), currencySymbol)}</strong>
            <small>{addon.pricingBasis.replace('_', ' ')}</small>
          </div>
        </label>
      ))}
    </div>
    <div className="promo-box">
      <label htmlFor="promo-code-input">Promo Code</label>
      <div className="promo-input-row">
        <input id="promo-code-input" type="text" value={promoInput} onChange={(e) => onPromoInputChange(e.target.value)} placeholder="Enter code" />
        <button type="button" onClick={onApplyPromo}>Apply</button>
      </div>
      {appliedPromo && <p className="promo-applied">Code {appliedPromo.code} applied ({appliedPromo.discountPercent}% off room subtotal)</p>}
      {promoMessage && <p className="promo-feedback">{promoMessage}</p>}
    </div>
  </div>
);

const GuestDetailsForm: React.FC<{
  guest: GuestDetails;
  errors: Record<string, string>;
  onChange: <K extends keyof GuestDetails>(field: K, value: GuestDetails[K]) => void;
}> = ({ guest, errors, onChange }) => (
  <div className="guest-details-step">
    <h3>Primary Guest Information</h3>
    <div className="guest-form-grid">
      <div className="field-group">
        <label htmlFor="guest-first-name">First Name</label>
        <input id="guest-first-name" type="text" value={guest.firstName} onChange={(e) => onChange('firstName', e.target.value)} />
        {errors.firstName && <span className="field-error">{errors.firstName}</span>}
      </div>
      <div className="field-group">
        <label htmlFor="guest-last-name">Last Name</label>
        <input id="guest-last-name" type="text" value={guest.lastName} onChange={(e) => onChange('lastName', e.target.value)} />
        {errors.lastName && <span className="field-error">{errors.lastName}</span>}
      </div>
      <div className="field-group">
        <label htmlFor="guest-email">Email</label>
        <input id="guest-email" type="email" value={guest.email} onChange={(e) => onChange('email', e.target.value)} />
        {errors.email && <span className="field-error">{errors.email}</span>}
      </div>
      <div className="field-group">
        <label htmlFor="guest-phone">Phone</label>
        <input id="guest-phone" type="tel" value={guest.phone} onChange={(e) => onChange('phone', e.target.value)} />
        {errors.phone && <span className="field-error">{errors.phone}</span>}
      </div>
      <div className="field-group">
        <label htmlFor="guest-arrival">Estimated Arrival</label>
        <select id="guest-arrival" value={guest.arrivalWindow} onChange={(e) => onChange('arrivalWindow', e.target.value)}>
          {ARRIVAL_WINDOWS.map((windowLabel) => <option key={windowLabel} value={windowLabel}>{windowLabel}</option>)}
        </select>
      </div>
      <div className="field-group field-full">
        <label htmlFor="guest-requests">Special Requests</label>
        <textarea id="guest-requests" rows={3} value={guest.specialRequests} onChange={(e) => onChange('specialRequests', e.target.value)} />
      </div>
    </div>
  </div>
);

const ReservationSummarySidebar: React.FC<{
  hotelName: string;
  checkInDate: string;
  checkOutDate: string;
  selectedRooms: SelectedRoomItem[];
  roomCatalog: RoomTypeOption[];
  totals: ReservationTotals;
  currencySymbol: string;
}> = ({ hotelName, checkInDate, checkOutDate, selectedRooms, roomCatalog, totals, currencySymbol }) => {
  const roomMap = new Map(roomCatalog.map((r) => [r.id, r]));
  const chosen = selectedRooms.filter((r) => r.quantity > 0);
  return (
    <aside className="booking-summary-sidebar">
      <h3>{hotelName}</h3>
      <p className="summary-dates">{checkInDate || 'Select'} → {checkOutDate || 'Select'} ({totals.nights} nights)</p>
      <ul className="summary-room-list">
        {chosen.map((item) => {
          const spec = roomMap.get(item.roomTypeId);
          return (
            <li key={item.roomTypeId}>
              <span>{item.quantity} × {spec?.name ?? item.roomTypeId} ({item.adults}A, {item.children}C)</span>
              <strong>{formatMoney((spec?.nightlyRateCents ?? 0) * item.quantity * totals.nights, currencySymbol)}</strong>
            </li>
          );
        })}
      </ul>
      <dl className="summary-totals">
        <div><dt>Rooms Subtotal</dt><dd>{formatMoney(totals.roomSubtotalCents, currencySymbol)}</dd></div>
        <div><dt>Add-ons</dt><dd>{formatMoney(totals.addonSubtotalCents, currencySymbol)}</dd></div>
        {totals.discountCents > 0 && <div><dt>Promo Discount</dt><dd>-{formatMoney(totals.discountCents, currencySymbol)}</dd></div>}
        <div><dt>Taxes & Fees</dt><dd>{formatMoney(totals.taxCents, currencySymbol)}</dd></div>
        <div className="summary-grand-total"><dt>Total</dt><dd>{formatMoney(totals.totalCents, currencySymbol)}</dd></div>
      </dl>
    </aside>
  );
};

export const MultiRoomHotelBookingFlow: React.FC<HotelBookingFlowProps> = ({
  hotelName,
  currencySymbol = '$',
  roomCatalog,
  availableAddons,
  taxRatePercent = 12,
  promoCodes = [],
  initialCheckIn = '2026-06-10',
  initialCheckOut = '2026-06-13',
  onSubmitReservation,
}) => {
  const [step, setStep] = useState<BookingStep>(1);
  const [checkInDate, setCheckInDate] = useState(initialCheckIn);
  const [checkOutDate, setCheckOutDate] = useState(initialCheckOut);
  const [roomSelections, setRoomSelections] = useState<Record<string, SelectedRoomItem>>(() =>
    Object.fromEntries(roomCatalog.map((room) => [room.id, { roomTypeId: room.id, quantity: 0, adults: 0, children: 0 }]))
  );
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<PromoCodeRule | null>(null);
  const [promoMessage, setPromoMessage] = useState<string | null>(null);
  const [guest, setGuest] = useState<GuestDetails>({
    firstName: '', lastName: '', email: '', phone: '', arrivalWindow: ARRIVAL_WINDOWS[1], specialRequests: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedRoomList = useMemo(() => Object.values(roomSelections), [roomSelections]);
  const nights = useMemo(() => calculateStayNights(checkInDate, checkOutDate), [checkInDate, checkOutDate]);
  const totals = useMemo(
    () => computeReservationTotals(nights, selectedRoomList, roomCatalog, selectedAddonIds, availableAddons, appliedPromo?.discountPercent ?? 0, taxRatePercent),
    [nights, selectedRoomList, roomCatalog, selectedAddonIds, availableAddons, appliedPromo, taxRatePercent]
  );

  const handleRoomUpdate = (next: SelectedRoomItem) => {
    setRoomSelections((prev) => ({ ...prev, [next.roomTypeId]: next }));
  };

  const handleToggleAddon = (addonId: string) => {
    setSelectedAddonIds((prev) => (prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId]));
  };

  const handleApplyPromo = () => {
    const matched = promoCodes.find((p) => p.code.toUpperCase() === promoInput.trim().toUpperCase()) ?? null;
    setAppliedPromo(matched);
    setPromoMessage(matched ? null : 'Promo code not recognized.');
  };

  const handleNextStep = () => {
    const stepErrors = validateBookingStep(step, nights, selectedRoomList, roomCatalog, guest);
    setErrors(stepErrors);
    if (Object.keys(stepErrors).length === 0 && step < 4) setStep((prev) => (prev + 1) as BookingStep);
  };

  const handleConfirm = async () => {
    setIsSubmitting(true);
    try {
      await onSubmitReservation({
        checkInDate, checkOutDate, rooms: selectedRoomList.filter((r) => r.quantity > 0),
        addonIds: selectedAddonIds, guest, promoCode: appliedPromo?.code ?? null, totals,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="hotel-booking-flow">
      <StepProgressBar currentStep={step} onJumpToStep={setStep} />
      <div className="booking-layout">
        <div className="booking-main-pane">
          {step === 1 && (
            <div className="dates-rooms-step">
              <div className="date-range-bar">
                <div>
                  <label htmlFor="check-in-input">Check-in</label>
                  <input id="check-in-input" type="date" value={checkInDate} onChange={(e) => setCheckInDate(e.target.value)} />
                </div>
                <div>
                  <label htmlFor="check-out-input">Check-out</label>
                  <input id="check-out-input" type="date" value={checkOutDate} onChange={(e) => setCheckOutDate(e.target.value)} />
                </div>
                <span className="nights-pill">{nights} nights</span>
              </div>
              {errors.dates && <p className="field-error">{errors.dates}</p>}
              {errors.rooms && <p className="field-error">{errors.rooms}</p>}
              <div className="room-catalog-list">
                {roomCatalog.map((room) => (
                  <RoomSelectionRow
                    key={room.id}
                    room={room}
                    selection={roomSelections[room.id]}
                    currencySymbol={currencySymbol}
                    onUpdate={handleRoomUpdate}
                  />
                ))}
              </div>
            </div>
          )}
          {step === 2 && (
            <AddonsStep
              addons={availableAddons}
              selectedAddonIds={selectedAddonIds}
              nights={nights}
              totalGuests={totals.totalGuests}
              currencySymbol={currencySymbol}
              promoInput={promoInput}
              appliedPromo={appliedPromo}
              promoMessage={promoMessage}
              onToggleAddon={handleToggleAddon}
              onPromoInputChange={setPromoInput}
              onApplyPromo={handleApplyPromo}
            />
          )}
          {step === 3 && (
            <GuestDetailsForm
              guest={guest}
              errors={errors}
              onChange={(field, value) => setGuest((prev) => ({ ...prev, [field]: value }))}
            />
          )}
          {step === 4 && (
            <div className="review-confirm-step">
              <h3>Review Reservation</h3>
              <p>Guest: {guest.firstName} {guest.lastName} ({guest.email}, {guest.phone})</p>
              <p>Arrival Window: {guest.arrivalWindow}</p>
              {guest.specialRequests && <p>Requests: {guest.specialRequests}</p>}
              <p>Total Due: {formatMoney(totals.totalCents, currencySymbol)}</p>
            </div>
          )}
          <div className="booking-nav-actions">
            {step > 1 && <button type="button" onClick={() => setStep((prev) => (prev - 1) as BookingStep)}>Back</button>}
            {step < 4 ? (
              <button type="button" onClick={handleNextStep}>Continue</button>
            ) : (
              <button type="button" disabled={isSubmitting} onClick={handleConfirm}>
                {isSubmitting ? 'Confirming...' : 'Confirm Reservation'}
              </button>
            )}
          </div>
        </div>
        <ReservationSummarySidebar
          hotelName={hotelName}
          checkInDate={checkInDate}
          checkOutDate={checkOutDate}
          selectedRooms={selectedRoomList}
          roomCatalog={roomCatalog}
          totals={totals}
          currencySymbol={currencySymbol}
        />
      </div>
    </section>
  );
};
