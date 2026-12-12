export type ShippingZone =
  | 'DOMESTIC_LOCAL'
  | 'DOMESTIC_REGIONAL'
  | 'DOMESTIC_NATIONAL'
  | 'INTERNATIONAL_NEAR'
  | 'INTERNATIONAL_FAR';

export type ServiceTier = 'ECONOMY' | 'STANDARD' | 'EXPRESS' | 'OVERNIGHT';

export type HazmatClass = 'NONE' | 'LITHIUM_BATTERY' | 'FLAMMABLE_LIQUID' | 'AEROSOL';

export interface DimensionsCm {
  readonly lengthCm: number;
  readonly widthCm: number;
  readonly heightCm: number;
}

export interface ParcelItem {
  readonly sku: string;
  readonly quantity: number;
  readonly unitWeightKg: number;
  readonly dimensionsCm: DimensionsCm;
  readonly unitPriceCents: number;
  readonly hazmatClass: HazmatClass;
}

export interface AddressLocation {
  readonly countryCode: string;
  readonly regionCode: string;
  readonly isRemoteArea: boolean;
}

export interface ShippingQuoteRequest {
  readonly origin: AddressLocation;
  readonly destination: AddressLocation;
  readonly items: readonly ParcelItem[];
  readonly requestedTier: ServiceTier;
  readonly customerLoyaltyTier: 'NONE' | 'SILVER' | 'GOLD';
  readonly insuredValueCents: number;
}

export interface WeightBracket {
  readonly maxBillableKg: number;
  readonly flatFeeCents: number;
  readonly perKgCents: number;
}

export interface ZoneRateSchedule {
  readonly zone: ShippingZone;
  readonly baseFeeCents: number;
  readonly estimatedTransitDays: number;
  readonly brackets: readonly WeightBracket[];
}

export interface CarrierPolicy {
  readonly carrierId: string;
  readonly carrierName: string;
  readonly volumetricDivisor: number;
  readonly supportedTiers: readonly ServiceTier[];
  readonly tierMultipliers: Readonly<Record<ServiceTier, number>>;
  readonly zoneSchedules: readonly ZoneRateSchedule[];
  readonly hazmatFeesCents: Readonly<Record<HazmatClass, number>>;
  readonly remoteAreaSurchargeCents: number;
  readonly fuelSurchargeRate: number;
  readonly freeShippingThresholdCents: number | null;
  readonly insuranceRateBps: number;
}

export interface ChargeBreakdown {
  readonly baseAndWeightCents: number;
  readonly tierAdjustedCents: number;
  readonly hazmatSurchargeCents: number;
  readonly remoteSurchargeCents: number;
  readonly fuelSurchargeCents: number;
  readonly insuranceCents: number;
  readonly discountCents: number;
  readonly totalCents: number;
}

export interface CarrierQuote {
  readonly carrierId: string;
  readonly carrierName: string;
  readonly tier: ServiceTier;
  readonly zone: ShippingZone;
  readonly billableWeightKg: number;
  readonly actualWeightKg: number;
  readonly volumetricWeightKg: number;
  readonly estimatedTransitDays: number;
  readonly freeShippingApplied: boolean;
  readonly breakdown: ChargeBreakdown;
}

export interface RejectedCarrier {
  readonly carrierId: string;
  readonly reason: string;
}

export interface QuoteComparisonResult {
  readonly quotes: readonly CarrierQuote[];
  readonly rejected: readonly RejectedCarrier[];
  readonly cheapestQuote: CarrierQuote | null;
  readonly fastestQuote: CarrierQuote | null;
}

const NEAR_COUNTRY_GROUPS: Readonly<Record<string, readonly string[]>> = {
  US: ['CA', 'MX'],
  CA: ['US'],
  DE: ['FR', 'NL', 'BE', 'AT', 'CH', 'PL'],
  GB: ['IE', 'FR', 'NL'],
};

const TIER_TRANSIT_DELTAS: Readonly<Record<ServiceTier, number>> = {
  ECONOMY: 2,
  STANDARD: 0,
  EXPRESS: -1,
  OVERNIGHT: -3,
};

export function computeItemVolumetricKg(dimensions: DimensionsCm, divisor: number): number {
  if (divisor <= 0) {
    throw new Error('Volumetric divisor must be positive');
  }
  const volumeCm3 = dimensions.lengthCm * dimensions.widthCm * dimensions.heightCm;
  return Math.max(0, volumeCm3 / divisor);
}

