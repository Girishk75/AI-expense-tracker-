// Known Indian bank sender ID patterns (regulatory format: XX-BANKNAME)
const KNOWN_BANK_SENDER_PATTERNS: RegExp[] = [
  /^[A-Z]{2}-[A-Z]{4,8}BNK$/i,
  /^[A-Z]{2}-HDFCBK$/i,
  /^[A-Z]{2}-ICICIBK$/i,
  /^[A-Z]{2}-SBIMSG$/i,
  /^[A-Z]{2}-AXISBK$/i,
  /^[A-Z]{2}-KOTAKBK$/i,
  /^[A-Z]{2}-YESBNK$/i,
  /^[A-Z]{2}-INDBNK$/i,
  /^[A-Z]{2}-PNBSMS$/i,
  /^[A-Z]{2}-CANBNK$/i,
  /^[A-Z]{2}-UNIONB$/i,
  /^[A-Z]{2}-BOIBNK$/i,
  /^[A-Z]{2}-PAYTM$/i,
  /^[A-Z]{2}-PHONEPE$/i,
  /^[A-Z]{2}-GPAY$/i,
];

// Content-based heuristic: if SMS body has financial keywords, treat as bank regardless of sender
const FINANCIAL_CONTENT_PATTERNS: RegExp[] = [
  /(?:rs\.?|inr|₹)\s*[\d,]+/i,
  /\b(?:debited?|credited?)\s+(?:from|to|by|of)?\s*(?:your|a\/c|account)/i,
  /\baccount\s+(?:no\.?|number)?\s*[xX*]+\d{4}/i,
  /\bavailable\s+balance\b/i,
];

const USER_ALLOWLIST: Set<string> = new Set();

export function addSenderToAllowlist(sender: string): void {
  USER_ALLOWLIST.add(sender.toLowerCase());
}

export function removeSenderFromAllowlist(sender: string): void {
  USER_ALLOWLIST.delete(sender.toLowerCase());
}

export function getAllowlist(): string[] {
  return Array.from(USER_ALLOWLIST);
}

export function isBankSender(sender: string, body: string): boolean {
  const normalizedSender = sender.toLowerCase();
  if (USER_ALLOWLIST.has(normalizedSender)) return true;
  if (KNOWN_BANK_SENDER_PATTERNS.some((p) => p.test(sender))) return true;
  // Fall back to content heuristic
  if (FINANCIAL_CONTENT_PATTERNS.some((p) => p.test(body))) return true;
  return false;
}
