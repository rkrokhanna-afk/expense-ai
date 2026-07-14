import { cleanMerchantName, getHeuristicCategory } from './ai';

export interface ParsedSms {
  isTransaction: boolean;
  amount: number;
  type: 'DEBIT' | 'CREDIT';
  merchant: string;
  bankName: string;
  accountSuffix: string;
  paymentMode: 'UPI' | 'CARD' | 'NETBANKING' | 'ATM' | 'UNKNOWN';
}

/**
 * Parses raw banking SMS texts (common to HDFC, ICICI, SBI, Paytm, AXIS)
 */
export function parseBankSms(smsText: string): ParsedSms {
  const text = smsText.trim();
  const result: ParsedSms = {
    isTransaction: false,
    amount: 0,
    type: 'DEBIT',
    merchant: 'Unknown Merchant',
    bankName: 'Unknown Bank',
    accountSuffix: '',
    paymentMode: 'UNKNOWN',
  };

  // 1. Identify if it's a banking/financial transaction SMS
  // Ignore OTPs, loans offers, credit card application spam
  const isSpamOrOtp = /\b(otp|verification code|verify|approve|code is|pre-approved|apply for|loan|congratulations)\b/i.test(text);
  if (isSpamOrOtp) {
    return result;
  }

  // Look for keywords indicating credit or debit
  const isDebit = /\b(debited|spent|paid|deducted|charged|withdrawn|remitted|sent to|transfer to)\b/i.test(text);
  const isCredit = /\b(credited|received|deposited|refunded|added to)\b/i.test(text);

  if (!isDebit && !isCredit) {
    return result; // Not a transactional SMS
  }

  result.isTransaction = true;
  result.type = isDebit ? 'DEBIT' : 'CREDIT';

  // 2. Extract Amount
  // Patterns like: Rs. 500, INR 500.00, Rs.500.00, Rs 500
  const amountRegex = /(?:Rs\.?|INR|Rs)\s*(\d+(?:\.\d{1,2})?)/i;
  const amountMatch = text.match(amountRegex);
  if (amountMatch) {
    result.amount = parseFloat(amountMatch[1]);
  } else {
    result.isTransaction = false; // Could not extract amount, reject
    return result;
  }

  // 3. Extract Bank Name
  if (/hdfc/i.test(text)) {
    result.bankName = 'HDFC Bank';
  } else if (/icici/i.test(text)) {
    result.bankName = 'ICICI Bank';
  } else if (/sbi|state bank/i.test(text)) {
    result.bankName = 'SBI';
  } else if (/axis/i.test(text)) {
    result.bankName = 'Axis Bank';
  } else if (/paytm/i.test(text)) {
    result.bankName = 'Paytm Wallet';
  } else {
    // Try to guess from text: "A/c XX123" or similar
    const bankRegex = /\b([a-zA-Z]{3,10})\s+Bank\b/i;
    const bankMatch = text.match(bankRegex);
    if (bankMatch) {
      result.bankName = bankMatch[1] + ' Bank';
    } else {
      result.bankName = 'Unified Account';
    }
  }

  // 4. Extract Suffix (A/c no. / Card no.)
  const acSuffixRegex = /(?:a\/c|acct|card|account|ending)\s*(?:no\.?)?\s*([xX\*]*\d{4})/i;
  const suffixMatch = text.match(acSuffixRegex);
  if (suffixMatch) {
    result.accountSuffix = suffixMatch[1].replace(/[xX\*]/g, '');
  }

  // 5. Extract Merchant and Payment Mode
  if (/\bupi\b/i.test(text)) {
    result.paymentMode = 'UPI';
  } else if (/\bcard\b/i.test(text) || /\bcredit card\b/i.test(text) || /\bdebit card\b/i.test(text)) {
    result.paymentMode = 'CARD';
  } else if (/\b(atm|withdrawal|withdrawn at)\b/i.test(text)) {
    result.paymentMode = 'ATM';
    result.merchant = 'ATM Cash Withdrawal';
  } else if (/\b(netbanking|neft|rtgs|imps)\b/i.test(text)) {
    result.paymentMode = 'NETBANKING';
  }

  // Try extracting merchant from patterns like: "to INFO", "at MERCH", "for PURCHASE at MERCH"
  if (result.paymentMode !== 'ATM') {
    // Look for merchant names after keywords like: "at", "to", "info", "towards"
    const merchantPatterns = [
      /sent\s+to\s+([^,\.]+)/i,
      /debited\s+for\s+([^,\.]+)/i,
      /paid\s+to\s+([^,\.]+)/i,
      /transfer\s+to\s+([^,\.]+)/i,
      /at\s+([^,\.]+)(?:\s+on|\s+at|$)/i,
      /towards\s+([^,\.]+)/i,
      /VPA\s+([^,\s]+)/i // e.g. "VPA swiggy@upi"
    ];

    for (const pattern of merchantPatterns) {
      const match = text.match(pattern);
      if (match && match[1]) {
        let candidate = match[1].trim();
        // Clean common noise terms
        candidate = candidate.replace(/\b(Ref|VPA|UPI|txn|id|dr|a\/c)\b.*/i, '').trim();
        if (candidate.length > 2 && !candidate.toLowerCase().includes('bank') && !candidate.toLowerCase().includes('rs.')) {
          result.merchant = cleanMerchantName(candidate);
          break;
        }
      }
    }
  }

  // Default merchant mapping if it is still unknown
  if (result.merchant === 'Unknown Merchant') {
    if (result.type === 'CREDIT' && /salary/i.test(text)) {
      result.merchant = 'Google Inc (Salary)';
    } else if (result.type === 'CREDIT') {
      result.merchant = 'Refund/Deposit';
    } else {
      result.merchant = 'UPI Transfer';
    }
  }

  return result;
}

/**
 * Sample Indian Bank SMS strings to test parser
 */
export const SAMPLE_SMS_LOGS = [
  "Alert: Rs.420.00 spent on ICICI Bank Card ending 9876 at swiggy on 12-Jul. Txn ID: 984852.",
  "Your HDFC Bank A/c ending 5432 has been debited with INR 380.00 to Starbucks UPI VPA starbucks@hdfc on 14-Jul.",
  "Dear Customer, cash withdrawal of Rs.5000.00 made at HDFC ATM ending 5432 on 10-Jul. Balance: Rs.145000.00",
  "Salary of INR 150000.00 credited to HDFC Bank A/c ending 5432 from GOOGLE INDIA PVT LTD on 01-Jul.",
  "Your A/c ending 1102 has been debited Rs.620.00 via Paytm Wallet towards Zomato order on 13-Jul.",
  "Txn Rs.799.00 on ICICI Bank Card ending 9876 debited. Info: Netflix Subscription on 11-Jul.",
  "OTP for HDFC Bank Credit Card transaction is 482930. Do not share this with anyone." // Spam/non-txn example
];