export function summarizeShipmentWeights(
  items: readonly ParcelItem[],
  volumetricDivisor: number
): { actualKg: number; volumetricKg: number; billableKg: number } {
  let actualKg = 0;
  let volumetricKg = 0;

  for (const item of items) {
    const qty = Math.max(0, item.quantity);
    actualKg += item.unitWeightKg * qty;
    volumetricKg += computeItemVolumetricKg(item.dimensionsCm, volumetricDivisor) * qty;
  }

  const rawBillable = Math.max(actualKg, volumetricKg);
  const roundedBillable = Math.ceil(rawBillable * 2) / 2;
  return {
    actualKg: Number(actualKg.toFixed(3)),
    volumetricKg: Number(volumetricKg.toFixed(3)),
    billableKg: roundedBillable,
  };
}

export function resolveShippingZone(origin: AddressLocation, destination: AddressLocation): ShippingZone {
  const sameCountry = origin.countryCode.toUpperCase() === destination.countryCode.toUpperCase();
  if (sameCountry) {
    if (origin.regionCode.toUpperCase() === destination.regionCode.toUpperCase()) {
      return 'DOMESTIC_LOCAL';
    }
    const sameMacroPrefix = origin.regionCode.slice(0, 1) === destination.regionCode.slice(0, 1);
    return sameMacroPrefix ? 'DOMESTIC_REGIONAL' : 'DOMESTIC_NATIONAL';
  }

  const nearList = NEAR_COUNTRY_GROUPS[origin.countryCode.toUpperCase()] ?? [];
  if (nearList.includes(destination.countryCode.toUpperCase())) {
    return 'INTERNATIONAL_NEAR';
  }
  return 'INTERNATIONAL_FAR';
}

function computeSubtotalCents(items: readonly ParcelItem[]): number {
  return items.reduce((sum, item) => sum + Math.max(0, item.unitPriceCents) * Math.max(0, item.quantity), 0);
}

function computeBracketFeeCents(schedule: ZoneRateSchedule, billableKg: number): number {
  const sorted = [...schedule.brackets].sort((a, b) => a.maxBillableKg - b.maxBillableKg);
  for (const bracket of sorted) {
    if (billableKg <= bracket.maxBillableKg) {
      return schedule.baseFeeCents + bracket.flatFeeCents + Math.round(billableKg * bracket.perKgCents);
    }
  }
  const fallback = sorted[sorted.length - 1];
  if (!fallback) {
    return schedule.baseFeeCents;
  }
  const excessKg = Math.max(0, billableKg - fallback.maxBillableKg);
  return (
    schedule.baseFeeCents +
    fallback.flatFeeCents +
    Math.round(fallback.maxBillableKg * fallback.perKgCents) +
    Math.round(excessKg * fallback.perKgCents * 1.35)
  );
}

function computeHazmatCharges(
  items: readonly ParcelItem[],
  fees: Readonly<Record<HazmatClass, number>>
): { totalCents: number; hasHazmat: boolean } {
  let totalCents = 0;
  let hasHazmat = false;
  const seenClasses = new Set<HazmatClass>();

  for (const item of items) {
    if (item.hazmatClass === 'NONE' || item.quantity <= 0) {
      continue;
    }
    hasHazmat = true;
    const perClassFee = fees[item.hazmatClass] ?? 0;
    if (!seenClasses.has(item.hazmatClass)) {
      seenClasses.add(item.hazmatClass);
      totalCents += perClassFee;
    }
    if (item.hazmatClass === 'FLAMMABLE_LIQUID') {
      totalCents += Math.round(perClassFee * 0.25) * Math.max(0, item.quantity - 1);
    }
  }

  return { totalCents, hasHazmat };
}

function qualifiesForFreeShipping(
  request: ShippingQuoteRequest,
  policy: CarrierPolicy,
  zone: ShippingZone,
  subtotalCents: number,
  hasHazmat: boolean
): boolean {
  if (policy.freeShippingThresholdCents === null || hasHazmat) {
    return false;
  }
  if (request.requestedTier !== 'ECONOMY' && request.requestedTier !== 'STANDARD') {
    return false;
  }
  if (zone === 'INTERNATIONAL_FAR') {
    return false;
  }
  const loyaltyReduction =
    request.customerLoyaltyTier === 'GOLD' ? 0.7 : request.customerLoyaltyTier === 'SILVER' ? 0.85 : 1;
  return subtotalCents >= Math.round(policy.freeShippingThresholdCents * loyaltyReduction);
}

