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
    const subscriptions = await prisma.subscription.findMany({
      where: { userId: user.id },
      orderBy: { amount: 'desc' },
    });
    return NextResponse.json(subscriptions);
  } catch (error: any) {
    console.error('API Subscriptions GET Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, amount, billingCycle, nextBillingDate, id, isActive } = body;

    if (id) {
      // Toggle active status or update subscription details
      const sub = await prisma.subscription.update({
        where: { id },
        data: {
          isActive: isActive !== undefined ? isActive : true,
          amount: amount !== undefined ? parseFloat(amount) : undefined,
        },
      });
      return NextResponse.json(sub);
    }

    if (!name || amount === undefined || !nextBillingDate) {
      return NextResponse.json({ error: 'Name, Amount, and Next Billing Date are required' }, { status: 400 });
    }

    const user = await getDefaultUser();

    const sub = await prisma.subscription.create({
      data: {
        userId: user.id,
        name,
        amount: parseFloat(amount),
        billingCycle: billingCycle || 'MONTHLY',
        nextBillingDate: new Date(nextBillingDate),
        isActive: true,
      },
    });

    return NextResponse.json(sub);
  } catch (error: any) {
    console.error('API Subscriptions POST Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
