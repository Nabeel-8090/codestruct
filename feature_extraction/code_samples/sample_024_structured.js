const MS_PER_HOUR = 3600 * 1000;
const MS_PER_DAY = 24 * MS_PER_HOUR;

const DEFAULT_REFUND_TIERS = [
  { minHoursBefore: 168, refundRate: 1.0, label: "full_refund" },
  { minHoursBefore: 48, refundRate: 0.5, label: "partial_50" },
  { minHoursBefore: 24, refundRate: 0.25, label: "partial_25" },
  { minHoursBefore: 0, refundRate: 0.0, label: "no_refund" },
];

export function parseUtcDate(isoDate) {
  if (typeof isoDate !== "string" || !/^\d{4}-\d{2}-\d{2}/.test(isoDate)) {
    throw new TypeError(`Invalid ISO date string: ${isoDate}`);
  }
  const timestamp = Date.parse(isoDate.length === 10 ? `${isoDate}T00:00:00Z` : isoDate);
  if (Number.isNaN(timestamp)) {
    throw new TypeError(`Unparseable date string: ${isoDate}`);
  }
  return new Date(timestamp);
}

export function formatIsoDay(date) {
  return date.toISOString().slice(0, 10);
}

export function validateStayRange(checkInIso, checkOutIso) {
  const checkIn = parseUtcDate(checkInIso);
  const checkOut = parseUtcDate(checkOutIso);
  if (checkOut <= checkIn) {
    throw new RangeError("Check-out date must be strictly after check-in date.");
  }
  return { checkIn, checkOut };
}

export function enumerateStayNights(checkInIso, checkOutIso) {
  const { checkIn, checkOut } = validateStayRange(checkInIso, checkOutIso);
  const nights = [];
  for (let ts = checkIn.getTime(); ts < checkOut.getTime(); ts += MS_PER_DAY) {
    nights.push(new Date(ts));
  }
  return nights;
}

export function isWeekendNight(date) {
  const dayOfWeek = date.getUTCDay();
  return dayOfWeek === 5 || dayOfWeek === 6;
}

export function rangesOverlap(startA, endA, startB, endB) {
  return startA < endB && startB < endA;
}

export function isRoomAvailable(roomId, checkInIso, checkOutIso, reservations) {
  const { checkIn, checkOut } = validateStayRange(checkInIso, checkOutIso);
  const targetStart = checkIn.getTime();
  const targetEnd = checkOut.getTime();

  return !reservations.some((reservation) => {
    if (reservation.roomId !== roomId || reservation.status === "cancelled") {
      return false;
    }
    const existingStart = parseUtcDate(reservation.checkIn).getTime();
    const existingEnd = parseUtcDate(reservation.checkOut).getTime();
    return rangesOverlap(targetStart, targetEnd, existingStart, existingEnd);
  });
}

function resolveSeasonMultiplier(nightIso, seasons, roomType) {
  let activeMultiplier = 1.0;
  let seasonLabel = "standard";

  for (const season of seasons) {
    const appliesToRoom = !season.roomTypes || season.roomTypes.includes(roomType);
    if (!appliesToRoom) continue;

    if (nightIso >= season.startDate && nightIso <= season.endDate) {
      if (season.multiplier > activeMultiplier) {
        activeMultiplier = season.multiplier;
        seasonLabel = season.name;
      }
    }
  }
  return { multiplier: activeMultiplier, seasonLabel };
}

function roundCurrency(amount) {
  return Math.round(amount * 100) / 100;
}

export function calculateStayQuote(room, checkInIso, checkOutIso, options = {}) {
  const {
    seasons = [],
    weekendMultiplier = 1.2,
    promoDiscountRate = 0,
    taxRate = 0.12,
    guests = 1,
  } = options;

  if (guests > room.maxGuests) {
    throw new RangeError(`Room ${room.id} allows at most ${room.maxGuests} guests.`);
  }

  const nights = enumerateStayNights(checkInIso, checkOutIso);
  const nightlyBreakdown = nights.map((nightDate) => {
    const nightIso = formatIsoDay(nightDate);
    const weekend = isWeekendNight(nightDate);
    const season = resolveSeasonMultiplier(nightIso, seasons, room.type);
    const dayFactor = weekend ? weekendMultiplier : 1.0;
    const rate = roundCurrency(room.baseRate * season.multiplier * dayFactor);

    return {
      date: nightIso,
      isWeekend: weekend,
      season: season.seasonLabel,
      multiplier: roundCurrency(season.multiplier * dayFactor),
      rate,
    };
  });

  const subtotal = roundCurrency(nightlyBreakdown.reduce((sum, n) => sum + n.rate, 0));
  const discount = roundCurrency(subtotal * Math.max(0, Math.min(0.5, promoDiscountRate)));
  const taxableAmount = roundCurrency(subtotal - discount);
  const taxes = roundCurrency(taxableAmount * taxRate);
  const total = roundCurrency(taxableAmount + taxes);

  return {
    roomId: room.id,
    nights: nightlyBreakdown.length,
    nightlyBreakdown,
    subtotal,
    discount,
    taxes,
    total,
  };
}

