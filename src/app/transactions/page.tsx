'use client';

import React, { useState, useEffect } from 'react';
import LayoutWrapper from '@/components/ui/layout-wrapper';
import Card from '@/components/ui/card';
import { CATEGORIES } from '@/lib/ai';
import { 
  Search, 
  Filter, 
  Trash2, 
  Plus, 
  Check, 
  X,
  CreditCard,
  Tag,
  Calendar,
  AlertCircle
} from 'lucide-react';

export default function Transactions() {
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  
  // Search & Filter States
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [accountFilter, setAccountFilter] = useState('All');

  // Add Transaction Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    merchant: '',
    amount: '',
    type: 'DEBIT',
    category: 'Food & Coffee',
    accountId: '',
    date: new Date().toISOString().split('T')[0],
    paymentMode: 'UPI',
    tags: '',
    notes: ''
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Fetch Data
  const fetchData = async () => {
    try {
      setLoading(true);
      const q = `?q=${search}&category=${categoryFilter}&type=${typeFilter}&accountId=${accountFilter}`;
      const [txRes, accRes] = await Promise.all([
        fetch(`/api/transactions${q}`),
        fetch('/api/accounts')
      ]);

      const txs = await txRes.json();
      const accs = await accRes.json();

      setTransactions(txs);
      setAccounts(accs);
      
      // Select default account for modal
      if (accs.length > 0 && !formData.accountId) {
        setFormData(prev => ({ ...prev, accountId: accs[0].id }));
      }
    } catch (err) {
      console.error('Error fetching transactions:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [search, categoryFilter, typeFilter, accountFilter]);

  // Handle Manual Add Transaction
  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.merchant || !formData.amount || !formData.accountId) {
      setError('Please fill in Merchant, Amount, and Account.');
      return;
    }

    try {
      setSaving(true);
      setError('');
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!res.ok) {
        throw new Error('Failed to create transaction');
      }

      setModalOpen(false);
      setFormData({
        merchant: '',
        amount: '',
        type: 'DEBIT',
        category: 'Food & Coffee',
        accountId: accounts[0]?.id || '',
        date: new Date().toISOString().split('T')[0],
        paymentMode: 'UPI',
        tags: '',
        notes: ''
      });
      fetchData(); // refresh
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Inline Category Change
  const handleCategoryChange = async (txId: string, newCategory: string) => {
    try {
      // Find matching row locally to update UI instantly
      setTransactions(prev => 
        prev.map(t => t.id === txId ? { ...t, category: newCategory } : t)
      );

      await fetch('/api/transactions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: txId, category: newCategory })
      });
    } catch (err) {
      console.error('Failed to update category:', err);
    }
  };

  // Delete Transaction
  const handleDelete = async (txId: string) => {
    if (!confirm('Are you sure you want to delete this transaction? Balance adjustments will revert.')) return;
    try {
      setTransactions(prev => prev.filter(t => t.id !== txId));
      await fetch(`/api/transactions?id=${txId}`, { method: 'DELETE' });
    } catch (err) {
      console.error('Failed to delete transaction:', err);
      fetchData(); // restore on error
    }
  };

  return (
    <LayoutWrapper>
      <div className="space-y-8">
        
        {/* Header and Add Action */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Financial Ledger</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Unified view of transactions across all bank accounts and credit cards.</p>
          </div>
          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center space-x-2 px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 dark:text-black text-white text-xs font-bold transition-all shadow-md"
          >
            <Plus className="h-4 w-4" />
            <span>Add Transaction</span>
          </button>
        </div>

        {/* Filters Panel */}
        <Card className="p-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search merchant, tag, note..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-100/55 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all"
              />
            </div>

            {/* Category Filter */}
            <div className="flex items-center space-x-2">
              <span className="text-[10px] text-slate-400 font-bold uppercase shrink-0">Category</span>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-100/55 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-200 outline-none"
              >
                <option value="All">All Categories</option>
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Type Filter */}
            <div className="flex items-center space-x-2">
              <span className="text-[10px] text-slate-400 font-bold uppercase shrink-0">Type</span>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-100/55 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-200 outline-none"
              >
                <option value="All">All Types</option>
                <option value="DEBIT">Expense (Debit)</option>
                <option value="CREDIT">Income (Credit)</option>
              </select>
            </div>

            {/* Account Filter */}
            <div className="flex items-center space-x-2">
              <span className="text-[10px] text-slate-400 font-bold uppercase shrink-0">Account</span>
              <select
                value={accountFilter}
                onChange={(e) => setAccountFilter(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-100/55 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-200 outline-none"
              >
                <option value="All">All Accounts</option>
                {accounts.map(acc => (
                  <option key={acc.id} value={acc.id}>{acc.name}</option>
                ))}
              </select>
            </div>

          </div>
        </Card>

        {/* Ledger Table */}
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-slate-800/40 text-[10px] text-slate-500 uppercase font-bold tracking-wider bg-slate-100/20 dark:bg-slate-900/10">
                  <th className="py-4.5 px-6">Merchant & Date</th>
                  <th className="py-4.5 px-6">Category (AI Auto-mapped)</th>
                  <th className="py-4.5 px-6">Account & Method</th>
                  <th className="py-4.5 px-6">Tags</th>
                  <th className="py-4.5 px-6 text-right">Amount</th>
                  <th className="py-4.5 px-6 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-850 dark:divide-slate-800/40 text-xs">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-500 font-medium">
                      Querying database ledger...
                    </td>
                  </tr>
                ) : transactions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-500 font-medium">
                      No transactions match the selected criteria.
                    </td>
                  </tr>
                ) : (
                  transactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-100/30 dark:hover:bg-slate-900/20 transition-colors">
                      {/* Merchant & Date */}
                      <td className="py-4.5 px-6">
                        <div className="font-bold text-slate-800 dark:text-slate-200">{tx.merchant}</div>
                        <div className="text-[10px] text-slate-400 mt-1 flex items-center space-x-1.5">
                          <Calendar className="h-3 w-3" />
                          <span>{new Date(tx.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                        </div>
                      </td>
                      
                      {/* Category Selector */}
                      <td className="py-4.5 px-6">
                        <select
                          value={tx.category}
                          onChange={(e) => handleCategoryChange(tx.id, e.target.value)}
                          className="bg-transparent text-slate-700 dark:text-slate-300 font-medium hover:bg-slate-100 dark:hover:bg-slate-800 px-2.5 py-1.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all border-0 cursor-pointer"
                        >
                          {CATEGORIES.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                          ))}
                        </select>
                      </td>

                      {/* Account & Method */}
                      <td className="py-4.5 px-6">
                        <div className="font-semibold text-slate-700 dark:text-slate-300">{tx.account?.name || 'Cash'}</div>
                        <div className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider">{tx.paymentMode}</div>
                      </td>

                      {/* Tags */}
                      <td className="py-4.5 px-6">
                        {tx.tags ? (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 font-bold text-[9px]">
                            <Tag className="h-2.5 w-2.5" />
                            <span>{tx.tags}</span>
                          </span>
                        ) : (
                          <span className="text-slate-500">—</span>
                        )}
                      </td>

                      {/* Amount */}
                      <td className="py-4.5 px-6 text-right">
                        <div className={`font-bold text-sm ${tx.type === 'CREDIT' ? 'text-emerald-500' : 'text-slate-850 dark:text-slate-200'}`}>
                          {tx.type === 'CREDIT' ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN')}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-4.5 px-6 text-center">
                        <button
                          onClick={() => handleDelete(tx.id)}
                          className="p-2 rounded-lg text-slate-500 hover:text-rose-500 hover:bg-rose-500/10 transition-all"
                          title="Delete Transaction"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Add Transaction Modal Popup */}
        {modalOpen && (
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="w-full max-w-lg glass-panel border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto no-scrollbar animate-in fade-in zoom-in-95 duration-200">
              
              <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-800">
                <h3 className="font-bold text-lg">Log New Transaction</h3>
                <button
                  onClick={() => setModalOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {error && (
                <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center space-x-2 text-xs font-semibold">
                  <AlertCircle className="h-4 w-4" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleAddSubmit} className="space-y-4 text-xs font-semibold">
                <div className="grid grid-cols-2 gap-4">
                  
                  {/* Type */}
                  <div className="space-y-1.5">
                    <label className="text-slate-400">Flow Type</label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-850 outline-none text-slate-800 dark:text-slate-200"
                    >
                      <option value="DEBIT">Expense (Debit)</option>
                      <option value="CREDIT">Income (Credit)</option>
                    </select>
                  </div>

                  {/* Date */}
                  <div className="space-y-1.5">
                    <label className="text-slate-400">Transaction Date</label>
                    <input
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-850 outline-none text-slate-800 dark:text-slate-200"
                    />
                  </div>

                  {/* Merchant */}
                  <div className="col-span-2 space-y-1.5">
                    <label className="text-slate-400">Merchant / Payee</label>
                    <input
                      type="text"
                      placeholder="e.g. Starbucks, Zomato, Rent payment"
                      value={formData.merchant}
                      onChange={(e) => setFormData(prev => ({ ...prev, merchant: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-850 outline-none text-slate-800 dark:text-slate-200 placeholder-slate-500"
                    />
                  </div>

                  {/* Amount */}
                  <div className="space-y-1.5">
                    <label className="text-slate-400">Amount (INR)</label>
                    <input
                      type="number"
                      placeholder="₹ Amount"
                      value={formData.amount}
                      onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-850 outline-none text-slate-800 dark:text-slate-200 placeholder-slate-500"
                    />
                  </div>

                  {/* Category */}
                  <div className="space-y-1.5">
                    <label className="text-slate-400">Category</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-850 outline-none text-slate-800 dark:text-slate-200"
                    >
                      {CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  {/* Account */}
                  <div className="space-y-1.5">
                    <label className="text-slate-400">Financial Account</label>
                    <select
                      value={formData.accountId}
                      onChange={(e) => setFormData(prev => ({ ...prev, accountId: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-850 outline-none text-slate-800 dark:text-slate-200"
                    >
                      {accounts.map(acc => (
                        <option key={acc.id} value={acc.id}>{acc.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Payment Mode */}
                  <div className="space-y-1.5">
                    <label className="text-slate-400">Payment Mode</label>
                    <select
                      value={formData.paymentMode}
                      onChange={(e) => setFormData(prev => ({ ...prev, paymentMode: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-850 outline-none text-slate-800 dark:text-slate-200"
                    >
                      <option value="UPI">UPI</option>
                      <option value="CARD">Debit/Credit Card</option>
                      <option value="NETBANKING">Net Banking (NEFT/IMPS)</option>
                      <option value="ATM">ATM Withdrawal</option>
                      <option value="CASH">Cash</option>
                    </select>
                  </div>

                  {/* Tags */}
                  <div className="space-y-1.5">
                    <label className="text-slate-400">Tags (comma-separated)</label>
                    <input
                      type="text"
                      placeholder="e.g. Office, Vacation, Tax"
                      value={formData.tags}
                      onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-850 outline-none text-slate-800 dark:text-slate-200 placeholder-slate-500"
                    />
                  </div>

                  {/* Notes */}
                  <div className="space-y-1.5">
                    <label className="text-slate-400">Remarks / Notes</label>
                    <input
                      type="text"
                      placeholder="Add brief details"
                      value={formData.notes}
                      onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-850 outline-none text-slate-800 dark:text-slate-200 placeholder-slate-500"
                    />
                  </div>

                </div>

                <div className="pt-4 flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 dark:text-black text-white font-bold disabled:opacity-50"
                  >
                    {saving ? 'Creating...' : 'Log Transaction'}
                  </button>
                </div>
              </form>

            </div>
          </div>
        )}

      </div>
    </LayoutWrapper>
  );
}
