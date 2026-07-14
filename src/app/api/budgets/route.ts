import { NextResponse } from 'next/server';
import prisma from '@/lib/db';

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
    const budgets = await prisma.budget.findMany({
      where: { userId: user.id },
    });
    return NextResponse.json(budgets);
  } catch (error: any) {
    console.error('API Budgets GET Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { category, limitAmount, period } = body;

    if (!category || limitAmount === undefined) {
      return NextResponse.json({ error: 'Category and Limit Amount are required' }, { status: 400 });
    }

    const user = await getDefaultUser();

    // Check if budget exists for this category and update it, else create new
    const existingBudget = await prisma.budget.findFirst({
      where: { userId: user.id, category },
    });

    let budget;
    if (existingBudget) {
      budget = await prisma.budget.update({
        where: { id: existingBudget.id },
        data: {
          limitAmount: parseFloat(limitAmount),
          period: period || 'MONTHLY',
        },
      });
    } else {
      budget = await prisma.budget.create({
        data: {
          userId: user.id,
          category,
          limitAmount: parseFloat(limitAmount),
          period: period || 'MONTHLY',
        },
      });
    }

    return NextResponse.json(budget);
  } catch (error: any) {
    console.error('API Budgets POST Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
