const OTP_KEYWORD_PATTERNS: RegExp[] = [
  /\botp\b/i,
  /one[\s-]?time[\s-]?pass(?:word|code)?/i,
  /do\s+not\s+share/i,
  /never\s+share/i,
  /\bpasscode\b/i,
  /\bverification\s+code\b/i,
  /valid\s+for\s+\d+\s*(?:min|minute|sec|second)/i,
  /expires?\s+in\s+\d+\s*(?:min|minute|sec|second)/i,
  /\bauth(?:entication)?\s+code\b/i,
  /\b2fa\b/i,
  /\btemporary\s+(?:password|pin)\b/i,
  /use\s+this\s+(?:code|pin|otp)/i,
  /your\s+(?:code|otp|pin)\s+is\b/i,
];

// Structural OTP: short message with a single 4-8 digit number and no currency
function isStructuralOtp(body: string): boolean {
  const hasCurrency = /(?:rs\.?|inr|₹|\$|usd|eur|gbp)/i.test(body);
  if (hasCurrency) return false;
  const hasDebitCredit = /\b(?:debit(?:ed)?|credit(?:ed)?|paid|spent|transfer(?:red)?)\b/i.test(body);
  if (hasDebitCredit) return false;
  const otpCodes = body.match(/\b\d{4,8}\b/g) ?? [];
  const longNumbers = body.match(/\b\d{9,}\b/g) ?? [];
  return otpCodes.length === 1 && longNumbers.length === 0 && body.length < 250;
}

export function isOtpMessage(body: string): boolean {
  if (OTP_KEYWORD_PATTERNS.some((p) => p.test(body))) return true;
  if (isStructuralOtp(body)) return true;
  return false;
}
