export type OnboardingTier = "standard" | "enterprise" | "contractor";
export type VerificationState = "unverified" | "pending" | "verified";

export interface UserProfile {
  readonly userId: string;
  readonly tier: OnboardingTier;
  readonly fullName: string;
  readonly email: string;
  readonly emailState: VerificationState;
  readonly phoneNumber?: string;
  readonly mfaEnabled: boolean;
  readonly department?: string;
  readonly taxIdentifier?: string;
  readonly kycVerified: boolean;
  readonly acceptedTermsVersion?: string;
}

export interface RequirementCheck {
  readonly key: string;
  readonly passed: boolean;
  readonly weight: number;
  readonly blocking: boolean;
  readonly detail: string;
}

export interface ReadinessReport {
  readonly userId: string;
  readonly tier: OnboardingTier;
  readonly readyForActivation: boolean;
  readonly completenessScore: number;
  readonly checks: readonly RequirementCheck[];
  readonly blockers: readonly string[];
}

interface ProfileRule {
  readonly key: string;
  readonly weight: number;
  readonly blocking: boolean;
  readonly evaluate: (profile: UserProfile, requiredTermsVersion: string) => boolean;
  readonly failureMessage: string;
}

const BASE_RULES: readonly ProfileRule[] = [
  {
    key: "full_name",
    weight: 15,
    blocking: true,
    evaluate: (p) => p.fullName.trim().length >= 2,
    failureMessage: "Full name is missing or too short.",
  },
  {
    key: "verified_email",
    weight: 25,
    blocking: true,
    evaluate: (p) => p.email.includes("@") && p.emailState === "verified",
    failureMessage: "Email address must be verified.",
  },
  {
    key: "terms_accepted",
    weight: 15,
    blocking: true,
    evaluate: (p, version) => p.acceptedTermsVersion === version,
    failureMessage: "Latest terms of service must be accepted.",
  },
  {
    key: "phone_number",
    weight: 10,
    blocking: false,
    evaluate: (p) => Boolean(p.phoneNumber && p.phoneNumber.trim().length >= 7),
    failureMessage: "Recovery phone number is recommended.",
  },
];

const TIER_SPECIFIC_RULES: Record<OnboardingTier, readonly ProfileRule[]> = {
  standard: [],
  enterprise: [
    {
      key: "mfa_enabled",
      weight: 20,
      blocking: true,
      evaluate: (p) => p.mfaEnabled,
      failureMessage: "Enterprise accounts require MFA.",
    },
    {
      key: "department_assigned",
      weight: 15,
      blocking: false,
      evaluate: (p) => Boolean(p.department && p.department.trim().length > 0),
      failureMessage: "Department metadata is missing.",
    },
  ],
  contractor: [
    {
      key: "mfa_enabled",
      weight: 15,
      blocking: true,
      evaluate: (p) => p.mfaEnabled,
      failureMessage: "Contractor accounts require MFA.",
    },
    {
      key: "tax_identifier",
      weight: 20,
      blocking: true,
      evaluate: (p) => Boolean(p.taxIdentifier && p.taxIdentifier.trim().length >= 5),
      failureMessage: "Valid tax identifier is required for contractors.",
    },
    {
      key: "kyc_verified",
      weight: 20,
      blocking: true,
      evaluate: (p) => p.kycVerified,
      failureMessage: "Identity verification (KYC) is incomplete.",
    },
  ],
};

function runRule(
  rule: ProfileRule,
  profile: UserProfile,
  requiredTermsVersion: string,
): RequirementCheck {
  const passed = rule.evaluate(profile, requiredTermsVersion);
  return {
    key: rule.key,
    passed,
    weight: rule.weight,
    blocking: rule.blocking,
    detail: passed ? "Satisfied" : rule.failureMessage,
  };
}

function calculateCompleteness(checks: readonly RequirementCheck[]): number {
  const totalWeight = checks.reduce((sum, item) => sum + item.weight, 0);
  if (totalWeight === 0) {
    return 100;
  }
  const earnedWeight = checks.reduce(
    (sum, item) => sum + (item.passed ? item.weight : 0),
    0,
  );
  return Math.round((earnedWeight / totalWeight) * 100);
}

export function evaluateOnboardingReadiness(
  profile: UserProfile,
  requiredTermsVersion: string,
): ReadinessReport {
  const rules = [...BASE_RULES, ...TIER_SPECIFIC_RULES[profile.tier]];
  const checks = rules.map((rule) => runRule(rule, profile, requiredTermsVersion));
  const blockers = checks
    .filter((check) => check.blocking && !check.passed)
    .map((check) => check.detail);

  return {
    userId: profile.userId,
    tier: profile.tier,
    readyForActivation: blockers.length === 0,
    completenessScore: calculateCompleteness(checks),
    checks,
    blockers,
  };
}
