import { ParsedSmsTransaction } from '@/types';

// Amount patterns: ₹500, Rs.500, INR 500, $500, USD 500, 500 INR
const AMOUNT_PREFIX = /(?:rs\.?|inr|₹|\$|usd|eur|gbp)\s*([\d,]+(?:\.\d{1,2})?)/i;
const AMOUNT_SUFFIX = /([\d,]+(?:\.\d{1,2})?)\s*(?:rs\.?|inr|₹|\$|usd|eur|gbp)/i;

const DEBIT_PATTERNS = [
  /\bdebited\b/i,
  /\bdebit(?:ed)?\s+(?:of|for|by)?\b/i,
  /\bspent\b/i,
  /\bpurchas(?:e|ed)\b/i,
  /\bwithdrawn\b/i,
  /\bpaid\b/i,
  /\bpayment\s+of\b/i,
  /\bcharged\b/i,
];

const CREDIT_PATTERNS = [
  /\bcredited\b/i,
  /\bcredit(?:ed)?\s+(?:of|for|by)?\b/i,
  /\breceived\b/i,
  /\bdeposit(?:ed)?\b/i,
  /\brefund(?:ed)?\b/i,
  /\bcash\s*back\b/i,
  /\breversal\b/i,
];

// Merchant extraction in priority order
const MERCHANT_PATTERNS = [
  /\bat\s+([A-Z0-9][A-Za-z0-9 &\-./]{1,40}?)(?:\s+on|\s+via|\s+for|\s+ref|\s+using|\.|\s*$)/i,
  /\btowards\s+([A-Z][A-Za-z0-9 &\-./]{1,40}?)(?:\s+ref|\s+on|\.|\s*$)/i,
  /\bto\s+([A-Z][A-Za-z0-9 &\-./]{1,40}?)(?:\s+on|\s+ref|\s+a\/c|\.|\s*$)/i,
  /\binfo[:\s]+([A-Z0-9][A-Za-z0-9 &\-./]{1,40}?)(?:\s|$)/i,
  /\bmerchant[:\s]+([A-Z0-9][A-Za-z0-9 &\-./]{1,40}?)(?:\s|$)/i,
];

const ACCOUNT_PATTERN = /(?:a\/c|acct?|account|card)[\s#]*(?:no\.?\s*)?(?:x+[-\s]?|ending\s+(?:with\s+)?)(\d{4})/i;
const ACCOUNT_LAST4 = /[xX*]{2,}\s*(\d{4})/;

const CURRENCY_MAP: Record<string, string> = {
  '₹': 'INR',
  rs: 'INR',
  inr: 'INR',
  $: 'USD',
  usd: 'USD',
  eur: 'EUR',
  '€': 'EUR',
  gbp: 'GBP',
  '£': 'GBP',
};

function parseAmount(body: string): { amount: number; currency: string } | null {
  let match = body.match(AMOUNT_PREFIX);
  if (match) {
    const currencyRaw = body.slice(0, match.index! + 1).match(/(?:rs\.?|inr|₹|\$|usd|eur|gbp)/i)?.[0] ?? 'inr';
    const currency = CURRENCY_MAP[currencyRaw.toLowerCase().replace('.', '')] ?? 'INR';
    return { amount: parseFloat(match[1].replace(/,/g, '')), currency };
  }
  match = body.match(AMOUNT_SUFFIX);
  if (match) {
    const currencyRaw = match[0].replace(match[1], '').trim();
    const currency = CURRENCY_MAP[currencyRaw.toLowerCase().replace('.', '')] ?? 'INR';
    return { amount: parseFloat(match[1].replace(/,/g, '')), currency };
  }
  return null;
}

function parseType(body: string): 'debit' | 'credit' | 'unknown' {
  if (DEBIT_PATTERNS.some((p) => p.test(body))) return 'debit';
  if (CREDIT_PATTERNS.some((p) => p.test(body))) return 'credit';
  return 'unknown';
}

function parseMerchant(body: string): string | null {
  for (const pattern of MERCHANT_PATTERNS) {
    const match = body.match(pattern);
    if (match && match[1]) {
      const merchant = match[1].trim().replace(/\s+/g, ' ');
      if (merchant.length > 1) return merchant;
    }
  }
  return null;
}

function parseAccountLast4(body: string): string | null {
  const m1 = body.match(ACCOUNT_PATTERN);
  if (m1) return m1[1];
  const m2 = body.match(ACCOUNT_LAST4);
  if (m2) return m2[1];
  return null;
}

function scoreConfidence(parsed: { amount: number | null; type: string; merchant: string | null }): 'high' | 'medium' | 'low' {
  if (parsed.amount && parsed.type !== 'unknown' && parsed.merchant) return 'high';
  if (parsed.amount && parsed.type !== 'unknown') return 'medium';
  return 'low';
}

export function parseSmsTransaction(
  smsId: string,
  body: string,
  timestamp: number
): ParsedSmsTransaction | null {
  const amountResult = parseAmount(body);
  if (!amountResult) return null;

  const type = parseType(body);
  const merchant = parseMerchant(body);
  const accountLast4 = parseAccountLast4(body);
  const confidence = scoreConfidence({ amount: amountResult.amount, type, merchant });

  return {
    type,
    amount: amountResult.amount,
    currency: amountResult.currency,
    merchant,
    accountLast4,
    rawSmsBody: body,
    smsTimestamp: timestamp,
    smsId,
    confidence,
  };
}
