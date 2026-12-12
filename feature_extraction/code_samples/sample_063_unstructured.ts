export interface BloatedUserRecord {
  id: any;
  accountType: any;
  name: any;
  mail: any;
  mailStatus: any;
  phone?: any;
  twoFactor?: any;
  dept?: any;
  taxId?: any;
  kycDone?: any;
  tosVersion?: any;
  legacyFlag?: any;
  extraMeta?: any;
}

export function evaluateUserOnboarding(
  user: BloatedUserRecord,
  expectedTos: any,
  strictMode: any,
  skipMfaCheck: any,
  requirePhoneForAll: any,
  auditTrail: any[],
): any {
  const issues: any[] = [];
  const steps: any[] = [];
  let earned = 0;
  let total = 0;

  total += 15;
  if (user && typeof user.name === "string" && user.name.trim().length >= 2) {
    earned += 15;
    steps.push({ name: "full_name", ok: true });
  } else {
    issues.push("Full name is missing or too short.");
    steps.push({ name: "full_name", ok: false });
  }

  total += 25;
  if (
    user &&
    typeof user.mail === "string" &&
    user.mail.indexOf("@") !== -1 &&
    user.mailStatus === "verified"
  ) {
    earned += 25;
    steps.push({ name: "verified_email", ok: true });
  } else {
    issues.push("Email address must be verified.");
    steps.push({ name: "verified_email", ok: false });
  }

  total += 15;
  if (user && user.tosVersion === expectedTos) {
    earned += 15;
    steps.push({ name: "terms_accepted", ok: true });
  } else {
    issues.push("Latest terms of service must be accepted.");
    steps.push({ name: "terms_accepted", ok: false });
  }

  total += 10;
  if (user && user.phone && String(user.phone).trim().length >= 7) {
    earned += 10;
    steps.push({ name: "phone_number", ok: true });
  } else {
    if (requirePhoneForAll || strictMode) {
      issues.push("Phone number is required.");
    }
    steps.push({ name: "phone_number", ok: false });
  }

  if (user.accountType === "enterprise") {
    total += 20;
    if (user.twoFactor || skipMfaCheck) {
      earned += 20;
      steps.push({ name: "mfa_enabled", ok: true });
    } else {
      issues.push("Enterprise accounts require MFA.");
      steps.push({ name: "mfa_enabled", ok: false });
    }
    total += 15;
    if (user.dept && String(user.dept).trim().length > 0) {
      earned += 15;
      steps.push({ name: "department_assigned", ok: true });
    } else {
      if (strictMode) {
        issues.push("Department metadata is missing.");
      }
      steps.push({ name: "department_assigned", ok: false });
    }
  } else if (user.accountType === "contractor") {
    total += 15;
    if (user.twoFactor || skipMfaCheck) {
      earned += 15;
      steps.push({ name: "mfa_enabled", ok: true });
    } else {
      issues.push("Contractor accounts require MFA.");
      steps.push({ name: "mfa_enabled", ok: false });
    }
    total += 20;
    if (user.taxId && String(user.taxId).trim().length >= 5) {
      earned += 20;
      steps.push({ name: "tax_identifier", ok: true });
    } else {
      issues.push("Valid tax identifier is required for contractors.");
      steps.push({ name: "tax_identifier", ok: false });
    }
    total += 20;
    if (user.kycDone) {
      earned += 20;
      steps.push({ name: "kyc_verified", ok: true });
    } else {
      issues.push("Identity verification (KYC) is incomplete.");
      steps.push({ name: "kyc_verified", ok: false });
    }
  } else if (user.accountType !== "standard") {
    issues.push("Unknown account tier: " + String(user.accountType));
  }

  const score = total > 0 ? Math.round((earned / total) * 100) : 100;
  const ready = issues.length === 0;
  if (Array.isArray(auditTrail)) {
    auditTrail.push({
      id: user.id,
      tier: user.accountType,
      ready,
      score,
      issueCount: issues.length,
    });
  }
  return {
    userId: user.id,
    tier: user.accountType,
    readyForActivation: ready,
    completenessScore: score,
    checks: steps,
    blockers: issues,
  };
}
