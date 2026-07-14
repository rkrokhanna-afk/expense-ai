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
    const accounts = await prisma.account.findMany({
      where: { userId: user.id },
      orderBy: { name: 'asc' },
    });
    return NextResponse.json(accounts);
  } catch (error: any) {
    console.error('API Accounts GET Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, type, balance, accountNumber } = body;

    if (!name || !type) {
      return NextResponse.json({ error: 'Name and Type are required' }, { status: 400 });
    }

    const user = await getDefaultUser();

    const account = await prisma.account.create({
      data: {
        userId: user.id,
        name,
        type,
        balance: parseFloat(balance) || 0.0,
        accountNumber: accountNumber || null,
      },
    });

    return NextResponse.json(account);
  } catch (error: any) {
    console.error('API Accounts POST Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
