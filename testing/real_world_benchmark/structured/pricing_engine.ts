export interface PricingRule {
  calculate(basePrice: number): number;
}

export class RegularPricing implements PricingRule {
  calculate(basePrice: number): number {
    return Math.max(0, basePrice);
  }
}

export class MemberPricing implements PricingRule {
  calculate(basePrice: number): number {
    return Math.max(0, Math.round(basePrice * 0.85 * 100) / 100);
  }
}

export class PricingEngine {
  constructor(private readonly rule: PricingRule) {}

  quote(items: number[]): number {
    const subtotal = items.reduce((sum, price) => sum + Math.max(0, price), 0);
    return this.rule.calculate(subtotal);
  }
}
