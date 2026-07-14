'use client';

import React, { useState, useEffect } from 'react';
import LayoutWrapper from '@/components/ui/layout-wrapper';
import Card from '@/components/ui/card';
import { useThemeContext, BRANDS, BrandType } from '@/context/ThemeContext';
import { Settings as SettingsIcon, ShieldAlert, BadgePlus, CheckSquare, ShieldCheck, AlertCircle } from 'lucide-react';

export default function Settings() {
  const { brand, setBrand, brandColors } = useThemeContext();
  
  // Link new account state
  const [accountName, setAccountName] = useState('');
  const [accountType, setAccountType] = useState('BANK');
  const [balance, setBalance] = useState('');
  const [accountNumber, setAccountNumber] = useState('');

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleLinkAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountName || !balance) {
      setError('Please fill in Account Name and Opening Balance.');
      return;
    }

    try {
      setSaving(true);
      setError('');
      setSuccess('');
      const res = await fetch('/api/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: accountName,
          type: accountType,
          balance: parseFloat(balance),
          accountNumber: accountNumber || undefined
        })
      });

      if (!res.ok) throw new Error('Failed to create account');

      setSuccess(`Account "${accountName}" linked successfully!`);
      setAccountName('');
      setBalance('');
      setAccountNumber('');
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <LayoutWrapper>
      <div className="space-y-8">
        
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100 font-sans">Settings Panel</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage workspace brand identities, link bank credentials, and audit security layers.</p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center space-x-2 text-xs font-semibold max-w-xl">
            <AlertCircle className="h-4 w-4" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center space-x-2 text-xs font-semibold max-w-xl">
            <ShieldCheck className="h-4.5 w-4.5" />
            <span>{success}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Brand picker card */}
          <Card className="space-y-4">
            <h3 className="font-bold text-base mb-2 flex items-center space-x-2">
              <SettingsIcon className="h-5 w-5 text-indigo-500" />
              <span>Workspace Identity</span>
            </h3>
            <p className="text-[11px] text-slate-500 leading-normal">
              Toggle the theme styling philosophy. Changes are synchronized across dashboards instantly.
            </p>

            <div className="flex flex-col space-y-3">
              {(Object.keys(BRANDS) as BrandType[]).map((key) => {
                const b = BRANDS[key];
                const isSelected = brand === key;
                return (
                  <button
                    key={key}
                    onClick={() => setBrand(key)}
                    className={`p-3.5 rounded-xl text-left border text-xs font-semibold transition-all ${
                      isSelected
                        ? 'bg-indigo-500/5 border-indigo-500/40 text-indigo-500'
                        : 'bg-slate-100/50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-350 dark:hover:border-slate-700'
                    }`}
                  >
                    <p className="font-bold">{b.name}</p>
                    <p className="text-[10px] text-slate-400 font-normal mt-1 leading-normal">
                      {b.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Add account card */}
          <Card>
            <h3 className="font-bold text-base mb-4 flex items-center space-x-2">
              <BadgePlus className="h-5 w-5 text-indigo-500" />
              <span>Link Account</span>
            </h3>

            <form onSubmit={handleLinkAccount} className="space-y-4 text-xs font-semibold">
              <div className="space-y-1.5">
                <label className="text-slate-400">Account / Card Suffix Name</label>
                <input
                  type="text"
                  placeholder="e.g. Axis Miles & More CC, SBI Savings"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-850 outline-none text-slate-800 dark:text-slate-200 placeholder-slate-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-slate-400">Account Type</label>
                  <select
                    value={accountType}
                    onChange={(e) => setAccountType(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-850 outline-none text-slate-800 dark:text-slate-200"
                  >
                    <option value="BANK">Bank Account</option>
                    <option value="CREDIT_CARD">Credit Card</option>
                    <option value="WALLET">Wallet</option>
                    <option value="CASH">Cash</option>
                  </select>
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-slate-400">Opening Balance</label>
                  <input
                    type="number"
                    placeholder="₹ 10,000"
                    value={balance}
                    onChange={(e) => setBalance(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-850 outline-none text-slate-800 dark:text-slate-200 placeholder-slate-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-400">Account Suffix digits (Optional)</label>
                <input
                  type="text"
                  placeholder="Ending e.g. 9988"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-850 outline-none text-slate-800 dark:text-slate-200 placeholder-slate-500"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 dark:text-black text-white font-bold transition-all shadow-md"
              >
                Link Account Credentials
              </button>
            </form>
          </Card>

          {/* Security Checklist card */}
          <Card className="space-y-4">
            <h3 className="font-bold text-base mb-2 flex items-center space-x-2">
              <ShieldAlert className="h-5 w-5 text-indigo-500" />
              <span>Security Protocols</span>
            </h3>
            <p className="text-[11px] text-slate-500 leading-normal">
              ExpenseAI enforces bank-grade security rules to secure your transaction ledger.
            </p>

            <div className="space-y-3">
              {[
                { title: 'AES-256 Payload Encryption', desc: 'Financial transaction details encrypted prior to database writes.', status: true },
                { title: 'JWT OTP Tokens Validation', desc: 'Secure ephemeral signatures required on all state modifications.', status: true },
                { title: 'Local Sandboxed SQLite Database', desc: 'Secure database sandboxed inside workspace bounds.', status: true },
                { title: 'Privacy Leak prevention', desc: 'Zero data leakage paths. Strictly local LLM-contexts.', status: true }
              ].map((item, idx) => (
                <div key={idx} className="flex items-start space-x-2.5 text-xs font-semibold">
                  <CheckSquare className="h-4.5 w-4.5 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-slate-800 dark:text-slate-200 leading-tight">{item.title}</h4>
                    <p className="text-[10px] text-slate-400 font-normal leading-normal mt-0.5">{item.desc}</p>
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
