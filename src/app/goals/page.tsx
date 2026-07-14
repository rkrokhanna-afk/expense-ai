'use client';

import React, { useState, useEffect } from 'react';
import LayoutWrapper from '@/components/ui/layout-wrapper';
import Card from '@/components/ui/card';
import { Target, Calendar, Plus, CheckCircle, Flame, AlertCircle } from 'lucide-react';

export default function SavingsGoals() {
  const [loading, setLoading] = useState(true);
  const [goals, setGoals] = useState<any[]>([]);

  // Form States
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('');
  const [targetDate, setTargetDate] = useState('');
  
  // Deposit Log State
  const [depositGoalId, setDepositGoalId] = useState('');
  const [depositVal, setDepositVal] = useState('');

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchGoals = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/goals');
      const data = await res.json();
      setGoals(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !targetAmount || !targetDate) {
      setError('Please fill in Name, Target Amount, and Date.');
      return;
    }

    try {
      setSaving(true);
      setError('');
      setSuccess('');
      const res = await fetch('/api/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          targetAmount: parseFloat(targetAmount),
          currentAmount: parseFloat(currentAmount) || 0.0,
          targetDate
        })
      });

      if (!res.ok) throw new Error('Failed to create goal');

      setSuccess(`Savings goal "${name}" created!`);
      setName('');
      setTargetAmount('');
      setCurrentAmount('');
      setTargetDate('');
      fetchGoals();

      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!depositGoalId || !depositVal || isNaN(Number(depositVal))) {
      setError('Select a goal and enter a valid deposit.');
      return;
    }

    const selectedGoal = goals.find(g => g.id === depositGoalId);
    if (!selectedGoal) return;

    const updatedAmount = selectedGoal.currentAmount + parseFloat(depositVal);

    try {
      setSaving(true);
      setError('');
      const res = await fetch('/api/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: depositGoalId,
          currentAmount: updatedAmount
        })
      });

      if (!res.ok) throw new Error('Failed to log deposit');

      setSuccess(`Deposited ₹${parseFloat(depositVal).toLocaleString('en-IN')}!`);
      setDepositGoalId('');
      setDepositVal('');
      fetchGoals();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const getRemainingDays = (dateStr: string) => {
    const target = new Date(dateStr);
    const diff = target.getTime() - new Date().getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days > 0 ? `${days} Days remaining` : 'Target date reached';
  };

  return (
    <LayoutWrapper>
      <div className="space-y-8">
        
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Savings Target</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Configure goals, deploy reserves, and visualize milestone achievements.</p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center space-x-2 text-xs font-semibold max-w-xl">
            <AlertCircle className="h-4 w-4" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center space-x-2 text-xs font-semibold max-w-xl">
            <CheckCircle className="h-4 w-4" />
            <span>{success}</span>
          </div>
        )}

        {/* Goals grid and logging form */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left panel: Add Goals and Deposits */}
          <div className="space-y-6">
            
            {/* Create Goal Card */}
            <Card>
              <h3 className="font-bold text-base mb-4 flex items-center space-x-2">
                <Target className="h-5 w-5 text-indigo-500" />
                <span>Initialize Goal</span>
              </h3>
              
              <form onSubmit={handleCreateGoal} className="space-y-4 text-xs font-semibold">
                <div className="space-y-1.5">
                  <label className="text-slate-400">Goal Project Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Europe Trip 2026"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-850 outline-none text-slate-800 dark:text-slate-200 placeholder-slate-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-slate-400">Target (INR)</label>
                    <input
                      type="number"
                      placeholder="₹ 2,50,000"
                      value={targetAmount}
                      onChange={(e) => setTargetAmount(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-850 outline-none text-slate-800 dark:text-slate-200 placeholder-slate-500"
                    />
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-slate-400">Initial Saved</label>
                    <input
                      type="number"
                      placeholder="₹ 50,000"
                      value={currentAmount}
                      onChange={(e) => setCurrentAmount(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-850 outline-none text-slate-800 dark:text-slate-200 placeholder-slate-500"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-400">Target Accomplish Date</label>
                  <input
                    type="date"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-850 outline-none text-slate-800 dark:text-slate-200"
                  />
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 dark:text-black text-white font-bold transition-all shadow-md"
                >
                  Create Goal
                </button>
              </form>
            </Card>

            {/* Deposit Log Card */}
            <Card>
              <h3 className="font-bold text-base mb-4 flex items-center space-x-2">
                <Flame className="h-5 w-5 text-indigo-500" />
                <span>Log Deposit</span>
              </h3>
              
              <form onSubmit={handleLogDeposit} className="space-y-4 text-xs font-semibold">
                <div className="space-y-1.5">
                  <label className="text-slate-400">Select Goal</label>
                  <select
                    value={depositGoalId}
                    onChange={(e) => setDepositGoalId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-850 outline-none text-slate-800 dark:text-slate-200"
                  >
                    <option value="">Choose Goal</option>
                    {goals.map(g => (
                      <option key={g.id} value={g.id}>{g.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-400">Deposit Amount (INR)</label>
                  <input
                    type="number"
                    placeholder="₹ 10,000"
                    value={depositVal}
                    onChange={(e) => setDepositVal(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-850 outline-none text-slate-800 dark:text-slate-200 placeholder-slate-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 dark:text-black text-white font-bold transition-all shadow-md"
                >
                  Deposit
                </button>
              </form>
            </Card>

          </div>

          {/* Right panel: Active savings goals */}
          <div className="lg:col-span-2 space-y-6">
            
            {loading ? (
              <p className="text-xs text-slate-500 text-center py-12">Querying saving targets...</p>
            ) : goals.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-12">No active savings targets. Setup goals in configure pane.</p>
            ) : (
              goals.map((g) => {
                const ratio = g.targetAmount > 0 ? g.currentAmount / g.targetAmount : 0;
                const percent = Math.min(Math.round(ratio * 100), 100);
                
                return (
                  <Card key={g.id} className="relative overflow-hidden">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0 text-xs">
                      
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center space-x-2">
                          <h4 className="font-bold text-base text-slate-800 dark:text-slate-200">{g.name}</h4>
                        </div>
                        
                        <div className="text-[10px] text-slate-500 flex items-center space-x-4 font-semibold">
                          <span className="flex items-center space-x-1">
                            <Calendar className="h-3.5 w-3.5 text-slate-400" />
                            <span>{getRemainingDays(g.targetDate)}</span>
                          </span>
                          <span>Target: ₹{g.targetAmount.toLocaleString('en-IN')}</span>
                        </div>
                        
                        {/* Progress slider */}
                        <div className="pt-2 max-w-md">
                          <div className="w-full bg-slate-200 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-emerald-500 rounded-full"
                              style={{ width: `${percent}%` }}
                            ></div>
                          </div>
                          <div className="flex justify-between items-center text-[10px] text-slate-400 font-semibold mt-1">
                            <span>₹{g.currentAmount.toLocaleString('en-IN')} saved</span>
                            <span>{percent}% complete</span>
                          </div>
                        </div>

                      </div>

                      {/* Goal Completion Badge */}
                      <div className="shrink-0 flex items-center justify-center p-3 rounded-full border-2 border-emerald-500/20 bg-emerald-500/5 text-emerald-500 font-extrabold text-sm w-16 h-16 sm:self-center">
                        {percent}%
                      </div>

                    </div>
                  </Card>
                );
              })
            )}

          </div>

        </div>

      </div>
    </LayoutWrapper>
  );
}
