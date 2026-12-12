import React, { useMemo, useState } from 'react';

const ANNUAL_DISCOUNT = 0.2;

function computeCyclePricing(monthlyPrice, billingCycle, seatCount) {
  if (monthlyPrice === null) {
    return { unitPrice: null, totalDue: null, annualSavings: 0 };
  }
  const discountedUnit = billingCycle === 'annual'
    ? Math.round(monthlyPrice * (1 - ANNUAL_DISCOUNT))
    : monthlyPrice;
  const totalDue = billingCycle === 'annual'
    ? discountedUnit * seatCount * 12
    : discountedUnit * seatCount;
  const annualSavings = Math.round(monthlyPrice * ANNUAL_DISCOUNT * seatCount * 12);

  return { unitPrice: discountedUnit, totalDue, annualSavings };
}

function BillingCycleToggle({ cycle, onChangeCycle, seatCount, onChangeSeats }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 20 }}>
      <div style={{ display: 'inline-flex', backgroundColor: '#f3f4f6', borderRadius: 8, padding: 4 }}>
        {['monthly', 'annual'].map((option) => {
          const active = cycle === option;
          return (
            <button
              key={option}
              type="button"
              onClick={() => onChangeCycle(option)}
              style={{
                padding: '6px 14px',
                borderRadius: 6,
                border: 'none',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: 13,
                backgroundColor: active ? '#ffffff' : 'transparent',
                color: active ? '#111827' : '#6b7280',
              }}
            >
              {option === 'monthly' ? 'Monthly' : 'Annual (Save 20%)'}
            </button>
          );
        })}
      </div>

      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#374151' }}>
        <span>Seats:</span>
        <input
          type="number"
          min={1}
          max={500}
          value={seatCount}
          onChange={(e) => onChangeSeats(Math.max(1, Number(e.target.value) || 1))}
          style={{ width: 72, padding: '4px 8px', border: '1px solid #d1d5db', borderRadius: 6 }}
        />
      </label>
    </div>
  );
}

function PlanFeatureList({ features }) {
  return (
    <ul style={{ listStyle: 'none', padding: 0, margin: '14px 0', display: 'grid', gap: 8 }}>
      {features.map((feat) => (
        <li key={feat.label} style={{ fontSize: 13, color: feat.included ? '#1f2937' : '#9ca3af', display: 'flex', gap: 8 }}>
          <span>{feat.included ? '✓' : '—'}</span>
          <span>{feat.label}</span>
        </li>
      ))}
    </ul>
  );
}

function PlanCard({ plan, billingCycle, seatCount, isSelected, onSelect }) {
  const pricing = useMemo(
    () => computeCyclePricing(plan.monthlyPrice, billingCycle, seatCount),
    [plan.monthlyPrice, billingCycle, seatCount]
  );

  return (
    <div
      style={{
        border: isSelected ? '2px solid #2563eb' : plan.recommended ? '2px solid #93c5fd' : '1px solid #e5e7eb',
        borderRadius: 12,
        padding: 18,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        backgroundColor: '#ffffff',
      }}
    >
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <h3 style={{ margin: 0, fontSize: 17 }}>{plan.name}</h3>
          {plan.recommended && (
            <span style={{ fontSize: 11, fontWeight: 700, color: '#1d4ed8', backgroundColor: '#dbeafe', padding: '2px 8px', borderRadius: 999 }}>
              Popular
            </span>
          )}
        </div>
        <p style={{ margin: '0 0 12px', fontSize: 13, color: '#6b7280' }}>{plan.tagline}</p>

        <div style={{ marginBottom: 8 }}>
          {pricing.unitPrice === null ? (
            <span style={{ fontSize: 24, fontWeight: 700 }}>Custom</span>
          ) : (
            <>
              <span style={{ fontSize: 28, fontWeight: 700 }}>${pricing.unitPrice}</span>
              <span style={{ fontSize: 13, color: '#6b7280' }}> / seat / mo</span>
            </>
          )}
        </div>

        {pricing.totalDue !== null && (
          <div style={{ fontSize: 12, color: '#4b5563' }}>
            Billed ${pricing.totalDue.toLocaleString()} {billingCycle === 'annual' ? 'per year' : 'per month'}
            {billingCycle === 'annual' && pricing.annualSavings > 0 ? ` (save $${pricing.annualSavings}/yr)` : ''}
          </div>
        )}

        <PlanFeatureList features={plan.features} />
      </div>

      <button
        type="button"
        onClick={() => onSelect(plan.id, pricing)}
        style={{
          width: '100%',
          padding: '10px 14px',
          borderRadius: 8,
          border: 'none',
          cursor: 'pointer',
          fontWeight: 600,
          backgroundColor: isSelected ? '#1e40af' : plan.recommended ? '#2563eb' : '#f3f4f6',
          color: isSelected || plan.recommended ? '#ffffff' : '#111827',
        }}
      >
        {isSelected ? 'Selected Plan' : plan.ctaLabel || 'Choose Plan'}
      </button>
    </div>
  );
}

export default function SubscriptionPlanGrid({ plans = [], initialPlanId = null, onConfirmPlan }) {
  const [billingCycle, setBillingCycle] = useState('annual');
  const [seatCount, setSeatCount] = useState(5);
  const [selectedPlanId, setSelectedPlanId] = useState(initialPlanId);

  const handleSelectPlan = (planId, pricing) => {
    setSelectedPlanId(planId);
    onConfirmPlan?.({ planId, billingCycle, seatCount, totalDue: pricing.totalDue });
  };

  return (
    <section style={{ maxWidth: 980, margin: '0 auto', padding: 16 }}>
      <BillingCycleToggle
        cycle={billingCycle}
        onChangeCycle={setBillingCycle}
        seatCount={seatCount}
        onChangeSeats={setSeatCount}
      />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
        {plans.map((plan) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            billingCycle={billingCycle}
            seatCount={seatCount}
            isSelected={selectedPlanId === plan.id}
            onSelect={handleSelectPlan}
          />
        ))}
      </div>
    </section>
  );
}
