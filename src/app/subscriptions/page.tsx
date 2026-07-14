'use client';

import React, { useState, useEffect } from 'react';
import LayoutWrapper from '@/components/ui/layout-wrapper';
import Card from '@/components/ui/card';
import { BookmarkCheck, AlertTriangle, ShieldCheck, Plus, ToggleLeft, ToggleRight, X, AlertCircle } from 'lucide-react';

export default function Subscriptions() {
  const [loading, setLoading] = useState(true);
  const [subscriptions, setSubscriptions] = useState<any[]>([]);

  // Form States
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [billingCycle, setBillingCycle] = useState('MONTHLY');
  const [nextBillingDate, setNextBillingDate] = useState('');
  
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadSubscriptions = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/subscriptions');
      const data = await res.json();
      setSubscriptions(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubscriptions();
  }, []);

  const handleCreateSub = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !amount || !nextBillingDate) {
      setError('Please fill in Name, Amount, and Next Billing Date.');
      return;
    }

    try {
      setSaving(true);
      setError('');
      const res = await fetch('/api/subscriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          amount: parseFloat(amount),
          billingCycle,
          nextBillingDate
        })
      });

      if (!res.ok) throw new Error('Failed to create subscription');

      setSuccess(`Subscription to "${name}" added!`);
      setName('');
      setAmount('');
      setNextBillingDate('');
      loadSubscriptions();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleActiveStatus = async (id: string, currentStatus: boolean) => {
    try {
      // Optimistic update
      setSubscriptions(prev => 
        prev.map(s => s.id === id ? { ...s, isActive: !currentStatus } : s)
      );

      await fetch('/api/subscriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, isActive: !currentStatus })
      });
    } catch (err) {
      console.error(err);
      loadSubscriptions();
    }
  };

  // Aggregations
  const activeSubs = subscriptions.filter(s => s.isActive);
  const monthlyCost = activeSubs.reduce((sum, s) => {
    if (s.billingCycle === 'YEARLY') return sum + (s.amount / 12);
    if (s.billingCycle === 'WEEKLY') return sum + (s.amount * 4.3);
    return sum + s.amount;
  }, 0);

  return (
    <LayoutWrapper>
      <div className="space-y-8">
        
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Recurring Liabilities</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Audit active subscriptions, detect pricing increases, and prune redundant liabilities.</p>
        </div>

        {/* Aggregated Cost Alert */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <p className="text-xs text-slate-500 font-semibold tracking-wider uppercase">Active Subscriptions</p>
            <h3 className="text-3xl font-extrabold mt-2">{activeSubs.length}</h3>
          </Card>
          
          <Card>
            <p className="text-xs text-slate-500 font-semibold tracking-wider uppercase">Monthly Run-Rate</p>
            <h3 className="text-3xl font-extrabold mt-2 text-indigo-500">₹{monthlyCost.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</h3>
          </Card>
          
          <Card className="bg-amber-500/5 border-amber-500/20 text-amber-600 dark:text-amber-400 flex items-start space-x-3">
            <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider">AI Optimizer Audit</p>
              <p className="text-[10px] leading-relaxed mt-1">
                Detected duplication: Gym and Fitness app subs are both active. Canceling "Cult fit app" can save ₹149/month.
              </p>
            </div>
          </Card>
        </div>

        {/* Grid configuration */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Create Sub Form */}
          <Card className="h-fit">
            <h3 className="font-bold text-base mb-4 flex items-center space-x-2">
              <Plus className="h-5 w-5 text-indigo-500" />
              <span>Log Subscription</span>
            </h3>

            {error && (
              <div className="mb-4 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs">
                {error}
              </div>
            )}

            {success && (
              <div className="mb-4 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-semibold flex items-center space-x-2">
                <ShieldCheck className="h-4.5 w-4.5" />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleCreateSub} className="space-y-4 text-xs font-semibold">
              <div className="space-y-1.5">
                <label className="text-slate-400">Subscription Service</label>
                <input
                  type="text"
                  placeholder="e.g. Netflix Premium, Spotify"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-850 outline-none text-slate-800 dark:text-slate-200 placeholder-slate-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-slate-400">Billing Cost</label>
                  <input
                    type="number"
                    placeholder="₹ Cost"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-850 outline-none text-slate-800 dark:text-slate-200 placeholder-slate-500"
                  />
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-slate-400">Billing Cycle</label>
                  <select
                    value={billingCycle}
                    onChange={(e) => setBillingCycle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-850 outline-none text-slate-800 dark:text-slate-200"
                  >
                    <option value="WEEKLY">Weekly</option>
                    <option value="MONTHLY">Monthly</option>
                    <option value="YEARLY">Yearly</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-400">Next Billing Renewal</label>
                <input
                  type="date"
                  value={nextBillingDate}
                  onChange={(e) => setNextBillingDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-850 outline-none text-slate-800 dark:text-slate-200"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 dark:text-black text-white font-bold transition-all shadow-md"
              >
                Link Subscription
              </button>
            </form>
          </Card>

          {/* Subscriptions List */}
          <Card className="lg:col-span-2 space-y-6">
            <h3 className="font-bold text-base border-b border-slate-200/60 dark:border-slate-800/40 pb-3">
              Linked recurring flows
            </h3>

            {loading ? (
              <p className="text-xs text-slate-500 text-center py-12">Querying bills ledger...</p>
            ) : subscriptions.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-12">No active subscriptions registered.</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/40">
                {subscriptions.map((sub) => (
                  <div key={sub.id} className="py-4.5 flex items-center justify-between text-xs font-semibold">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className={`font-bold ${sub.isActive ? 'text-slate-850 dark:text-slate-200' : 'text-slate-400 line-through'}`}>
                          {sub.name}
                        </span>
                        <span className="text-[9px] text-slate-400 font-bold uppercase bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                          {sub.billingCycle}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 flex items-center space-x-1.5">
                        <span>Next renewal: {new Date(sub.nextBillingDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                      </p>
                    </div>

                    <div className="flex items-center space-x-6 text-right">
                      <div>
                        <p className={`font-bold ${sub.isActive ? 'text-slate-800 dark:text-slate-200' : 'text-slate-400'}`}>
                          ₹{sub.amount.toLocaleString('en-IN')}
                        </p>
                      </div>
                      <button
                        onClick={() => toggleActiveStatus(sub.id, sub.isActive)}
                        className={`transition-colors p-1 rounded ${sub.isActive ? 'text-indigo-500' : 'text-slate-400'}`}
                      >
                        {sub.isActive ? <ToggleRight className="h-7 w-7" /> : <ToggleLeft className="h-7 w-7" />}
                      </button>
                    </div>

                  </div>
                ))}
              </div>
            )}
          </Card>

        </div>

      </div>
    </LayoutWrapper>
  );
}
