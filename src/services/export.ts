import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import { formatTransactionDate } from '@/utils/date';
import { formatAmount } from '@/constants/currencies';

type ExportExpense = {
  amount: number;
  currencyCode: string;
  vendor: string;
  note: string;
  transactionDate: Date;
  categoryName: string;
  entryMethod: string;
};

function buildCsvContent(expenses: ExportExpense[]): string {
  const header = 'Date,Amount,Currency,Vendor,Category,Note,Source\n';
  const rows = expenses.map((e) =>
    [
      formatTransactionDate(e.transactionDate),
      e.amount.toFixed(2),
      e.currencyCode,
      `"${e.vendor.replace(/"/g, '""')}"`,
      `"${e.categoryName.replace(/"/g, '""')}"`,
      `"${e.note.replace(/"/g, '""')}"`,
      e.entryMethod,
    ].join(',')
  );
  return header + rows.join('\n');
}

function buildHtmlContent(expenses: ExportExpense[], monthLabel: string): string {
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  const currency = expenses[0]?.currencyCode ?? 'INR';
  const rows = expenses
    .map(
      (e) => `
    <tr>
      <td>${formatTransactionDate(e.transactionDate)}</td>
      <td>${e.categoryName}</td>
      <td>${e.vendor || e.note || '—'}</td>
      <td style="text-align:right;font-weight:600">${formatAmount(e.amount, e.currencyCode)}</td>
    </tr>`
    )
    .join('');

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
  body { font-family: -apple-system, sans-serif; padding: 24px; color: #0f172a; }
  h1 { font-size: 22px; margin-bottom: 4px; }
  p { color: #64748b; margin-top: 0; }
  table { width: 100%; border-collapse: collapse; margin-top: 20px; }
  th { background: #6366f1; color: white; padding: 10px 12px; text-align: left; font-size: 13px; }
  td { padding: 9px 12px; border-bottom: 1px solid #e2e8f0; font-size: 13px; }
  tr:nth-child(even) td { background: #f8fafc; }
  .total { margin-top: 16px; text-align: right; font-size: 16px; font-weight: 700; }
</style>
</head>
<body>
<h1>Expense Report — ${monthLabel}</h1>
<p>Generated on ${new Date().toLocaleDateString()}</p>
<table>
  <thead><tr><th>Date</th><th>Category</th><th>Description</th><th>Amount</th></tr></thead>
  <tbody>${rows}</tbody>
</table>
<div class="total">Total: ${formatAmount(total, currency)}</div>
</body>
</html>`;
}

export async function exportAsCsv(expenses: ExportExpense[], monthLabel: string): Promise<void> {
  const csv = buildCsvContent(expenses);
  const filename = `expenses_${monthLabel.replace(/\s/g, '_')}.csv`;
  const uri = FileSystem.cacheDirectory + filename;
  await FileSystem.writeAsStringAsync(uri, csv, { encoding: FileSystem.EncodingType.UTF8 });
  await Sharing.shareAsync(uri, { mimeType: 'text/csv', dialogTitle: 'Export CSV' });
}

export async function exportAsPdf(expenses: ExportExpense[], monthLabel: string): Promise<void> {
  const html = buildHtmlContent(expenses, monthLabel);
  const { uri } = await Print.printToFileAsync({ html });
  const filename = `expenses_${monthLabel.replace(/\s/g, '_')}.pdf`;
  const dest = FileSystem.cacheDirectory + filename;
  await FileSystem.moveAsync({ from: uri, to: dest });
  await Sharing.shareAsync(dest, { mimeType: 'application/pdf', dialogTitle: 'Export PDF' });
}
