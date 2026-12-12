import React, { useState } from 'react';

const STEPS = [
  { id: 'profile', title: 'Profile' },
  { id: 'workspace', title: 'Workspace' },
  { id: 'billing', title: 'Billing' },
  { id: 'review', title: 'Review' },
];

const DEFAULT_VALUES = {
  fullName: '',
  email: '',
  role: 'admin',
  workspaceName: '',
  workspaceSlug: '',
  region: 'us-east',
  teamSize: '1-10',
  planTier: 'growth',
  cardLastFourOrFull: '',
  cardExpiry: '',
  cardCvc: '',
  billingZip: '',
  acceptedTerms: false,
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const EXPIRY_PATTERN = /^(0[1-9]|1[0-2])\/\d{2}$/;

const STEP_VALIDATORS = {
  profile(values) {
    const errors = {};
    if (values.fullName.trim().length < 2) {
      errors.fullName = 'Full name must be at least 2 characters.';
    }
    if (!EMAIL_PATTERN.test(values.email.trim())) {
      errors.email = 'Enter a valid work email address.';
    }
    return errors;
  },
  workspace(values) {
    const errors = {};
    if (values.workspaceName.trim().length < 3) {
      errors.workspaceName = 'Workspace name must be at least 3 characters.';
    }
    if (!SLUG_PATTERN.test(values.workspaceSlug.trim())) {
      errors.workspaceSlug = 'Slug may only contain lowercase letters, numbers, and hyphens.';
    }
    return errors;
  },
  billing(values) {
    const errors = {};
    const digits = values.cardLastFourOrFull.replace(/\s+/g, '');
    if (!/^\d{13,19}$/.test(digits)) {
      errors.cardLastFourOrFull = 'Enter a valid 13 to 19 digit card number.';
    }
    if (!EXPIRY_PATTERN.test(values.cardExpiry.trim())) {
      errors.cardExpiry = 'Use MM/YY format.';
    }
    if (!/^\d{3,4}$/.test(values.cardCvc.trim())) {
      errors.cardCvc = 'CVC must be 3 or 4 digits.';
    }
    if (values.billingZip.trim().length < 3) {
      errors.billingZip = 'Enter a valid postal code.';
    }
    return errors;
  },
  review(values) {
    const errors = {};
    if (!values.acceptedTerms) {
      errors.acceptedTerms = 'You must accept the service terms to continue.';
    }
    return errors;
  },
};

function useOnboardingWizard(initialValues, onComplete) {
  const [stepIndex, setStepIndex] = useState(0);
  const [values, setValues] = useState({ ...DEFAULT_VALUES, ...initialValues });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const currentStep = STEPS[stepIndex];

  const updateField = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const validateCurrentStep = () => {
    const validator = STEP_VALIDATORS[currentStep.id];
    const nextErrors = validator ? validator(values) : {};
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const goNext = () => {
    if (!validateCurrentStep()) return;
    setStepIndex((idx) => Math.min(idx + 1, STEPS.length - 1));
  };

  const goBack = () => {
    setErrors({});
    setStepIndex((idx) => Math.max(idx - 1, 0));
  };

  const goToStep = (targetIndex) => {
    if (targetIndex < stepIndex) {
      setErrors({});
      setStepIndex(targetIndex);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateCurrentStep()) return;

    setSubmitting(true);
    setSubmitError('');
    try {
      await onComplete?.({
        ...values,
        cardLast4: values.cardLastFourOrFull.replace(/\s+/g, '').slice(-4),
      });
    } catch (err) {
      setSubmitError(err?.message || 'Unable to complete onboarding.');
    } finally {
      setSubmitting(false);
    }
  };

  return {
    stepIndex,
    currentStep,
    values,
    errors,
    submitting,
    submitError,
    updateField,
    goNext,
    goBack,
    goToStep,
    handleSubmit,
  };
}

function FormField({ label, error, children }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4, color: '#1f2937' }}>
        {label}
      </label>
      {children}
      {error && <div style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>{error}</div>}
    </div>
  );
}