function estimateTransitDays(baseDays: number, tier: ServiceTier, isRemote: boolean): number {
  const adjusted = baseDays + TIER_TRANSIT_DELTAS[tier] + (isRemote ? 2 : 0);
  return Math.max(1, adjusted);
}

export class CarrierRateEngine {
  quoteSingle(request: ShippingQuoteRequest, policy: CarrierPolicy): CarrierQuote | RejectedCarrier {
    if (request.items.length === 0) {
      return { carrierId: policy.carrierId, reason: 'EMPTY_SHIPMENT' };
    }
    if (!policy.supportedTiers.includes(request.requestedTier)) {
      return { carrierId: policy.carrierId, reason: 'UNSUPPORTED_TIER' };
    }

    const zone = resolveShippingZone(request.origin, request.destination);
    const schedule = policy.zoneSchedules.find((entry) => entry.zone === zone);
    if (!schedule) {
      return { carrierId: policy.carrierId, reason: 'ZONE_NOT_SERVICED' };
    }

    const weights = summarizeShipmentWeights(request.items, policy.volumetricDivisor);
    const hazmat = computeHazmatCharges(request.items, policy.hazmatFeesCents);
    if (hazmat.hasHazmat && request.requestedTier === 'OVERNIGHT') {
      return { carrierId: policy.carrierId, reason: 'HAZMAT_AIR_RESTRICTION' };
    }

    const baseAndWeightCents = computeBracketFeeCents(schedule, weights.billableKg);
    const tierMultiplier = policy.tierMultipliers[request.requestedTier] ?? 1;
    const tierAdjustedCents = Math.round(baseAndWeightCents * tierMultiplier);
    const remoteSurchargeCents = request.destination.isRemoteArea ? policy.remoteAreaSurchargeCents : 0;
    const fuelBase = tierAdjustedCents + remoteSurchargeCents;
    const fuelSurchargeCents = Math.round(fuelBase * policy.fuelSurchargeRate);
    const insuranceCents = Math.round((request.insuredValueCents * policy.insuranceRateBps) / 10000);

    const subtotalCents = computeSubtotalCents(request.items);
    const freeShippingApplied = qualifiesForFreeShipping(request, policy, zone, subtotalCents, hazmat.hasHazmat);
    const discountCents = freeShippingApplied ? tierAdjustedCents + fuelSurchargeCents : 0;

    const totalCents = Math.max(
      0,
      tierAdjustedCents +
        hazmat.totalCents +
        remoteSurchargeCents +
        fuelSurchargeCents +
        insuranceCents -
        discountCents
    );

    return {
      carrierId: policy.carrierId,
      carrierName: policy.carrierName,
      tier: request.requestedTier,
      zone,
      billableWeightKg: weights.billableKg,
      actualWeightKg: weights.actualKg,
      volumetricWeightKg: weights.volumetricKg,
      estimatedTransitDays: estimateTransitDays(
        schedule.estimatedTransitDays,
        request.requestedTier,
        request.destination.isRemoteArea
      ),
      freeShippingApplied,
      breakdown: {
        baseAndWeightCents,
        tierAdjustedCents,
        hazmatSurchargeCents: hazmat.totalCents,
        remoteSurchargeCents,
        fuelSurchargeCents,
        insuranceCents,
        discountCents,
        totalCents,
      },
    };
  }

  compareQuotes(request: ShippingQuoteRequest, policies: readonly CarrierPolicy[]): QuoteComparisonResult {
    const quotes: CarrierQuote[] = [];
    const rejected: RejectedCarrier[] = [];

    for (const policy of policies) {
      const outcome = this.quoteSingle(request, policy);
      if ('breakdown' in outcome) {
        quotes.push(outcome);
      } else {
        rejected.push(outcome);
      }
    }

    const sortedByPrice = [...quotes].sort((a, b) => a.breakdown.totalCents - b.breakdown.totalCents);
    const sortedBySpeed = [...quotes].sort((a, b) => a.estimatedTransitDays - b.estimatedTransitDays);

    return {
      quotes: sortedByPrice,
      rejected,
      cheapestQuote: sortedByPrice[0] ?? null,
      fastestQuote: sortedBySpeed[0] ?? null,
    };
  }
}
