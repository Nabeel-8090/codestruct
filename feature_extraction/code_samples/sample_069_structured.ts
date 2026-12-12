export type BookingStatus = "confirmed" | "cancelled" | "waitlisted";

export type ConflictStrategy = "reject" | "shift_next" | "waitlist";

export interface TimeInterval {
  readonly startMs: number;
  readonly endMs: number;
}

export interface ResourcePolicy {
  readonly resourceId: string;
  readonly capacity: number;
  readonly bufferBeforeMs: number;
  readonly bufferAfterMs: number;
  readonly workDayStartHour: number;
  readonly workDayEndHour: number;
  readonly maxWaitlistSize: number;
}

export interface BookingRecord {
  readonly bookingId: string;
  readonly resourceId: string;
  readonly customerId: string;
  readonly partySize: number;
  readonly priority: number;
  readonly interval: TimeInterval;
  readonly status: BookingStatus;
  readonly createdAtMs: number;
}

export interface BookingRequest {
  readonly bookingId: string;
  readonly resourceId: string;
  readonly customerId: string;
  readonly partySize: number;
  readonly priority: number;
  readonly desiredInterval: TimeInterval;
  readonly strategy: ConflictStrategy;
  readonly requestedAtMs: number;
}

export interface AvailabilitySlot {
  readonly interval: TimeInterval;
  readonly remainingCapacity: number;
}

export interface BookingOutcome {
  readonly accepted: boolean;
  readonly status: BookingStatus | "rejected";
  readonly booking?: BookingRecord;
  readonly conflicts: readonly BookingRecord[];
  readonly reason?: string;
}

export interface PromotionResult {
  readonly cancelledId: string;
  readonly promoted: readonly BookingRecord[];
}

const MS_PER_HOUR = 3_600_000;
const SLOT_STEP_MS = 15 * 60_000;

export function validateInterval(interval: TimeInterval): void {
  if (!Number.isFinite(interval.startMs) || !Number.isFinite(interval.endMs)) {
    throw new Error("Interval timestamps must be finite numbers");
  }
  if (interval.endMs <= interval.startMs) {
    throw new Error("Interval endMs must exceed startMs");
  }
}

export function applyResourceBuffers(interval: TimeInterval, policy: ResourcePolicy): TimeInterval {
  return {
    startMs: interval.startMs - policy.bufferBeforeMs,
    endMs: interval.endMs + policy.bufferAfterMs,
  };
}

export function intervalsOverlap(a: TimeInterval, b: TimeInterval): boolean {
  return a.startMs < b.endMs && b.startMs < a.endMs;
}

export function isWithinWorkingHours(interval: TimeInterval, policy: ResourcePolicy): boolean {
  const start = new Date(interval.startMs);
  const end = new Date(interval.endMs);
  if (
    start.getUTCFullYear() !== end.getUTCFullYear() ||
    start.getUTCMonth() !== end.getUTCMonth() ||
    start.getUTCDate() !== end.getUTCDate()
  ) {
    return false;
  }
  const midnight = Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate());
  const openMs = midnight + policy.workDayStartHour * MS_PER_HOUR;
  const closeMs = midnight + policy.workDayEndHour * MS_PER_HOUR;
  return interval.startMs >= openMs && interval.endMs <= closeMs;
}

function collectOverlaps(
  bookings: readonly BookingRecord[],
  targetBuffered: TimeInterval,
  policy: ResourcePolicy
): BookingRecord[] {
  return bookings.filter(
    (b) => b.status === "confirmed" && intervalsOverlap(applyResourceBuffers(b.interval, policy), targetBuffered)
  );
}

function computeRemainingCapacity(
  overlaps: readonly BookingRecord[],
  targetBuffered: TimeInterval,
  policy: ResourcePolicy
): number {
  const points = new Set<number>([targetBuffered.startMs, targetBuffered.endMs]);
  for (const booking of overlaps) {
    const buffered = applyResourceBuffers(booking.interval, policy);
    points.add(Math.max(targetBuffered.startMs, buffered.startMs));
    points.add(Math.min(targetBuffered.endMs, buffered.endMs));
  }
  const sorted = Array.from(points).sort((a, b) => a - b);
  let maxUsed = 0;

  for (let i = 0; i < sorted.length - 1; i += 1) {
    const midpoint = (sorted[i] + sorted[i + 1]) / 2;
    let sliceUsed = 0;
    for (const booking of overlaps) {
      const buffered = applyResourceBuffers(booking.interval, policy);
      if (midpoint >= buffered.startMs && midpoint <= buffered.endMs) {
        sliceUsed += booking.partySize;
      }
    }
    if (sliceUsed > maxUsed) {
      maxUsed = sliceUsed;
    }
  }
  return Math.max(0, policy.capacity - maxUsed);
}

