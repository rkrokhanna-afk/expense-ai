'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useThemeContext, BRANDS, BrandType } from '@/context/ThemeContext';
import { Zap, ShieldCheck, Sparkles, MoveRight } from 'lucide-react';

export default function Home() {
  const router = useRouter();
  const { brand, setBrand, brandColors } = useThemeContext();

  const handleStart = () => {
    router.push('/login');
  };

  return (
    <div className={`min-h-screen flex flex-col justify-between bg-gradient-to-b ${BRANDS[brand].bgGradient} text-slate-100 transition-all duration-500 overflow-hidden relative p-8`}>
      
      {/* Background Decorative Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-indigo-500/10 blur-3xl animate-pulse-glow -z-10"></div>

      {/* Header */}
      <header className="flex justify-between items-center max-w-5xl mx-auto w-full pt-4 shrink-0">
        <div className="flex items-center space-x-3">
          <div className={`p-2.5 rounded-xl bg-gradient-to-tr ${brandColors.primary} text-white shadow-md`}>
            <Zap className="h-5 w-5" />
          </div>
          <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            {BRANDS[brand].name}
          </span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider bg-slate-800/60 px-3 py-1 rounded-full border border-slate-700/50 flex items-center space-x-1">
            <ShieldCheck className="h-3 w-3 text-emerald-400" />
            <span>Bank-Grade Encryption</span>
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center text-center max-w-3xl mx-auto py-12 space-y-8 shrink-0">
        
        {/* Sparkle badge */}
        <div className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-slate-800/40 border border-slate-700/60 text-xs text-indigo-300">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Next-Generation Personal Finance</span>
        </div>

        {/* Hero Headline */}
        <h2 className="text-4xl md:text-6xl font-bold tracking-tight leading-[1.1] text-white">
          Your Money, <br />
          <span className={`bg-gradient-to-r ${brandColors.primary} bg-clip-text text-transparent`}>
            Understood by AI.
          </span>
        </h2>

        {/* Sub-headline */}
        <p className="text-slate-400 text-sm md:text-base max-w-xl leading-relaxed">
          Zero manual inputs. Import statement files, connect banking alerts, and talk to your money. Experience a personal ledger crafted to Google PM standards.
        </p>

        {/* Brand Theme Selector */}
        <div className="w-full max-w-xl p-6 rounded-2xl bg-slate-900/30 border border-slate-800/40 backdrop-blur-md space-y-4">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest text-left">
            Choose branding identity
          </p>
          <div className="grid grid-cols-2 gap-3">
            {(Object.keys(BRANDS) as BrandType[]).map((key) => {
              const b = BRANDS[key];
              const isSelected = brand === key;
              return (
                <button
                  key={key}
                  onClick={() => setBrand(key)}
                  className={`p-4 rounded-xl text-left border transition-all ${
                    isSelected
                      ? `bg-slate-800/80 border-indigo-500/50 shadow-md`
                      : 'bg-slate-900/40 border-slate-800 hover:border-slate-700 hover:bg-slate-800/30'
                  }`}
                >
                  <p className="text-sm font-bold text-white">{b.name}</p>
                  <p className="text-[10px] text-slate-500 mt-1 line-clamp-2 leading-normal">
                    {b.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* CTA Button */}
        <div className="pt-2">
          <button
            onClick={handleStart}
            className={`flex items-center space-x-2.5 px-8 py-4 rounded-full text-sm font-bold bg-gradient-to-r ${brandColors.primary} hover:scale-102 hover:shadow-lg transition-all duration-300 text-white ${brandColors.glow}`}
          >
            <span>Launch Workspace</span>
            <MoveRight className="h-4.5 w-4.5" />
          </button>
        </div>

      </main>

      {/* Footer */}
      <footer className="text-center text-[10px] text-slate-500 max-w-5xl mx-auto w-full pt-8 shrink-0">
        <p>© 2026 ExpenseAI Inc. Powered by Gemini Flash models. Built with Next.js, Prisma and SQLite.</p>
      </footer>

    </div>
  );
}
