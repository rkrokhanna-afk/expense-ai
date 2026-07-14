import { NextResponse } from 'next/server';
import prisma from '@/lib/db';

// Helper to get or create the default user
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

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q') || '';
    const category = searchParams.get('category') || '';
    const type = searchParams.get('type') || ''; // DEBIT or CREDIT
    const bankId = searchParams.get('accountId') || '';

    const user = await getDefaultUser();

    // Construct search conditions
    const where: any = {
      userId: user.id,
    };

    if (query) {
      where.OR = [
        { merchant: { contains: query } },
        { category: { contains: query } },
        { tags: { contains: query } },
        { notes: { contains: query } },
      ];
    }

    if (category && category !== 'All') {
      where.category = category;
    }

    if (type && type !== 'All') {
      where.type = type;
    }

    if (bankId && bankId !== 'All') {
      where.accountId = bankId;
    }

    const transactions = await prisma.transaction.findMany({
      where,
      orderBy: { date: 'desc' },
      include: { account: true },
    });

    return NextResponse.json(transactions);
  } catch (error: any) {
    console.error('API Transactions GET Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { merchant, amount, type, category, date, paymentMode, accountId, tags, notes } = body;

    if (!merchant || !amount || !type || !category || !accountId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const user = await getDefaultUser();

    // Verify account exists
    const account = await prisma.account.findUnique({
      where: { id: accountId },
    });

    if (!account) {
      return NextResponse.json({ error: 'Account not found' }, { status: 404 });
    }

    // Create the transaction
    const transaction = await prisma.transaction.create({
      data: {
        userId: user.id,
        accountId,
        date: date ? new Date(date) : new Date(),
        merchant,
        amount: parseFloat(amount),
        type,
        category,
        paymentMode,
        tags: tags || null,
        notes: notes || null,
      },
    });

    // Update account balance
    const adjustment = type === 'CREDIT' ? parseFloat(amount) : -parseFloat(amount);
    await prisma.account.update({
      where: { id: accountId },
      data: { balance: { increment: adjustment } },
    });

    return NextResponse.json(transaction);
  } catch (error: any) {
    console.error('API Transactions POST Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { id, category, tags, notes } = body;

    if (!id) {
      return NextResponse.json({ error: 'Transaction ID is required' }, { status: 400 });
    }

    const transaction = await prisma.transaction.update({
      where: { id },
      data: {
        category,
        tags,
        notes,
      },
    });

    return NextResponse.json(transaction);
  } catch (error: any) {
    console.error('API Transactions PATCH Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Transaction ID is required' }, { status: 400 });
    }

    // Find transaction to adjust account balance before deleting
    const tx = await prisma.transaction.findUnique({
      where: { id },
    });

    if (!tx) {
      return NextResponse.json({ error: 'Transaction not found' }, { status: 404 });
    }

    // Adjust balance back
    const adjustment = tx.type === 'CREDIT' ? -tx.amount : tx.amount;
    await prisma.account.update({
      where: { id: tx.accountId },
      data: { balance: { increment: adjustment } },
    });

    await prisma.transaction.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('API Transactions DELETE Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
