'use client';

import React, { useState, useEffect } from 'react';
import LayoutWrapper from '@/components/ui/layout-wrapper';
import Card from '@/components/ui/card';
import { Upload, MessageSquare, AlertCircle, CheckCircle2, Copy, FileSpreadsheet } from 'lucide-react';

const SAMPLE_CSV = `Date,Narration,Withdrawal,Deposit,Balance
01-07-2026,GOOGLE INDIA SALARY,,150000.00,150000.00
03-07-2026,AMAZON MARKETPLACE,1299.00,,148701.00
04-07-2026,STARBUCKS COFFEE,380.00,,148321.00
10-07-2026,MAKEMYTRIP FLIGHTS,8500.00,,139821.00
12-07-2026,RENT LANDLORD UPI,25000.00,,114821.00`;

const SAMPLE_SMS = "Alert: Rs.420.00 spent on ICICI Bank Card ending 9876 at swiggy on 12-Jul. Txn ID: 984852.";

export default function ImportStatements() {
  const [accounts, setAccounts] = useState<any[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [importType, setImportType] = useState<'STATEMENT_CSV' | 'STATEMENT_PDF' | 'SMS'>('STATEMENT_CSV');
  const [content, setContent] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [importedTxCount, setImportedTxCount] = useState(0);

  useEffect(() => {
    async function loadAccounts() {
      try {
        const res = await fetch('/api/accounts');
        const data = await res.json();
        setAccounts(data);
        if (data.length > 0) {
          setSelectedAccountId(data[0].id);
        }
      } catch (err) {
        console.error(err);
      }
    }
    loadAccounts();
  }, []);

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      setError('Please provide file data or SMS text content to process.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await fetch('/api/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          importType,
          content,
          accountId: importType !== 'SMS' ? selectedAccountId : undefined
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Import processing encountered an issue.');
      }

      if (importType === 'SMS') {
        setSuccess(`SMS log parsed successfully! Created transaction: "${data.transaction.merchant}" for ₹${data.transaction.amount}.`);
        setImportedTxCount(1);
      } else {
        setSuccess(`Statement import finished! Parsed ${data.parsedCount} rows, added ${data.importedCount} new transactions (skipped duplicates).`);
        setImportedTxCount(data.importedCount);
      }
      
      setContent('');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadSampleData = () => {
    if (importType === 'STATEMENT_CSV') {
      setContent(SAMPLE_CSV);
    } else if (importType === 'STATEMENT_PDF') {
      setContent("14-Jul-2026 SWIGGY DELIVERY Rs 620.00 DR\n10-Jul-2026 ADANI ELECTRICITY Rs 4850.00 DR");
    } else {
      setContent(SAMPLE_SMS);
    }
    setError('');
  };

  return (
    <LayoutWrapper>
      <div className="space-y-8">
        
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100 font-sans">Statement Ingestion</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Upload records, paste raw banking SMS logs, and ingest credit/debit histories.</p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center space-x-2 text-xs font-semibold max-w-2xl">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center space-x-2 text-xs font-semibold max-w-2xl">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Form Panel */}
          <Card className="lg:col-span-2 space-y-6">
            <h3 className="font-bold text-base border-b border-slate-200/60 dark:border-slate-800/40 pb-3">
              Ingestion Source Config
            </h3>

            <form onSubmit={handleImport} className="space-y-4 text-xs font-semibold">
              
              {/* Selector */}
              <div className="space-y-1.5">
                <label className="text-slate-400">Import Method</label>
                <div className="flex gap-2">
                  {[
                    { label: 'CSV Statement', value: 'STATEMENT_CSV' },
                    { label: 'PDF Text Extraction', value: 'STATEMENT_PDF' },
                    { label: 'SMS Bank Alert', value: 'SMS' }
                  ].map(tab => (
                    <button
                      key={tab.value}
                      type="button"
                      onClick={() => { setImportType(tab.value as any); setContent(''); setError(''); }}
                      className={`px-4 py-2.5 rounded-xl border transition-all ${
                        importType === tab.value
                          ? 'bg-slate-900 border-slate-900 text-white dark:bg-white dark:border-white dark:text-black'
                          : 'bg-slate-100/50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-500'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Account selector (for statement imports) */}
              {importType !== 'SMS' && (
                <div className="space-y-1.5">
                  <label className="text-slate-400 font-bold">Select Target Account</label>
                  <select
                    value={selectedAccountId}
                    onChange={(e) => setSelectedAccountId(e.target.value)}
                    className="w-full max-w-sm px-3.5 py-2.5 rounded-xl bg-slate-100/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-850 outline-none text-slate-700 dark:text-slate-200"
                  >
                    {accounts.map(acc => (
                      <option key={acc.id} value={acc.id}>{acc.name} (Bal: ₹{acc.balance.toLocaleString('en-IN')})</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Main Content Area */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-slate-400">Raw Data Content Input</label>
                  <button
                    type="button"
                    onClick={loadSampleData}
                    className="text-[10px] text-indigo-500 hover:text-indigo-600 font-bold flex items-center space-x-1 border border-indigo-500/10 px-2 py-0.5 rounded"
                  >
                    <Copy className="h-3 w-3" />
                    <span>Load Demo Sample</span>
                  </button>
                </div>
                <textarea
                  rows={8}
                  placeholder={
                    importType === 'SMS'
                      ? "Paste bank transactional SMS alert message here..."
                      : "Paste CSV lines or text-extracted statement contents here..."
                  }
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full p-4 rounded-2xl bg-slate-100/60 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-850 outline-none font-mono text-xs text-slate-800 dark:text-white placeholder-slate-500 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all leading-normal"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-2xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 dark:text-black text-white font-bold transition-all shadow-md flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <span className="h-5 w-5 border-2 border-white/20 border-t-white dark:border-black/20 dark:border-t-black rounded-full animate-spin"></span>
                ) : (
                  <>
                    <Upload className="h-4.5 w-4.5" />
                    <span>Process Ingestion</span>
                  </>
                )}
              </button>

            </form>
          </Card>

          {/* Guidelines Sidebar */}
          <div className="space-y-6">
            <Card>
              <h3 className="font-bold text-base mb-3">Ingestion Guide</h3>
              <ul className="space-y-3 text-xs text-slate-500 leading-relaxed font-semibold">
                <li className="flex items-start space-x-2">
                  <span className="text-indigo-500 mt-0.5">•</span>
                  <span><strong>Heuristic Cleaning:</strong> Merchant names like "Starbucks Coffee Mumbai" or "AMZN India" are merged and cleaned automatically.</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-indigo-500 mt-0.5">•</span>
                  <span><strong>AI Mapping:</strong> Transactions are run through categorizers to map them to dining, travel, rent, utilities, or shopping automatically.</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-indigo-500 mt-0.5">•</span>
                  <span><strong>Deduplication Guard:</strong> Duplicate entries with matching date, amount, and payee are identified and ignored.</span>
                </li>
              </ul>
            </Card>

            <Card className="bg-indigo-500/5 border-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <h4 className="font-bold text-xs uppercase tracking-wider mb-2 flex items-center space-x-1.5">
                <FileSpreadsheet className="h-4 w-4" />
                <span>Format Templates</span>
              </h4>
              <p className="text-[10px] leading-relaxed leading-normal font-semibold">
                <strong>Standard CSV headers:</strong> Date, Narration, Withdrawal, Deposit, Balance.
                <br /><br />
                <strong>Standard SMS pattern:</strong> "Spent Rs.420.00 on ICICI card... ending 9876 at swiggy."
              </p>
            </Card>
          </div>

        </div>

      </div>
    </LayoutWrapper>
  );
}
