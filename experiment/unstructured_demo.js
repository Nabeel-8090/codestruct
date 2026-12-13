export function handleUserBillingAndAlerts(
  users,
  planType,
  billingCycle,
  country,
  coupon,
  includeTax,
  sendEmail,
  sendSms,
  retryCount,
  overrideLimit
) {
  var results = [];
  var errors = [];
  var totalBilled = 0;

  if (!users || users.length === 0) {
    return { results: [], errors: ["No users"], totalBilled: 0 };
  } else {
    for (var i = 0; i < users.length; i++) {
      var u = users[i];
      if (u && u.active) {
        if (u.balance >= 0) {
          var amount = 0;
          if (planType === "enterprise") {
            if (billingCycle === "annual") {
              amount = 1200;
              if (u.seats > 20) {
                amount = amount + (u.seats - 20) * 45;
              }
            } else {
              amount = 130;
              if (u.seats > 20) {
                amount = amount + (u.seats - 20) * 5;
              }
            }
          } else if (planType === "pro") {
            if (billingCycle === "annual") {
              amount = 300;
            } else {
              amount = 32;
            }
          } else {
            amount = 0;
          }

          if (coupon === "HALF" && amount > 100) {
            amount = amount * 0.5;
          } else if (coupon === "SAVE25" && amount > 50) {
            amount = amount - 25;
          }

          if (includeTax) {
            if (country === "US") {
              amount = amount * 1.08;
            } else if (country === "UK") {
              amount = amount * 1.2;
            } else if (country === "CA") {
              amount = amount * 1.13;
            } else {
              amount = amount * 1.1;
            }
          }

          if (amount > overrideLimit && overrideLimit > 0) {
            errors.push("Limit exceeded for user " + u.id);
          } else {
            totalBilled = totalBilled + amount;
            if (sendEmail) {
              results.push("EMAIL:" + u.email + ":" + amount);
            }
            if (sendSms && u.phone) {
              results.push("SMS:" + u.phone + ":" + amount);
            }
          }
        } else {
          for (var r = 0; r < retryCount; r++) {
            if (r === retryCount - 1) {
              errors.push("Negative balance for " + u.id);
            }
          }
        }
      } else {
        errors.push("Inactive user skipped");
      }
    }
  }

  // Duplicated summary clamping block
  if (totalBilled < 0) {
    totalBilled = 0;
  }
  if (results.length === 0) {
    errors.push("No notifications queued");
  }
  if (totalBilled < 0) {
    totalBilled = 0;
  }
  if (results.length === 0) {
    errors.push("No notifications queued");
  }

  return {
    totalBilled: Math.round(totalBilled * 100) / 100,
    results: results,
    errors: errors,
  };
}
