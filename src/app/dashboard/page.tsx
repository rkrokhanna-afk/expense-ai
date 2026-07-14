'use client';

import React, { useState, useEffect } from 'react';
import LayoutWrapper from '@/components/ui/layout-wrapper';
import Card from '@/components/ui/card';
import { AreaSpendChart, DonutCategoryChart } from '@/components/ui/charts';
import { useThemeContext, BRANDS } from '@/context/ThemeContext';
import { 
  ArrowUpRight, 
  ArrowDownRight, 
  TrendingUp, 
  Activity, 
  AlertCircle, 
  Plus, 
  PiggyBank, 
  Calendar, 
  ChevronRight,
  ShieldCheck,
  Bot
} from 'lucide-react';
import Link from 'next/link';

export default function Dashboard() {
  const { brandColors } = useThemeContext();
  const [loading, setLoading] = useState(true);
  
  // States for aggregated database metrics
  const [stats, setStats] = useState({
    totalIncome: 0,
    totalExpense: 0,
    netCashflow: 0,
    savingsRate: 0,
    highestCategory: 'None',
    healthScore: 85,
    ccUtilization: 12,
  });

  const [transactions, setTransactions] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [goals, setGoals] = useState<any[]>([]);
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [aiInsights, setAiInsights] = useState<string[]>([]);
  
  // Chart data states
  const [trendData, setTrendData] = useState<{ date: string; amount: number }[]>([]);
  const [donutData, setDonutData] = useState<{ name: string; value: number }[]>([]);

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        setLoading(true);
        const [txRes, accRes, goalRes, subRes, insightRes] = await Promise.all([
          fetch('/api/transactions'),
          fetch('/api/accounts'),
          fetch('/api/goals'),
          fetch('/api/subscriptions'),
          fetch('/api/insights')
        ]);

        const txs = await txRes.json();
        const accs = await accRes.json();
        const gls = await goalRes.json();
        const sbs = await subRes.json();
        const ins = await insightRes.json();

        setTransactions(txs);
        setAccounts(accs);
        setGoals(gls);
        setSubscriptions(sbs);
        setAiInsights(ins.insights || []);

        // Aggregate statistics
        const debits = txs.filter((t: any) => t.type === 'DEBIT');
        const credits = txs.filter((t: any) => t.type === 'CREDIT');

        const totalIncome = credits.reduce((sum: number, t: any) => sum + t.amount, 0);
        const totalExpense = debits.reduce((sum: number, t: any) => sum + t.amount, 0);
        const netCashflow = totalIncome - totalExpense;
        const savingsRate = totalIncome > 0 ? Math.round((netCashflow / totalIncome) * 100) : 0;

        // Group by category to find highest spending category and populate donut chart
        const categoryMap: Record<string, number> = {};
        debits.forEach((t: any) => {
          categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amount;
        });

        const sortedCategories = Object.entries(categoryMap).sort((a, b) => b[1] - a[1]);
        const highestCategory = sortedCategories.length > 0 ? sortedCategories[0][0] : 'None';

        const pieData = Object.entries(categoryMap).map(([name, value]) => ({
          name,
          value
        })).slice(0, 5); // top 5 categories
        setDonutData(pieData);

        // Group transactions by date for Area Trend (past 14 days)
        const dateMap: Record<string, number> = {};
        // Initialize past 14 days
        for (let i = 13; i >= 0; i--) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          const dateString = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
          dateMap[dateString] = 0;
        }

        debits.forEach((t: any) => {
          const txDate = new Date(t.date);
          const dateString = txDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
          if (dateMap[dateString] !== undefined) {
            dateMap[dateString] += t.amount;
          }
        });

        const areaData = Object.entries(dateMap).map(([date, amount]) => ({
          date,
          amount
        }));
        setTrendData(areaData);

        // Calculate CC Utilization
        // Credit limit mock total is 2,00,000
        const ccAccount = accs.find((a: any) => a.type === 'CREDIT_CARD');
        const ccBalance = ccAccount ? Math.abs(ccAccount.balance) : 24800;
        const ccUtilization = Math.round((ccBalance / 200000) * 100);

        // Compute dynamic financial health score
        let score = 75;
        if (savingsRate > 30) score += 15;
        else if (savingsRate > 15) score += 5;
        if (ccUtilization < 30) score += 10;
        else if (ccUtilization > 50) score -= 15;
        score = Math.min(Math.max(score, 20), 100);

        setStats({
          totalIncome,
          totalExpense,
          netCashflow,
          savingsRate,
          highestCategory,
          healthScore: score,
          ccUtilization,
        });

      } catch (error) {
        console.error('Error loading dashboard:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <LayoutWrapper>
        <div className="space-y-6 animate-pulse">
          <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-xl w-48"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-28 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="h-80 bg-slate-200 dark:bg-slate-800 rounded-2xl lg:col-span-2"></div>
            <div className="h-80 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
          </div>
        </div>
      </LayoutWrapper>
    );
  }

  return (
    <LayoutWrapper>
      <div className="space-y-8">
        
        {/* Header Title with quick action */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Financial Command Center</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Real-time tracking, AI optimizations, and liquidity monitors.</p>
          </div>
          <div className="flex space-x-3">
            <Link
              href="/import"
              className="flex items-center space-x-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              <Plus className="h-4 w-4" />
              <span>Import Ledger</span>
            </Link>
          </div>
        </div>

        {/* 4 Core Financial KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          <Card hoverEffect>
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs text-slate-500 font-semibold tracking-wider uppercase">Net Cashflow</p>
                <h3 className="text-2xl font-bold mt-2">₹{stats.netCashflow.toLocaleString('en-IN')}</h3>
              </div>
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500">
                <TrendingUp className="h-4 w-4" />
              </div>
            </div>
            <div className="flex items-center space-x-1 mt-4 text-xs text-emerald-500 font-semibold">
              <ArrowUpRight className="h-3.5 w-3.5" />
              <span>+{stats.savingsRate}% Savings rate</span>
            </div>
          </Card>

          <Card hoverEffect>
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs text-slate-500 font-semibold tracking-wider uppercase">Monthly Outflow</p>
                <h3 className="text-2xl font-bold mt-2">₹{stats.totalExpense.toLocaleString('en-IN')}</h3>
              </div>
              <div className="p-2 rounded-lg bg-rose-500/10 text-rose-500">
                <ArrowDownRight className="h-4 w-4" />
              </div>
            </div>
            <div className="flex items-center space-x-1.5 mt-4 text-xs text-slate-500 font-medium">
              <span>Limit Remaining:</span>
              <span className="font-bold text-slate-800 dark:text-slate-200">₹{(60000 - stats.totalExpense).toLocaleString('en-IN')}</span>
            </div>
          </Card>

          <Card hoverEffect>
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs text-slate-500 font-semibold tracking-wider uppercase">Salary / Inflow</p>
                <h3 className="text-2xl font-bold mt-2">₹{stats.totalIncome.toLocaleString('en-IN')}</h3>
              </div>
              <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-500">
                <ArrowUpRight className="h-4 w-4" />
              </div>
            </div>
            <div className="flex items-center space-x-1.5 mt-4 text-xs text-slate-500 font-medium">
              <span>Next credit:</span>
              <span className="font-bold text-slate-800 dark:text-slate-200">25 Days</span>
            </div>
          </Card>

          <Card hoverEffect>
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs text-slate-500 font-semibold tracking-wider uppercase">Top Burn Category</p>
                <h3 className="text-xl font-bold mt-2.5 truncate max-w-[160px]">{stats.highestCategory}</h3>
              </div>
              <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500">
                <AlertCircle className="h-4 w-4" />
              </div>
            </div>
            <div className="flex items-center space-x-1.5 mt-4 text-xs text-slate-500 font-medium">
              <span>Avg Spent / transaction:</span>
              <span className="font-bold text-slate-800 dark:text-slate-200">₹850</span>
            </div>
          </Card>

        </div>

        {/* AI Financial Health Score & Liquid Indicators */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <Card className="flex flex-col justify-between">
            <div className="flex justify-between items-center">
              <span className="text-xs text-slate-500 font-semibold tracking-wider uppercase">Financial Health Score</span>
              <Activity className="h-4 w-4 text-indigo-500" />
            </div>
            <div className="flex items-center space-x-4 my-4">
              <span className="text-4xl font-extrabold">{stats.healthScore}</span>
              <div className="flex-1">
                <div className="w-full bg-slate-200 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                  <div 
                    className={`h-full bg-gradient-to-r ${brandColors.primary} rounded-full`}
                    style={{ width: `${stats.healthScore}%` }}
                  ></div>
                </div>
                <span className="text-[10px] text-slate-500 font-semibold mt-1 block">
                  {stats.healthScore > 80 ? 'Excellent liquidity and balanced leverage.' : 'Action required on outstanding balances.'}
                </span>
              </div>
            </div>
          </Card>

          <Card className="flex flex-col justify-between">
            <div className="flex justify-between items-center">
              <span className="text-xs text-slate-500 font-semibold tracking-wider uppercase">Credit Card Satiety</span>
              <AlertCircle className="h-4 w-4 text-amber-500" />
            </div>
            <div className="flex items-center space-x-4 my-4">
              <span className="text-4xl font-extrabold">{stats.ccUtilization}%</span>
              <div className="flex-1">
                <div className="w-full bg-slate-200 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                  <div 
                    className={`h-full bg-amber-500 rounded-full`}
                    style={{ width: `${stats.ccUtilization}%` }}
                  ></div>
                </div>
                <span className="text-[10px] text-slate-500 font-semibold mt-1 block">
                  Utilization is optimal (Recommended &lt; 30%)
                </span>
              </div>
            </div>
          </Card>

          <Card className="flex flex-col justify-between">
            <div className="flex justify-between items-center">
              <span className="text-xs text-slate-500 font-semibold tracking-wider uppercase">Emergency Reserves</span>
              <PiggyBank className="h-4 w-4 text-emerald-500" />
            </div>
            <div className="flex items-center space-x-4 my-4">
              <span className="text-4xl font-extrabold">60%</span>
              <div className="flex-1">
                <div className="w-full bg-slate-200 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500 rounded-full"
                    style={{ width: '60%' }}
                  ></div>
                </div>
                <span className="text-[10px] text-slate-500 font-semibold mt-1 block">
                  ₹1,80,000 saved of ₹3,00,000 reserve goal
                </span>
              </div>
            </div>
          </Card>

        </div>

        {/* Charts & Interactive Breakdown Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Outflow Trend Chart */}
          <Card className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-base text-slate-800 dark:text-slate-200">Outflow Velocity</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">Daily aggregate debit transactions over the past fortnight.</p>
              </div>
              <Calendar className="h-4 w-4 text-slate-400" />
            </div>
            <AreaSpendChart data={trendData} />
          </Card>

          {/* Donut Chart Category distribution */}
          <Card>
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="font-bold text-base text-slate-800 dark:text-slate-200">Category Allocation</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">Top 5 spending allocations.</p>
              </div>
            </div>
            <DonutCategoryChart data={donutData} />
          </Card>

        </div>

        {/* AI insights & Recent transactions ledger split */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Recent Ledger */}
          <Card className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-base text-slate-800 dark:text-slate-200">Ledger Activity</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">Real-time updates from SMS parsing & statement uploads.</p>
              </div>
              <Link
                href="/transactions"
                className="text-xs text-indigo-500 font-bold flex items-center space-x-0.5 hover:underline"
              >
                <span>Full Ledger</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800/60 overflow-y-auto max-h-72 pr-1 no-scrollbar">
              {transactions.slice(0, 5).map((tx) => (
                <div key={tx.id} className="py-3 flex items-center justify-between text-xs">
                  <div className="space-y-1">
                    <p className="font-bold text-slate-800 dark:text-slate-200">{tx.merchant}</p>
                    <div className="flex items-center space-x-2 text-[10px] text-slate-500">
                      <span>{new Date(tx.date).toLocaleDateString('en-IN')}</span>
                      <span>•</span>
                      <span>{tx.account?.name || 'Cash'}</span>
                      {tx.tags && (
                        <>
                          <span>•</span>
                          <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[9px] text-indigo-400 font-semibold">{tx.tags}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <p className={`font-bold ${tx.type === 'CREDIT' ? 'text-emerald-500' : 'text-slate-800 dark:text-slate-200'}`}>
                      {tx.type === 'CREDIT' ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN')}
                    </p>
                    <p className="text-[9px] text-slate-400">{tx.category}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* AI Insights Panel */}
          <Card className="flex flex-col justify-between">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Bot className="h-5 w-5 text-indigo-500" />
                <h3 className="font-bold text-base text-slate-800 dark:text-slate-200">MoneyMind Assistant</h3>
              </div>
              <div className="space-y-3">
                {aiInsights.slice(0, 3).map((insight, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-slate-100/50 dark:bg-slate-900/30 border border-slate-200/40 dark:border-slate-800/40 text-xs">
                    <p className="text-slate-700 dark:text-slate-300 font-medium leading-relaxed">{insight}</p>
                  </div>
                ))}
              </div>
            </div>
            <Link
              href="/assistant"
              className="w-full text-center py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold text-indigo-500 mt-4 block"
            >
              Consult AI Advisor
            </Link>
          </Card>

        </div>

      </div>
    </LayoutWrapper>
  );
}
