'use client';

import React, { useState, useEffect } from 'react';
import LayoutWrapper from '@/components/ui/layout-wrapper';
import Card from '@/components/ui/card';
import { CATEGORIES } from '@/lib/ai';
import { Wallet, AlertTriangle, CheckCircle, Edit, Plus, AlertCircle } from 'lucide-react';

export default function BudgetPlanner() {
  const [loading, setLoading] = useState(true);
  const [budgets, setBudgets] = useState<any[]>([]);
  const [spentData, setSpentData] = useState<Record<string, number>>({});
  
  // Form States
  const [category, setCategory] = useState('Food & Coffee');
  const [limitAmount, setLimitAmount] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadBudgetsAndSpending = async () => {
    try {
      setLoading(true);
      const [budRes, txRes] = await Promise.all([
        fetch('/api/budgets'),
        fetch('/api/transactions')
      ]);

      const buds = await budRes.json();
      const txs = await txRes.json();

      // Aggregate spending by category
      const debits = txs.filter((t: any) => t.type === 'DEBIT');
      const spentMap: Record<string, number> = {};
      debits.forEach((t: any) => {
        spentMap[t.category] = (spentMap[t.category] || 0) + t.amount;
      });

      setSpentData(spentMap);
      setBudgets(buds);
    } catch (err) {
      console.error('Failed to load budgets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBudgetsAndSpending();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!limitAmount || isNaN(Number(limitAmount))) {
      setError('Please enter a valid limit amount.');
      return;
    }

    try {
      setSaving(true);
      setError('');
      setSuccess('');
      const res = await fetch('/api/budgets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, limitAmount: parseFloat(limitAmount), period: 'MONTHLY' })
      });

      if (!res.ok) {
        throw new Error('Failed to set budget limit.');
      }

      setSuccess(`Budget for ${category} updated successfully!`);
      setLimitAmount('');
      loadBudgetsAndSpending(); // refresh
      
      // Auto clear success message
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Find remaining budget calculations
  const getBudgetStatus = (b: any) => {
    const spent = spentData[b.category] || 0;
    const ratio = b.limitAmount > 0 ? spent / b.limitAmount : 0;
    const remaining = b.limitAmount - spent;

    let color = 'bg-emerald-500';
    let text = 'text-emerald-500 bg-emerald-500/10';
    let statusText = 'Optimal';
    
    if (ratio > 1) {
      color = 'bg-rose-500 animate-pulse';
      text = 'text-rose-500 bg-rose-500/10';
      statusText = 'Exceeded';
    } else if (ratio > 0.8) {
      color = 'bg-amber-500';
      text = 'text-amber-500 bg-amber-500/10';
      statusText = 'Caution';
    }

    return { spent, ratio, remaining, color, text, statusText };
  };

  return (
    <LayoutWrapper>
      <div className="space-y-8">
        
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Budget Guard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Configure guardrails for categories. Receive warning triggers prior to breach thresholds.</p>
        </div>

        {/* Budget creation panel & overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left panel: Set budgets */}
          <Card className="h-fit">
            <h3 className="font-bold text-base mb-4 flex items-center space-x-2">
              <Wallet className="h-5 w-5 text-indigo-500" />
              <span>Configure Limit</span>
            </h3>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center space-x-2 text-xs font-semibold">
                <AlertCircle className="h-4 w-4" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center space-x-2 text-xs font-semibold">
                <CheckCircle className="h-4 w-4" />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold">
              <div className="space-y-1.5">
                <label className="text-slate-400">Select Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-850 outline-none text-slate-800 dark:text-slate-200"
                >
                  {CATEGORIES.filter(c => c !== 'Salary' && c !== 'Refunds').map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                  <option value="Global">Global (All Expenses)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-400">Monthly Cap Limit (INR)</label>
                <input
                  type="number"
                  placeholder="₹ 15,000"
                  value={limitAmount}
                  onChange={(e) => setLimitAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-850 outline-none text-slate-800 dark:text-slate-200 placeholder-slate-500"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 dark:text-black text-white font-bold transition-all shadow-md"
              >
                {saving ? 'Saving limit...' : 'Apply Guard Limit'}
              </button>
            </form>
          </Card>

          {/* Right panel: Active limits progress */}
          <Card className="lg:col-span-2 space-y-6">
            <h3 className="font-bold text-base border-b border-slate-200/60 dark:border-slate-800/40 pb-3">
              Active category ceilings
            </h3>

            {loading ? (
              <p className="text-xs text-slate-500 text-center py-12">Loading ceilings list...</p>
            ) : budgets.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-12">No category limits set yet. Use configure panel to set monthly targets.</p>
            ) : (
              <div className="space-y-5">
                {budgets.map((b) => {
                  const { spent, ratio, remaining, color, text, statusText } = getBudgetStatus(b);
                  return (
                    <div key={b.id} className="space-y-2 text-xs">
                      
                      {/* Name and percentage status */}
                      <div className="flex justify-between items-center">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-slate-800 dark:text-slate-200">{b.category}</span>
                          <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-wider ${text}`}>
                            {statusText}
                          </span>
                        </div>
                        <span className="font-bold text-slate-500 dark:text-slate-400">
                          ₹{spent.toLocaleString('en-IN')} <span className="text-[10px] font-normal text-slate-400">/ ₹{b.limitAmount.toLocaleString('en-IN')}</span>
                        </span>
                      </div>

                      {/* Progress Bar */}
                      <div className="w-full bg-slate-200 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${color} rounded-full`}
                          style={{ width: `${Math.min(ratio * 100, 100)}%` }}
                        ></div>
                      </div>

                      {/* Balance indicators */}
                      <div className="flex justify-between items-center text-[10px] text-slate-400 font-semibold">
                        <span>{Math.round(ratio * 100)}% consumed</span>
                        <span className={remaining >= 0 ? 'text-emerald-500' : 'text-rose-500'}>
                          {remaining >= 0 ? `₹${remaining.toLocaleString('en-IN')} remaining` : `₹${Math.abs(remaining).toLocaleString('en-IN')} over budget`}
                        </span>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </Card>

        </div>

      </div>
    </LayoutWrapper>
  );
}
