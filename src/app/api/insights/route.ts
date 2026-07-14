import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { generateAIInsights } from '@/lib/ai';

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

export async function GET() {
  try {
    const user = await getDefaultUser();

    // Pull transactions and budgets
    const [transactions, budgets] = await Promise.all([
      prisma.transaction.findMany({
        where: { userId: user.id },
        orderBy: { date: 'desc' },
      }),
      prisma.budget.findMany({
        where: { userId: user.id },
      }),
    ]);

    const insights = await generateAIInsights(transactions, budgets);

    return NextResponse.json({ insights });
  } catch (error: any) {
    console.error('API Insights GET Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
