'use client';

import React, { useState, useEffect } from 'react';
import LayoutWrapper from '@/components/ui/layout-wrapper';
import Card from '@/components/ui/card';
import { DonutCategoryChart, IncomeVsExpenseChart } from '@/components/ui/charts';
import { TrendingUp, BarChart4, PieChart, Calendar, ArrowUpRight } from 'lucide-react';

export default function Analytics() {
  const [loading, setLoading] = useState(true);
  const [cashflowData, setCashflowData] = useState<any[]>([]);
  const [donutData, setDonutData] = useState<any[]>([]);
  const [categoryList, setCategoryList] = useState<any[]>([]);
  const [heatmapDays, setHeatmapDays] = useState<any[]>([]);

  useEffect(() => {
    async function loadAnalytics() {
      try {
        setLoading(true);
        const res = await fetch('/api/transactions');
        const txs = await res.json();

        // 1. Group data for Income vs Expense (past 4 months simulated + current)
        // Group by month
        const debits = txs.filter((t: any) => t.type === 'DEBIT');
        const credits = txs.filter((t: any) => t.type === 'CREDIT');

        const currentExpense = debits.reduce((sum: any, t: any) => sum + t.amount, 0);
        const currentIncome = credits.reduce((sum: any, t: any) => sum + t.amount, 0);

        const barData = [
          { name: 'Apr', Income: 140000, Expense: 89000 },
          { name: 'May', Income: 150000, Expense: 94000 },
          { name: 'Jun', Income: 150000, Expense: 112000 },
          { name: 'Jul (Cur)', Income: currentIncome, Expense: currentExpense },
        ];
        setCashflowData(barData);

        // 2. Group for Category allocation
        const categoryMap: Record<string, number> = {};
        let totalExpense = 0;
        debits.forEach((t: any) => {
          categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amount;
          totalExpense += t.amount;
        });

        const pieData = Object.entries(categoryMap).map(([name, value]) => ({
          name,
          value
        })).sort((a, b) => b.value - a.value);
        setDonutData(pieData);

        // Category breakdown list details
        const list = pieData.map(item => {
          const count = debits.filter((t: any) => t.category === item.name).length;
          return {
            name: item.name,
            amount: item.value,
            percentage: totalExpense > 0 ? Math.round((item.value / totalExpense) * 100) : 0,
            count
          };
        });
        setCategoryList(list);

        // 3. Generate GitHub style Heatmap (past 30 days grid)
        const days = [];
        const today = new Date();
        for (let i = 29; i >= 0; i--) {
          const d = new Date();
          d.setDate(today.getDate() - i);
          
          // Sum spending for this day
          const daySpend = debits
            .filter((t: any) => new Date(t.date).toDateString() === d.toDateString())
            .reduce((sum: number, t: any) => sum + t.amount, 0);
          
          let intensity = 'bg-slate-100 dark:bg-slate-800/40'; // zero spend
          if (daySpend > 0 && daySpend <= 500) intensity = 'bg-indigo-200 dark:bg-indigo-950/40 text-indigo-700';
          else if (daySpend > 500 && daySpend <= 2000) intensity = 'bg-indigo-300 dark:bg-indigo-900/60 text-indigo-300';
          else if (daySpend > 2000 && daySpend <= 10000) intensity = 'bg-indigo-400 dark:bg-indigo-600/80 text-white';
          else if (daySpend > 10000) intensity = 'bg-indigo-600 dark:bg-indigo-500 text-white';

          days.push({
            date: d.getDate(),
            month: d.toLocaleDateString('en-IN', { month: 'short' }),
            spend: daySpend,
            intensity
          });
        }
        setHeatmapDays(days);

      } catch (err) {
        console.error('Error generating analytics:', err);
      } finally {
        setLoading(false);
      }
    }

    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <LayoutWrapper>
        <div className="space-y-6 animate-pulse">
          <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-xl w-48"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="h-80 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
            <div className="h-80 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
          </div>
        </div>
      </LayoutWrapper>
    );
  }

  return (
    <LayoutWrapper>
      <div className="space-y-8">
        
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Financial Intelligence</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Cross-referencing expenditures, inflows, and calendar concentration.</p>
        </div>

        {/* Visual Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Income vs Expense Cashflow */}
          <Card>
            <div className="flex items-center space-x-2.5 mb-4">
              <BarChart4 className="h-5 w-5 text-indigo-500" />
              <h3 className="font-bold text-base">Cashflow aggregates</h3>
            </div>
            <IncomeVsExpenseChart data={cashflowData} />
          </Card>

          {/* Category distribution */}
          <Card>
            <div className="flex items-center space-x-2.5 mb-4">
              <PieChart className="h-5 w-5 text-indigo-500" />
              <h3 className="font-bold text-base">Expense distribution</h3>
            </div>
            <DonutCategoryChart data={donutData} />
          </Card>

        </div>

        {/* Heatmap Spend Calendar & Category Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Heatmap calendar */}
          <Card className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2.5">
                <Calendar className="h-5 w-5 text-indigo-500" />
                <h3 className="font-bold text-base">Burn Concentrator</h3>
              </div>
              <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Past 30 Days</span>
            </div>
            <p className="text-[11px] text-slate-500 mb-6 leading-normal">
              Visualizing transaction density. Darker blocks represent higher daily cash outlays.
            </p>
            
            <div className="grid grid-cols-6 sm:grid-cols-10 gap-3 max-w-2xl mx-auto">
              {heatmapDays.map((day, idx) => (
                <div 
                  key={idx} 
                  className={`aspect-square rounded-lg flex flex-col justify-between p-2 cursor-pointer transition-all hover:scale-105 border border-slate-200/20 ${day.intensity}`}
                  title={`${day.date} ${day.month}: ₹${day.spend.toLocaleString('en-IN')} spent`}
                >
                  <span className="text-[9px] font-bold opacity-60 leading-none">{day.date}</span>
                  <span className="text-[8px] font-bold text-right leading-none mt-2 truncate">
                    {day.spend > 0 ? `₹${Math.round(day.spend / 100) / 10}k` : '—'}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end space-x-2 mt-6 text-[10px] text-slate-500 font-semibold">
              <span>Less</span>
              <div className="w-3 h-3 rounded bg-slate-100 dark:bg-slate-800/40"></div>
              <div className="w-3 h-3 rounded bg-indigo-250 bg-indigo-200"></div>
              <div className="w-3 h-3 rounded bg-indigo-300"></div>
              <div className="w-3 h-3 rounded bg-indigo-400"></div>
              <div className="w-3 h-3 rounded bg-indigo-600"></div>
              <span>More</span>
            </div>
          </Card>

          {/* Category List Stats */}
          <Card>
            <h3 className="font-bold text-base mb-4 flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-indigo-500" />
              <span>Category Leaderboard</span>
            </h3>
            <div className="space-y-4 max-h-80 overflow-y-auto no-scrollbar pr-1">
              {categoryList.map((cat, idx) => (
                <div key={idx} className="space-y-2 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-800 dark:text-slate-200">{cat.name}</span>
                    <span className="font-bold">₹{cat.amount.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-slate-500">
                    <span>{cat.count} payments</span>
                    <span>{cat.percentage}% of debits</span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-indigo-500 rounded-full"
                      style={{ width: `${cat.percentage}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

        </div>

      </div>
    </LayoutWrapper>
  );
}