export function resolveRefundTier(hoursBeforeCheckIn, tiers = DEFAULT_REFUND_TIERS) {
  const ordered = [...tiers].sort((a, b) => b.minHoursBefore - a.minHoursBefore);
  for (const tier of ordered) {
    if (hoursBeforeCheckIn >= tier.minHoursBefore) {
      return tier;
    }
  }
  return { minHoursBefore: 0, refundRate: 0, label: "no_refund" };
}

export function computeCancellationRefund(reservation, cancelledAtIso, tiers = DEFAULT_REFUND_TIERS) {
  if (reservation.nonRefundable) {
    return {
      refundableAmount: 0,
      retainedAmount: reservation.totalPaid,
      refundRate: 0,
      tierLabel: "non_refundable",
    };
  }

  const checkInTime = parseUtcDate(reservation.checkIn).getTime();
  const cancelTime = parseUtcDate(cancelledAtIso).getTime();
  const hoursBefore = (checkInTime - cancelTime) / MS_PER_HOUR;
  const tier = resolveRefundTier(hoursBefore, tiers);

  const refundableAmount = roundCurrency(reservation.totalPaid * tier.refundRate);
  const retainedAmount = roundCurrency(reservation.totalPaid - refundableAmount);

  return {
    refundableAmount,
    retainedAmount,
    refundRate: tier.refundRate,
    tierLabel: tier.label,
    hoursBeforeCheckIn: roundCurrency(hoursBefore),
  };
}

export class HotelBookingEngine {
  constructor({ rooms = [], seasons = [], refundTiers = DEFAULT_REFUND_TIERS, taxRate = 0.12 } = {}) {
    this.rooms = new Map(rooms.map((room) => [room.id, room]));
    this.seasons = seasons;
    this.refundTiers = refundTiers;
    this.taxRate = taxRate;
    this.reservations = [];
    this.sequence = 1;
  }

  findAvailableRooms(checkInIso, checkOutIso, guests = 1) {
    const available = [];
    for (const room of this.rooms.values()) {
      if (room.maxGuests < guests) continue;
      if (!isRoomAvailable(room.id, checkInIso, checkOutIso, this.reservations)) continue;

      const quote = calculateStayQuote(room, checkInIso, checkOutIso, {
        seasons: this.seasons,
        taxRate: this.taxRate,
        guests,
      });
      available.push({ room, quote });
    }
    return available.sort((a, b) => a.quote.total - b.quote.total);
  }

  confirmReservation(request) {
    const room = this.rooms.get(request.roomId);
    if (!room) {
      throw new Error(`Unknown room: ${request.roomId}`);
    }
    if (!isRoomAvailable(room.id, request.checkIn, request.checkOut, this.reservations)) {
      throw new Error(`Room ${room.id} is unavailable for the selected dates.`);
    }

    const quote = calculateStayQuote(room, request.checkIn, request.checkOut, {
      seasons: this.seasons,
      promoDiscountRate: request.promoDiscountRate ?? 0,
      taxRate: this.taxRate,
      guests: request.guests ?? 1,
    });

    const confirmationCode = `RES-${String(this.sequence++).padStart(5, "0")}`;
    const reservation = {
      confirmationCode,
      roomId: room.id,
      guestId: request.guestId,
      guests: request.guests ?? 1,
      checkIn: request.checkIn,
      checkOut: request.checkOut,
      nonRefundable: Boolean(request.nonRefundable),
      totalPaid: quote.total,
      quote,
      status: "confirmed",
      createdAt: request.bookedAt ?? new Date().toISOString(),
    };

    this.reservations.push(reservation);
    return reservation;
  }

  cancelReservation(confirmationCode, cancelledAtIso) {
    const reservation = this.reservations.find((r) => r.confirmationCode === confirmationCode);
    if (!reservation) {
      throw new Error(`Reservation not found: ${confirmationCode}`);
    }
    if (reservation.status === "cancelled") {
      throw new Error(`Reservation ${confirmationCode} is already cancelled.`);
    }

    const refund = computeCancellationRefund(reservation, cancelledAtIso, this.refundTiers);
    reservation.status = "cancelled";
    reservation.cancelledAt = cancelledAtIso;
    reservation.refund = refund;

    return { reservation, refund };
  }
}
