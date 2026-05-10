import Anthropic from '@anthropic-ai/sdk';
import Constants from 'expo-constants';

let client: Anthropic | null = null;

function getClient(): Anthropic {
  if (!client) {
    const apiKey = Constants.expoConfig?.extra?.claudeApiKey as string | undefined;
    if (!apiKey || apiKey === 'your_claude_api_key_here') {
      throw new Error('CLAUDE_API_KEY not configured');
    }
    client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
  }
  return client;
}

// Session-level vendor → category cache to avoid duplicate API calls
const vendorCategoryCache = new Map<string, string>();

export async function categorizeVendor(
  vendorName: string,
  availableCategories: string[]
): Promise<string> {
  const cacheKey = vendorName.toLowerCase().trim();
  if (vendorCategoryCache.has(cacheKey)) {
    return vendorCategoryCache.get(cacheKey)!;
  }

  try {
    const ai = getClient();
    const response = await ai.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 30,
      messages: [
        {
          role: 'user',
          content: `Categorize this vendor into exactly one of these categories: ${availableCategories.join(', ')}.
Vendor: "${vendorName}"
Reply with only the category name, nothing else.`,
        },
      ],
    });

    const content = response.content[0];
    const category = content.type === 'text' ? content.text.trim() : '';
    const matched = availableCategories.find((c) => c.toLowerCase() === category.toLowerCase()) ?? 'Other';
    vendorCategoryCache.set(cacheKey, matched);
    return matched;
  } catch {
    return 'Other';
  }
}

export type ExtractedReceiptData = {
  amount?: number;
  vendor?: string;
  date?: string;
  currency?: string;
};

export async function extractReceiptData(imageBase64: string): Promise<ExtractedReceiptData> {
  try {
    const ai = getClient();
    const response = await ai.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 200,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: 'image/jpeg',
                data: imageBase64,
              },
            },
            {
              type: 'text',
              text: `Extract from this receipt image and return ONLY valid JSON with these fields:
{"amount": number, "vendor": "string", "date": "YYYY-MM-DD", "currency": "INR|USD|EUR|GBP"}
If a field cannot be determined, omit it. Return only the JSON object, no other text.`,
            },
          ],
        },
      ],
    });

    const content = response.content[0];
    if (content.type !== 'text') return {};
    const jsonMatch = content.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return {};
    return JSON.parse(jsonMatch[0]) as ExtractedReceiptData;
  } catch {
    return {};
  }
}

export function clearVendorCache(): void {
  vendorCategoryCache.clear();
}
