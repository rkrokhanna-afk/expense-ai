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
    const goals = await prisma.goal.findMany({
      where: { userId: user.id },
      orderBy: { targetDate: 'asc' },
    });
    return NextResponse.json(goals);
  } catch (error: any) {
    console.error('API Goals GET Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, targetAmount, currentAmount, targetDate, id } = body;

    if (id) {
      // Update existing goal amount
      const goal = await prisma.goal.update({
        where: { id },
        data: {
          currentAmount: parseFloat(currentAmount),
        },
      });
      return NextResponse.json(goal);
    }

    if (!name || !targetAmount || !targetDate) {
      return NextResponse.json({ error: 'Name, Target Amount, and Target Date are required' }, { status: 400 });
    }

    const user = await getDefaultUser();

    const goal = await prisma.goal.create({
      data: {
        userId: user.id,
        name,
        targetAmount: parseFloat(targetAmount),
        currentAmount: parseFloat(currentAmount) || 0.0,
        targetDate: new Date(targetDate),
      },
    });

    return NextResponse.json(goal);
  } catch (error: any) {
    console.error('API Goals POST Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