function compareWaitlistPriority(a: BookingRecord, b: BookingRecord): number {
  return a.priority !== b.priority ? b.priority - a.priority : a.createdAtMs - b.createdAtMs;
}

export class BookingCalendarService {
  private readonly policies = new Map<string, ResourcePolicy>();
  private readonly bookingsById = new Map<string, BookingRecord>();
  private readonly bookingsByResource = new Map<string, BookingRecord[]>();

  registerResource(policy: ResourcePolicy): void {
    if (policy.capacity <= 0) {
      throw new Error("Resource capacity must be positive");
    }
    this.policies.set(policy.resourceId, policy);
    if (!this.bookingsByResource.has(policy.resourceId)) {
      this.bookingsByResource.set(policy.resourceId, []);
    }
  }

  submitBooking(request: BookingRequest): BookingOutcome {
    validateInterval(request.desiredInterval);
    const policy = this.requirePolicy(request.resourceId);

    if (request.partySize <= 0 || request.partySize > policy.capacity) {
      return { accepted: false, status: "rejected", conflicts: [], reason: "Party size exceeds capacity" };
    }
    if (!isWithinWorkingHours(request.desiredInterval, policy)) {
      return { accepted: false, status: "rejected", conflicts: [], reason: "Outside working hours" };
    }

    const bookings = this.getResourceBookings(request.resourceId);
    const buffered = applyResourceBuffers(request.desiredInterval, policy);
    const overlaps = collectOverlaps(bookings, buffered, policy);
    if (computeRemainingCapacity(overlaps, buffered, policy) >= request.partySize) {
      return this.confirmBooking(request, request.desiredInterval);
    }

    return this.resolveConflict(request, policy, bookings, overlaps);
  }

  cancelBooking(bookingId: string): PromotionResult {
    const existing = this.bookingsById.get(bookingId);
    if (!existing) {
      throw new Error(`Unknown bookingId: ${bookingId}`);
    }
    if (existing.status === "cancelled") {
      return { cancelledId: bookingId, promoted: [] };
    }
    this.replaceBooking({ ...existing, status: "cancelled" });
    if (existing.status !== "confirmed") {
      return { cancelledId: bookingId, promoted: [] };
    }
    return { cancelledId: bookingId, promoted: this.promoteWaitlist(existing.resourceId) };
  }

  getAvailableSlots(resourceId: string, dayStartUtcMs: number, durationMs: number): AvailabilitySlot[] {
    if (durationMs <= 0) {
      throw new Error("Slot duration must be positive");
    }
    const policy = this.requirePolicy(resourceId);
    const bookings = this.getResourceBookings(resourceId);
    const openMs = dayStartUtcMs + policy.workDayStartHour * MS_PER_HOUR;
    const closeMs = dayStartUtcMs + policy.workDayEndHour * MS_PER_HOUR;
    const slots: AvailabilitySlot[] = [];

    for (let cursor = openMs; cursor + durationMs <= closeMs; cursor += SLOT_STEP_MS) {
      const interval: TimeInterval = { startMs: cursor, endMs: cursor + durationMs };
      const buffered = applyResourceBuffers(interval, policy);
      const overlaps = collectOverlaps(bookings, buffered, policy);
      const remainingCapacity = computeRemainingCapacity(overlaps, buffered, policy);
      if (remainingCapacity > 0) {
        slots.push({ interval, remainingCapacity });
      }
    }
    return slots;
  }

  listBookings(resourceId: string, status?: BookingStatus): BookingRecord[] {
    const items = this.getResourceBookings(resourceId);
    return status ? items.filter((item) => item.status === status) : [...items];
  }

  private resolveConflict(
    request: BookingRequest,
    policy: ResourcePolicy,
    bookings: readonly BookingRecord[],
    overlaps: readonly BookingRecord[]
  ): BookingOutcome {
    if (request.strategy === "reject") {
      return { accepted: false, status: "rejected", conflicts: overlaps, reason: "Insufficient capacity" };
    }
    if (request.strategy === "shift_next") {
      const shifted = this.findNextInterval(policy, bookings, request.desiredInterval, request.partySize);
      return shifted
        ? this.confirmBooking(request, shifted)
        : { accepted: false, status: "rejected", conflicts: overlaps, reason: "No alternative slot available" };
    }
    return this.enqueueWaitlist(request, policy, bookings, overlaps);
  }

