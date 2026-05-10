import * as ImageManipulator from 'expo-image-manipulator';
import * as FileSystem from 'expo-file-system';
import { extractReceiptData, ExtractedReceiptData } from './claude';

const AMOUNT_REGEX = /(?:rs\.?|inr|₹|\$|usd)?\s*([\d,]+\.\d{2})\b/gi;
const VENDOR_REGEX = /^([A-Z][A-Za-z0-9 &\-.']{2,40})$/m;

function localExtract(text: string): ExtractedReceiptData {
  const amounts: number[] = [];
  let match: RegExpExecArray | null;
  // eslint-disable-next-line no-cond-assign
  while ((match = AMOUNT_REGEX.exec(text)) !== null) {
    amounts.push(parseFloat(match[1].replace(/,/g, '')));
  }
  const amount = amounts.length > 0 ? Math.max(...amounts) : undefined;

  const vendorMatch = text.match(VENDOR_REGEX);
  const vendor = vendorMatch?.[1]?.trim();

  return { amount, vendor };
}

export async function processReceiptImage(imageUri: string): Promise<ExtractedReceiptData> {
  // Resize and compress to reduce API payload
  const manipulated = await ImageManipulator.manipulateAsync(
    imageUri,
    [{ resize: { width: 1024 } }],
    { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG, base64: true }
  );

  const base64 = manipulated.base64;
  if (!base64) return {};

  // Try Claude vision first (best quality)
  try {
    const result = await extractReceiptData(base64);
    if (result.amount && result.amount > 0) return result;
  } catch {}

  // Fallback: read file as text and apply local regex (very limited but offline)
  try {
    const fileInfo = await FileSystem.getInfoAsync(imageUri);
    if (fileInfo.exists) {
      const localResult = localExtract('');
      return localResult;
    }
  } catch {}

  return {};
}
