import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Clearing database...');
  await prisma.transaction.deleteMany();
  await prisma.subscription.deleteMany();
  await prisma.budget.deleteMany();
  await prisma.goal.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();

  console.log('Seeding default user...');
  const user = await prisma.user.create({
    data: {
      name: 'Rohit Sharma',
      email: 'rohit@example.com',
      phoneNumber: '+919876543210',
    },
  });

  console.log('Seeding bank accounts...');
  const hdfc = await prisma.account.create({
    data: {
      userId: user.id,
      name: 'HDFC Bank (Salary)',
      type: 'BANK',
      balance: 145250.0,
      accountNumber: '...5432',
    },
  });

  const icici = await prisma.account.create({
    data: {
      userId: user.id,
      name: 'ICICI Rubyx Credit Card',
      type: 'CREDIT_CARD',
      balance: -24800.0, // negative balance represents credit card outstanding
      accountNumber: '...9876',
    },
  });

  const paytm = await prisma.account.create({
    data: {
      userId: user.id,
      name: 'Paytm Wallet',
      type: 'WALLET',
      balance: 4200.0,
      accountNumber: '...1102',
    },
  });

  const cash = await prisma.account.create({
    data: {
      userId: user.id,
      name: 'Cash in Hand',
      type: 'CASH',
      balance: 3500.0,
    },
  });

  console.log('Seeding budgets...');
  const budgets = [
    { category: 'Food & Coffee', limitAmount: 15000.0, period: 'MONTHLY' },
    { category: 'Travel', limitAmount: 8000.0, period: 'MONTHLY' },
    { category: 'Shopping', limitAmount: 12000.0, period: 'MONTHLY' },
    { category: 'Entertainment', limitAmount: 5000.0, period: 'MONTHLY' },
    { category: 'Utilities', limitAmount: 6000.0, period: 'MONTHLY' },
    { category: 'Global', limitAmount: 60000.0, period: 'MONTHLY' },
  ];

  for (const b of budgets) {
    await prisma.budget.create({
      data: {
        userId: user.id,
        category: b.category,
        limitAmount: b.limitAmount,
        period: b.period,
      },
    });
  }

  console.log('Seeding saving goals...');
  const goals = [
    { name: 'Europe Trip 2026', targetAmount: 250000.0, currentAmount: 120000.0, targetDate: new Date('2026-12-15') },
    { name: 'Emergency Fund', targetAmount: 300000.0, currentAmount: 180000.0, targetDate: new Date('2027-06-30') },
    { name: 'MacBook Pro M4', targetAmount: 200000.0, currentAmount: 150000.0, targetDate: new Date('2026-09-30') },
  ];

  for (const g of goals) {
    await prisma.goal.create({
      data: {
        userId: user.id,
        name: g.name,
        targetAmount: g.targetAmount,
        currentAmount: g.currentAmount,
        targetDate: g.targetDate,
      },
    });
  }

  console.log('Seeding subscriptions...');
  const subscriptions = [
    { name: 'Netflix Premium', amount: 799.0, billingCycle: 'MONTHLY', nextBillingDate: new Date('2026-07-22'), category: 'Entertainment' },
    { name: 'Spotify Duo', amount: 149.0, billingCycle: 'MONTHLY', nextBillingDate: new Date('2026-07-28'), category: 'Entertainment' },
    { name: 'Amazon Prime', amount: 1499.0, billingCycle: 'YEARLY', nextBillingDate: new Date('2026-11-05'), category: 'Shopping' },
    { name: 'Cult.fit Gym', amount: 1500.0, billingCycle: 'MONTHLY', nextBillingDate: new Date('2026-08-01'), category: 'Fitness' },
  ];

  for (const s of subscriptions) {
    await prisma.subscription.create({
      data: {
        userId: user.id,
        name: s.name,
        amount: s.amount,
        billingCycle: s.billingCycle,
        nextBillingDate: s.nextBillingDate,
        category: s.category,
      },
    });
  }

  console.log('Seeding transactions...');
  const today = new Date();
  const getPastDate = (daysAgo: number) => {
    const d = new Date();
    d.setDate(today.getDate() - daysAgo);
    return d;
  };

  const transactions = [
    // Income
    { date: getPastDate(28), merchant: 'Google India Private Ltd', amount: 150000.0, type: 'CREDIT', category: 'Salary', paymentMode: 'NEFT', accountId: hdfc.id },
    { date: getPastDate(1), merchant: 'Google India Private Ltd', amount: 150000.0, type: 'CREDIT', category: 'Salary', paymentMode: 'NEFT', accountId: hdfc.id },
    
    // Regular debits - Rent & Utilities
    { date: getPastDate(12), merchant: 'Rent payment (Landlord)', amount: 25000.0, type: 'DEBIT', category: 'Rent', paymentMode: 'UPI', accountId: hdfc.id, isRecurring: true },
    { date: getPastDate(11), merchant: 'Adani Electricity', amount: 4850.0, type: 'DEBIT', category: 'Utilities', paymentMode: 'NEFT', accountId: hdfc.id, isRecurring: true },
    
    // Subscriptions (recently billed)
    { date: getPastDate(22), merchant: 'Netflix', amount: 799.0, type: 'DEBIT', category: 'Entertainment', paymentMode: 'CARD', accountId: icici.id, isRecurring: true },
    { date: getPastDate(28), merchant: 'Spotify', amount: 149.0, type: 'DEBIT', category: 'Entertainment', paymentMode: 'CARD', accountId: icici.id, isRecurring: true },
    
    // Food & Dining
    { date: getPastDate(1), merchant: 'Starbucks Coffee', amount: 380.0, type: 'DEBIT', category: 'Food & Coffee', paymentMode: 'UPI', accountId: hdfc.id },
    { date: getPastDate(2), merchant: 'Swiggy Delivery', amount: 620.0, type: 'DEBIT', category: 'Food & Coffee', paymentMode: 'UPI', accountId: paytm.id },
    { date: getPastDate(3), merchant: 'Zomato Dining', amount: 2450.0, type: 'DEBIT', category: 'Food & Coffee', paymentMode: 'CARD', accountId: icici.id },
    { date: getPastDate(4), merchant: 'Blinkit Groceries', amount: 1280.0, type: 'DEBIT', category: 'Food & Coffee', paymentMode: 'UPI', accountId: hdfc.id },
    { date: getPastDate(6), merchant: 'Starbucks Coffee', amount: 450.0, type: 'DEBIT', category: 'Food & Coffee', paymentMode: 'UPI', accountId: paytm.id },
    { date: getPastDate(8), merchant: 'Zomato Delivery', amount: 890.0, type: 'DEBIT', category: 'Food & Coffee', paymentMode: 'UPI', accountId: paytm.id },
    { date: getPastDate(10), merchant: 'Blinkit Groceries', amount: 1540.0, type: 'DEBIT', category: 'Food & Coffee', paymentMode: 'UPI', accountId: hdfc.id },
    { date: getPastDate(13), merchant: 'Swiggy Delivery', amount: 450.0, type: 'DEBIT', category: 'Food & Coffee', paymentMode: 'UPI', accountId: paytm.id },
    { date: getPastDate(15), merchant: 'Social Bar & Restaurant', amount: 4200.0, type: 'DEBIT', category: 'Food & Coffee', paymentMode: 'CARD', accountId: icici.id },
    { date: getPastDate(18), merchant: 'Starbucks Coffee', amount: 380.0, type: 'DEBIT', category: 'Food & Coffee', paymentMode: 'UPI', accountId: hdfc.id },
    { date: getPastDate(20), merchant: 'Zomato Delivery', amount: 980.0, type: 'DEBIT', category: 'Food & Coffee', paymentMode: 'UPI', accountId: paytm.id },
    { date: getPastDate(25), merchant: 'Starbucks Coffee', amount: 420.0, type: 'DEBIT', category: 'Food & Coffee', paymentMode: 'UPI', accountId: hdfc.id },
    
    // Travel & Transport
    { date: getPastDate(2), merchant: 'Uber India', amount: 650.0, type: 'DEBIT', category: 'Travel', paymentMode: 'UPI', accountId: paytm.id },
    { date: getPastDate(4), merchant: 'Uber India', amount: 420.0, type: 'DEBIT', category: 'Travel', paymentMode: 'UPI', accountId: paytm.id },
    { date: getPastDate(5), merchant: 'HP Fuel Station', amount: 3000.0, type: 'DEBIT', category: 'Travel', paymentMode: 'CARD', accountId: icici.id },
    { date: getPastDate(7), merchant: 'Uber India', amount: 780.0, type: 'DEBIT', category: 'Travel', paymentMode: 'UPI', accountId: paytm.id },
    { date: getPastDate(10), merchant: 'MakeMyTrip Flights', amount: 8500.0, type: 'DEBIT', category: 'Travel', paymentMode: 'CARD', accountId: icici.id, tags: 'Vacation' },
    { date: getPastDate(14), merchant: 'Uber India', amount: 340.0, type: 'DEBIT', category: 'Travel', paymentMode: 'UPI', accountId: paytm.id },
    { date: getPastDate(17), merchant: 'Uber India', amount: 520.0, type: 'DEBIT', category: 'Travel', paymentMode: 'UPI', accountId: paytm.id },
    { date: getPastDate(22), merchant: 'BPCL Fuel', amount: 2500.0, type: 'DEBIT', category: 'Travel', paymentMode: 'CARD', accountId: icici.id },
    
    // Shopping
    { date: getPastDate(3), merchant: 'Amazon Marketplace', amount: 1299.0, type: 'DEBIT', category: 'Shopping', paymentMode: 'CARD', accountId: icici.id },
    { date: getPastDate(5), merchant: 'Myntra Fashion', amount: 4500.0, type: 'DEBIT', category: 'Shopping', paymentMode: 'CARD', accountId: icici.id, tags: 'Family' },
    { date: getPastDate(7), merchant: 'Amazon Pay (Refund)', amount: 500.0, type: 'CREDIT', category: 'Refunds', paymentMode: 'UPI', accountId: hdfc.id },
    { date: getPastDate(9), merchant: 'Zara India', amount: 7990.0, type: 'DEBIT', category: 'Shopping', paymentMode: 'CARD', accountId: icici.id },
    { date: getPastDate(16), merchant: 'Amazon Marketplace', amount: 2450.0, type: 'DEBIT', category: 'Shopping', paymentMode: 'CARD', accountId: icici.id },
    { date: getPastDate(24), merchant: 'Apple Store Online', amount: 15900.0, type: 'DEBIT', category: 'Shopping', paymentMode: 'CARD', accountId: icici.id, tags: 'Office' },

    // Miscellaneous/Others
    { date: getPastDate(8), merchant: 'Apollo Pharmacy', amount: 650.0, type: 'DEBIT', category: 'Healthcare', paymentMode: 'UPI', accountId: hdfc.id, tags: 'Medical' },
    { date: getPastDate(15), merchant: 'ATM Cash Withdrawal', amount: 5000.0, type: 'DEBIT', category: 'Miscellaneous', paymentMode: 'CASH', accountId: hdfc.id },
    { date: getPastDate(15), merchant: 'Local Grocer (Cash)', amount: 1200.0, type: 'DEBIT', category: 'Food & Coffee', paymentMode: 'CASH', accountId: cash.id },
    { date: getPastDate(16), merchant: 'Auto Fare (Cash)', amount: 150.0, type: 'DEBIT', category: 'Travel', paymentMode: 'CASH', accountId: cash.id },
    { date: getPastDate(19), merchant: 'Cult fit Gym Center', amount: 1500.0, type: 'DEBIT', category: 'Fitness', paymentMode: 'CARD', accountId: icici.id, isRecurring: true }
  ];

  console.log(`Seeding ${transactions.length} transactions...`);
  for (const tx of transactions) {
    await prisma.transaction.create({
      data: {
        userId: user.id,
        accountId: tx.accountId,
        date: tx.date,
        merchant: tx.merchant,
        amount: tx.amount,
        type: tx.type,
        category: tx.category,
        paymentMode: tx.paymentMode,
        isRecurring: tx.isRecurring || false,
        tags: tx.tags || null,
      },
    });
  }

  console.log('Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
