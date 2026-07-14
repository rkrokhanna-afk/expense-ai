import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { parseBankSms } from '@/lib/smsParser';
import { parseCsvStatement, parsePdfTextStatement } from '@/lib/statementParser';

async function getDefaultUser() {
  let user = await prisma.user.findFirst();
  if (!user) {
    user = await prisma.user.create({
      data: {
        name: 'Rohit Sharma',
        email: 'rohit@example.com',
        phoneNumber: '+919876543210',
      },
    });
  }
  return user;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { importType, content, accountId } = body; 
    // importType can be 'SMS' or 'STATEMENT_CSV' or 'STATEMENT_PDF'

    if (!importType || !content) {
      return NextResponse.json({ error: 'Missing importType or content' }, { status: 400 });
    }

    const user = await getDefaultUser();

    if (importType === 'SMS') {
      // 1. Ingest a single raw SMS message
      const smsResult = parseBankSms(content);
      if (!smsResult.isTransaction) {
        return NextResponse.json({ error: 'SMS does not contain transactional data or is OTP/spam.' }, { status: 400 });
      }

      // Find or create matching account
      let account;
      if (accountId) {
        account = await prisma.account.findUnique({ where: { id: accountId } });
      } else {
        // Try finding by bankName
        account = await prisma.account.findFirst({
          where: {
            userId: user.id,
            name: { contains: smsResult.bankName },
          },
        });
      }

      // Fallback: Create account if not found
      if (!account) {
        account = await prisma.account.create({
          data: {
            userId: user.id,
            name: smsResult.bankName,
            type: smsResult.paymentMode === 'CARD' ? 'CREDIT_CARD' : 'BANK',
            balance: 10000.0, // default opening balance
            accountNumber: smsResult.accountSuffix ? `...${smsResult.accountSuffix}` : null,
          },
        });
      }

      // Check for duplicate transaction within +/- 1 hour
      const timeWindowStart = new Date();
      timeWindowStart.setHours(timeWindowStart.getHours() - 1);

      const isDuplicate = await prisma.transaction.findFirst({
        where: {
          userId: user.id,
          accountId: account.id,
          amount: smsResult.amount,
          type: smsResult.type,
          merchant: smsResult.merchant,
          date: { gte: timeWindowStart },
        },
      });

      if (isDuplicate) {
        return NextResponse.json({ error: 'Duplicate transaction detected.', transaction: isDuplicate }, { status: 409 });
      }

      // Save transaction
      const transaction = await prisma.transaction.create({
        data: {
          userId: user.id,
          accountId: account.id,
          merchant: smsResult.merchant,
          amount: smsResult.amount,
          type: smsResult.type,
          category: getHeuristicCategoryForImport(smsResult.merchant, smsResult.amount),
          paymentMode: smsResult.paymentMode,
          rawSms: content,
          date: new Date(),
        },
      });

      // Update balance
      const adjustment = smsResult.type === 'CREDIT' ? smsResult.amount : -smsResult.amount;
      await prisma.account.update({
        where: { id: account.id },
        data: { balance: { increment: adjustment } },
      });

      return NextResponse.json({ success: true, transaction });
    }

    if (importType === 'STATEMENT_CSV' || importType === 'STATEMENT_PDF') {
      // 2. Ingest bank statement
      if (!accountId) {
        return NextResponse.json({ error: 'Account Selection is required for bank statement imports' }, { status: 400 });
      }

      const account = await prisma.account.findUnique({ where: { id: accountId } });
      if (!account) {
        return NextResponse.json({ error: 'Account not found' }, { status: 404 });
      }

      let rows = [];
      if (importType === 'STATEMENT_CSV') {
        rows = parseCsvStatement(content);
      } else {
        rows = parsePdfTextStatement(content);
      }

      if (rows.length === 0) {
        return NextResponse.json({ error: 'No transaction rows parsed. Check statement formatting.' }, { status: 400 });
      }

      const addedTransactions = [];
      let totalBalanceAdjustment = 0;

      for (const row of rows) {
        // Simple deduplication: Check for exact match (same date, merchant, amount, type)
        const dayStart = new Date(row.date);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(row.date);
        dayEnd.setHours(23, 59, 59, 999);

        const dup = await prisma.transaction.findFirst({
          where: {
            userId: user.id,
            accountId: account.id,
            amount: row.amount,
            type: row.type,
            merchant: row.merchant,
            date: { gte: dayStart, lte: dayEnd },
          },
        });

        if (dup) continue; // skip duplicates

        const tx = await prisma.transaction.create({
          data: {
            userId: user.id,
            accountId: account.id,
            date: row.date,
            merchant: row.merchant,
            amount: row.amount,
            type: row.type,
            category: row.category,
            paymentMode: row.paymentMode,
          },
        });

        addedTransactions.push(tx);
        totalBalanceAdjustment += row.type === 'CREDIT' ? row.amount : -row.amount;
      }

      // Update account balance
      if (totalBalanceAdjustment !== 0) {
        await prisma.account.update({
          where: { id: account.id },
          data: { balance: { increment: totalBalanceAdjustment } },
        });
      }

      return NextResponse.json({
        success: true,
        parsedCount: rows.length,
        importedCount: addedTransactions.length,
        transactions: addedTransactions,
      });
    }

    return NextResponse.json({ error: 'Invalid import type' }, { status: 400 });
  } catch (error: any) {
    console.error('API Import POST Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

function getHeuristicCategoryForImport(merchant: string, amount: number): string {
  // Leverage our core helper in ai.ts
  const { getHeuristicCategory } = require('@/lib/ai');
  return getHeuristicCategory(merchant, amount);
}