  private findNextInterval(
    policy: ResourcePolicy,
    bookings: readonly BookingRecord[],
    desired: TimeInterval,
    partySize: number
  ): TimeInterval | null {
    const duration = desired.endMs - desired.startMs;
    const limitMs = desired.startMs + 7 * 24 * MS_PER_HOUR;
    for (let start = desired.startMs + SLOT_STEP_MS; start <= limitMs; start += SLOT_STEP_MS) {
      const candidate: TimeInterval = { startMs: start, endMs: start + duration };
      if (!isWithinWorkingHours(candidate, policy)) continue;
      const buffered = applyResourceBuffers(candidate, policy);
      const overlaps = collectOverlaps(bookings, buffered, policy);
      if (computeRemainingCapacity(overlaps, buffered, policy) >= partySize) {
        return candidate;
      }
    }
    return null;
  }

  private enqueueWaitlist(
    request: BookingRequest,
    policy: ResourcePolicy,
    bookings: readonly BookingRecord[],
    overlaps: readonly BookingRecord[]
  ): BookingOutcome {
    const currentWaitlist = bookings.filter((b) => b.status === "waitlisted").length;
    if (currentWaitlist >= policy.maxWaitlistSize) {
      return { accepted: false, status: "rejected", conflicts: overlaps, reason: "Waitlist capacity reached" };
    }
    const record = this.buildRecord(request, request.desiredInterval, "waitlisted");
    this.storeBooking(record);
    return { accepted: true, status: "waitlisted", booking: record, conflicts: overlaps };
  }

  private promoteWaitlist(resourceId: string): BookingRecord[] {
    const policy = this.requirePolicy(resourceId);
    const candidates = this.getResourceBookings(resourceId)
      .filter((b) => b.status === "waitlisted")
      .sort(compareWaitlistPriority);

    const promoted: BookingRecord[] = [];
    for (const candidate of candidates) {
      const buffered = applyResourceBuffers(candidate.interval, policy);
      const overlaps = collectOverlaps(this.getResourceBookings(resourceId), buffered, policy);
      if (computeRemainingCapacity(overlaps, buffered, policy) >= candidate.partySize) {
        const confirmed: BookingRecord = { ...candidate, status: "confirmed" };
        this.replaceBooking(confirmed);
        promoted.push(confirmed);
      }
    }
    return promoted;
  }

  private confirmBooking(request: BookingRequest, interval: TimeInterval): BookingOutcome {
    const record = this.buildRecord(request, interval, "confirmed");
    this.storeBooking(record);
    return { accepted: true, status: "confirmed", booking: record, conflicts: [] };
  }

  private buildRecord(
    request: BookingRequest,
    interval: TimeInterval,
    status: BookingStatus
  ): BookingRecord {
    return {
      bookingId: request.bookingId,
      resourceId: request.resourceId,
      customerId: request.customerId,
      partySize: request.partySize,
      priority: request.priority,
      interval,
      status,
      createdAtMs: request.requestedAtMs,
    };
  }

  private storeBooking(record: BookingRecord): void {
    if (this.bookingsById.has(record.bookingId)) {
      throw new Error(`Duplicate bookingId: ${record.bookingId}`);
    }
    this.bookingsById.set(record.bookingId, record);
    this.getResourceBookings(record.resourceId).push(record);
  }

  private replaceBooking(updated: BookingRecord): void {
    this.bookingsById.set(updated.bookingId, updated);
    const list = this.getResourceBookings(updated.resourceId);
    const index = list.findIndex((item) => item.bookingId === updated.bookingId);
    if (index !== -1) list[index] = updated;
  }

  private requirePolicy(resourceId: string): ResourcePolicy {
    const policy = this.policies.get(resourceId);
    if (!policy) throw new Error(`Unregistered resourceId: ${resourceId}`);
    return policy;
  }

  private getResourceBookings(resourceId: string): BookingRecord[] {
    const list = this.bookingsByResource.get(resourceId);
    if (!list) throw new Error(`Unregistered resourceId: ${resourceId}`);
    return list;
  }
}
