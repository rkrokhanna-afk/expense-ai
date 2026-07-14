import { cleanMerchantName, getHeuristicCategory } from './ai';

export interface ParsedStatementRow {
  date: Date;
  merchant: string;
  amount: number;
  type: 'DEBIT' | 'CREDIT';
  category: string;
  paymentMode: string;
  balance?: number;
}

/**
 * Parses raw CSV statement files
 */
export function parseCsvStatement(csvText: string): ParsedStatementRow[] {
  const lines = csvText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  if (lines.length < 2) return [];

  // 1. Detect headers and map column indexes
  const headers = lines[0].toLowerCase().split(/[;,,\t]/).map(h => h.trim().replace(/["']/g, ''));
  
  let dateIdx = -1;
  let descIdx = -1;
  let amountIdx = -1;
  let debitIdx = -1;
  let creditIdx = -1;
  let balanceIdx = -1;
  let modeIdx = -1;

  headers.forEach((h, idx) => {
    if (h.includes('date') || h.includes('txn date') || h.includes('transaction date')) dateIdx = idx;
    else if (h.includes('desc') || h.includes('particulars') || h.includes('narration') || h.includes('merchant') || h.includes('payee')) descIdx = idx;
    else if (h.includes('amount') || h.includes('value')) amountIdx = idx;
    else if (h.includes('debit') || h.includes('withdrawal') || h.includes('dr')) debitIdx = idx;
    else if (h.includes('credit') || h.includes('deposit') || h.includes('cr')) creditIdx = idx;
    else if (h.includes('balance') || h.includes('bal')) balanceIdx = idx;
    else if (h.includes('type') || h.includes('mode')) modeIdx = idx;
  });

  // Default fallbacks if header detection fails
  if (dateIdx === -1) dateIdx = 0;
  if (descIdx === -1) descIdx = 1;
  if (amountIdx === -1 && debitIdx === -1) amountIdx = 2; // assume col 2 is amount

  const results: ParsedStatementRow[] = [];

  // 2. Parse data rows
  for (let i = 1; i < lines.length; i++) {
    const row = lines[i].split(/[;,,\t]/).map(c => c.trim().replace(/["']/g, ''));
    if (row.length <= Math.max(dateIdx, descIdx)) continue;

    // Extract Date
    const rawDate = row[dateIdx];
    let date = new Date(rawDate);
    if (isNaN(date.getTime())) {
      // Try dd-mm-yyyy parsing
      const dmy = rawDate.match(/(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
      if (dmy) {
        date = new Date(parseInt(dmy[3]), parseInt(dmy[2]) - 1, parseInt(dmy[1]));
      } else {
        date = new Date(); // fallback to today
      }
    }

    // Extract Description/Merchant
    const rawDesc = row[descIdx] || 'Unknown Transaction';
    const merchant = cleanMerchantName(rawDesc);

    // Extract Amount and Type
    let amount = 0;
    let type: 'DEBIT' | 'CREDIT' = 'DEBIT';

    if (debitIdx !== -1 || creditIdx !== -1) {
      const debitVal = debitIdx !== -1 ? parseFloat(row[debitIdx].replace(/[^\d.-]/g, '')) : NaN;
      const creditVal = creditIdx !== -1 ? parseFloat(row[creditIdx].replace(/[^\d.-]/g, '')) : NaN;
      
      if (!isNaN(creditVal) && creditVal > 0) {
        amount = creditVal;
        type = 'CREDIT';
      } else if (!isNaN(debitVal) && debitVal > 0) {
        amount = debitVal;
        type = 'DEBIT';
      } else {
        // Fallback checks
        continue;
      }
    } else if (amountIdx !== -1) {
      const amtVal = parseFloat(row[amountIdx].replace(/[^\d.-]/g, ''));
      if (isNaN(amtVal)) continue;

      if (amtVal < 0) {
        amount = Math.abs(amtVal);
        type = 'DEBIT';
      } else {
        amount = amtVal;
        // Guess credit/debit based on description or separate type column if present
        if (modeIdx !== -1 && row[modeIdx]) {
          const typeStr = row[modeIdx].toLowerCase();
          type = (typeStr.includes('cr') || typeStr.includes('credit') || typeStr.includes('dep')) ? 'CREDIT' : 'DEBIT';
        } else {
          // Heuristics: search salary/refund keywords
          type = (/salary|refund|interest|credit|cashback/i.test(rawDesc)) ? 'CREDIT' : 'DEBIT';
        }
      }
    }

    // Extract Balance if present
    let balance: number | undefined;
    if (balanceIdx !== -1 && row[balanceIdx]) {
      const balVal = parseFloat(row[balanceIdx].replace(/[^\d.-]/g, ''));
      if (!isNaN(balVal)) balance = balVal;
    }

    // Extract Mode
    let paymentMode = 'CARD';
    if (/upi|vpa/i.test(rawDesc) || /upi/i.test(row[modeIdx] || '')) {
      paymentMode = 'UPI';
    } else if (/neft|rtgs|imps/i.test(rawDesc)) {
      paymentMode = 'NETBANKING';
    } else if (/atm|cash/i.test(rawDesc)) {
      paymentMode = 'ATM';
    }

    const category = getHeuristicCategory(merchant, amount);

    results.push({
      date,
      merchant,
      amount,
      type,
      category,
      paymentMode,
      balance,
    });
  }

  return results;
}

/**
 * Parses raw text extracted from PDF bank statements using heuristics
 */
export function parsePdfTextStatement(pdfText: string): ParsedStatementRow[] {
  const rows: ParsedStatementRow[] = [];
  const lines = pdfText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  
  // Look for regex matches like: "14-Jul-2026 SWIGGY DELIVERY Rs 620.00 DR"
  // or "10-07-2026 SALARY CREDIT 150000.00 CR 245000.00"
  const rowPattern = /(\d{1,2}[-/]\d{1,2}[-/]\d{2,4})\s+(.+?)\s+(?:Rs\.?|INR|Rs)?\s*(\d+(?:\.\d{1,2})?)\s*(DR|CR|Debit|Credit)\b/i;

  lines.forEach(line => {
    const match = line.match(rowPattern);
    if (match) {
      const rawDate = match[1];
      const desc = match[2].trim();
      const rawAmt = match[3];
      const drCr = match[4].toUpperCase();

      // Date parsing
      let date = new Date(rawDate);
      if (isNaN(date.getTime())) {
        const dmy = rawDate.match(/(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})/);
        if (dmy) {
          const year = dmy[3].length === 2 ? 2000 + parseInt(dmy[3]) : parseInt(dmy[3]);
          date = new Date(year, parseInt(dmy[2]) - 1, parseInt(dmy[1]));
        } else {
          date = new Date();
        }
      }

      const merchant = cleanMerchantName(desc);
      const amount = parseFloat(rawAmt);
      const type = (drCr.includes('CR') || drCr.includes('CREDIT')) ? 'CREDIT' : 'DEBIT';
      const category = getHeuristicCategory(merchant, amount);
      
      let paymentMode = 'CARD';
      if (/upi|vpa/i.test(desc)) paymentMode = 'UPI';
      else if (/neft|rtgs|imps/i.test(desc)) paymentMode = 'NETBANKING';
      else if (/atm|cash/i.test(desc)) paymentMode = 'ATM';

      rows.push({
        date,
        merchant,
        amount,
        type,
        category,
        paymentMode,
      });
    }
  });

  return rows;
}