function WizardStepper({ steps, activeIndex, onStepClick }) {
  return (
    <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
      {steps.map((step, idx) => {
        const isCurrent = idx === activeIndex;
        const isDone = idx < activeIndex;
        return (
          <button
            key={step.id}
            type="button"
            disabled={!isDone}
            onClick={() => onStepClick(idx)}
            style={{
              flex: 1,
              padding: '8px 10px',
              borderRadius: 8,
              border: isCurrent ? '2px solid #2563eb' : '1px solid #d1d5db',
              backgroundColor: isDone ? '#eff6ff' : isCurrent ? '#ffffff' : '#f9fafb',
              color: isCurrent || isDone ? '#1e40af' : '#6b7280',
              fontWeight: isCurrent ? 700 : 500,
              fontSize: 12,
              cursor: isDone ? 'pointer' : 'default',
            }}
          >
            {idx + 1}. {step.title}
          </button>
        );
      })}
    </div>
  );
}

function ProfileStep({ values, errors, onChange }) {
  return (
    <div>
      <FormField label="Full Name" error={errors.fullName}>
        <input
          type="text"
          value={values.fullName}
          onChange={(e) => onChange('fullName', e.target.value)}
          placeholder="Jordan Lee"
          style={{ width: '100%', padding: '8px 10px', border: '1px solid #d1d5db', borderRadius: 6 }}
        />
      </FormField>
      <FormField label="Work Email" error={errors.email}>
        <input
          type="email"
          value={values.email}
          onChange={(e) => onChange('email', e.target.value)}
          placeholder="jordan@company.com"
          style={{ width: '100%', padding: '8px 10px', border: '1px solid #d1d5db', borderRadius: 6 }}
        />
      </FormField>
      <FormField label="Account Role" error={errors.role}>
        <select
          value={values.role}
          onChange={(e) => onChange('role', e.target.value)}
          style={{ width: '100%', padding: '8px 10px', border: '1px solid #d1d5db', borderRadius: 6 }}
        >
          <option value="admin">Administrator</option>
          <option value="manager">Operations Manager</option>
          <option value="engineer">Developer</option>
        </select>
      </FormField>
    </div>
  );
}

function WorkspaceStep({ values, errors, onChange }) {
  const handleNameChange = (name) => {
    onChange('workspaceName', name);
    const derivedSlug = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    onChange('workspaceSlug', derivedSlug);
  };

  return (
    <div>
      <FormField label="Workspace Name" error={errors.workspaceName}>
        <input
          type="text"
          value={values.workspaceName}
          onChange={(e) => handleNameChange(e.target.value)}
          placeholder="Acme Robotics"
          style={{ width: '100%', padding: '8px 10px', border: '1px solid #d1d5db', borderRadius: 6 }}
        />
      </FormField>
      <FormField label="Workspace URL Slug" error={errors.workspaceSlug}>
        <input
          type="text"
          value={values.workspaceSlug}
          onChange={(e) => onChange('workspaceSlug', e.target.value.toLowerCase())}
          placeholder="acme-robotics"
          style={{ width: '100%', padding: '8px 10px', border: '1px solid #d1d5db', borderRadius: 6 }}
        />
      </FormField>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <FormField label="Data Region">
          <select value={values.region} onChange={(e) => onChange('region', e.target.value)} style={{ width: '100%', padding: '8px 10px', border: '1px solid #d1d5db', borderRadius: 6 }}>
            <option value="us-east">US East</option>
            <option value="eu-west">EU West</option>
            <option value="ap-south">Asia Pacific</option>
          </select>
        </FormField>
        <FormField label="Team Size">
          <select value={values.teamSize} onChange={(e) => onChange('teamSize', e.target.value)} style={{ width: '100%', padding: '8px 10px', border: '1px solid #d1d5db', borderRadius: 6 }}>
            <option value="1-10">1 - 10</option>
            <option value="11-50">11 - 50</option>
            <option value="51+">51+</option>
          </select>
        </FormField>
      </div>
    </div>
  );
}

