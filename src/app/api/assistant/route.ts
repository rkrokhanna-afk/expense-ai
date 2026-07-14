import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { askFinancialAssistant } from '@/lib/ai';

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
    const { question } = body;

    if (!question) {
      return NextResponse.json({ error: 'Question is required' }, { status: 400 });
    }

    const user = await getDefaultUser();

    // Pull context data
    const [transactions, budgets, goals] = await Promise.all([
      prisma.transaction.findMany({
        where: { userId: user.id },
        orderBy: { date: 'desc' },
        take: 100, // recent 100 transactions is sufficient for prompt context
      }),
      prisma.budget.findMany({
        where: { userId: user.id },
      }),
      prisma.goal.findMany({
        where: { userId: user.id },
      }),
    ]);

    const answer = await askFinancialAssistant(question, transactions, budgets, goals);

    return NextResponse.json({ answer });
  } catch (error: any) {
    console.error('API Assistant POST Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