function BillingStep({ values, errors, onChange }) {
  return (
    <div>
      <FormField label="Plan Tier">
        <select value={values.planTier} onChange={(e) => onChange('planTier', e.target.value)} style={{ width: '100%', padding: '8px 10px', border: '1px solid #d1d5db', borderRadius: 6 }}>
          <option value="starter">Starter ($15/mo)</option>
          <option value="growth">Growth ($39/mo)</option>
          <option value="enterprise">Enterprise ($99/mo)</option>
        </select>
      </FormField>
      <FormField label="Card Number" error={errors.cardLastFourOrFull}>
        <input
          type="text"
          value={values.cardLastFourOrFull}
          onChange={(e) => onChange('cardLastFourOrFull', e.target.value)}
          placeholder="4242 4242 4242 4242"
          style={{ width: '100%', padding: '8px 10px', border: '1px solid #d1d5db', borderRadius: 6 }}
        />
      </FormField>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
        <FormField label="Expiry" error={errors.cardExpiry}>
          <input type="text" value={values.cardExpiry} onChange={(e) => onChange('cardExpiry', e.target.value)} placeholder="MM/YY" style={{ width: '100%', padding: '8px 10px', border: '1px solid #d1d5db', borderRadius: 6 }} />
        </FormField>
        <FormField label="CVC" error={errors.cardCvc}>
          <input type="text" value={values.cardCvc} onChange={(e) => onChange('cardCvc', e.target.value)} placeholder="123" style={{ width: '100%', padding: '8px 10px', border: '1px solid #d1d5db', borderRadius: 6 }} />
        </FormField>
        <FormField label="Postal Code" error={errors.billingZip}>
          <input type="text" value={values.billingZip} onChange={(e) => onChange('billingZip', e.target.value)} placeholder="94107" style={{ width: '100%', padding: '8px 10px', border: '1px solid #d1d5db', borderRadius: 6 }} />
        </FormField>
      </div>
    </div>
  );
}

function ReviewStep({ values, errors, onChange }) {
  const maskedCard = values.cardLastFourOrFull.replace(/\s+/g, '').slice(-4);
  return (
    <div>
      <div style={{ backgroundColor: '#f9fafb', borderRadius: 8, padding: 14, fontSize: 13, lineHeight: 1.7, marginBottom: 14 }}>
        <div><strong>Owner:</strong> {values.fullName} ({values.email})</div>
        <div><strong>Workspace:</strong> {values.workspaceName} ({values.workspaceSlug}) • {values.region}</div>
        <div><strong>Plan & Payment:</strong> {values.planTier} • Card ending in {maskedCard || '----'}</div>
      </div>
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
        <input
          type="checkbox"
          checked={values.acceptedTerms}
          onChange={(e) => onChange('acceptedTerms', e.target.checked)}
        />
        <span>I agree to the platform terms of service and billing policy.</span>
      </label>
      {errors.acceptedTerms && <div style={{ color: '#dc2626', fontSize: 12, marginTop: 4 }}>{errors.acceptedTerms}</div>}
    </div>
  );
}

export default function OnboardingWizard({ initialValues = {}, onComplete }) {
  const wizard = useOnboardingWizard(initialValues, onComplete);
  const isLastStep = wizard.stepIndex === STEPS.length - 1;

  const stepViews = {
    profile: <ProfileStep values={wizard.values} errors={wizard.errors} onChange={wizard.updateField} />,
    workspace: <WorkspaceStep values={wizard.values} errors={wizard.errors} onChange={wizard.updateField} />,
    billing: <BillingStep values={wizard.values} errors={wizard.errors} onChange={wizard.updateField} />,
    review: <ReviewStep values={wizard.values} errors={wizard.errors} onChange={wizard.updateField} />,
  };

  return (
    <form onSubmit={wizard.handleSubmit} style={{ maxWidth: 560, margin: '0 auto', border: '1px solid #e5e7eb', borderRadius: 12, padding: 20, backgroundColor: '#ffffff' }}>
      <h2 style={{ marginTop: 0, marginBottom: 14, fontSize: 18 }}>Account Onboarding</h2>
      <WizardStepper steps={STEPS} activeIndex={wizard.stepIndex} onStepClick={wizard.goToStep} />

      {wizard.submitError && (
        <div style={{ padding: 10, backgroundColor: '#fee2e2', color: '#991b1b', borderRadius: 6, fontSize: 13, marginBottom: 12 }}>
          {wizard.submitError}
        </div>
      )}

      {stepViews[wizard.currentStep.id]}

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 20, paddingTop: 14, borderTop: '1px solid #f3f4f6' }}>
        <button type="button" onClick={wizard.goBack} disabled={wizard.stepIndex === 0} style={{ padding: '8px 16px' }}>
          Back
        </button>
        {isLastStep ? (
          <button type="submit" disabled={wizard.submitting} style={{ padding: '8px 18px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, fontWeight: 600 }}>
            {wizard.submitting ? 'Creating Account...' : 'Complete Setup'}
          </button>
        ) : (
          <button type="button" onClick={wizard.goNext} style={{ padding: '8px 18px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, fontWeight: 600 }}>
            Continue
          </button>
        )}
      </div>
    </form>
  );
}
