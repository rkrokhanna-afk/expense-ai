'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export type BrandType = 'ExpenseAI' | 'MoneyMind' | 'ExpenseFlow' | 'LedgerAI';
export type ThemeMode = 'light' | 'dark';

interface ThemeContextProps {
  brand: BrandType;
  themeMode: ThemeMode;
  setBrand: (brand: BrandType) => void;
  toggleTheme: () => void;
  brandColors: {
    primary: string;
    secondary: string;
    accent: string;
    bgGradient: string;
    glow: string;
    fontFamily: string;
  };
}

const ThemeContext = createContext<ThemeContextProps | undefined>(undefined);

export const BRANDS: Record<BrandType, {
  name: string;
  primary: string; // Tailwind class
  secondary: string;
  accent: string;
  bgGradient: string;
  glow: string;
  fontFamily: string;
  description: string;
}> = {
  ExpenseAI: {
    name: 'Expense AI',
    primary: 'from-violet-600 to-indigo-600',
    secondary: 'text-violet-500',
    accent: 'bg-violet-600 hover:bg-violet-700 text-white',
    bgGradient: 'from-violet-950 via-slate-900 to-black',
    glow: 'shadow-violet-500/20',
    fontFamily: 'font-sans',
    description: 'AI-First premium interface with deep indigo gradients and glassmorphic panels.',
  },
  MoneyMind: {
    name: 'MoneyMind',
    primary: 'from-emerald-500 to-teal-600',
    secondary: 'text-emerald-500',
    accent: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    bgGradient: 'from-teal-950 via-zinc-900 to-zinc-950',
    glow: 'shadow-emerald-500/20',
    fontFamily: 'font-sans',
    description: 'Google Pay & Wallet-inspired interface utilizing clean, bright green accents and functional spacing.',
  },
  ExpenseFlow: {
    name: 'ExpenseFlow',
    primary: 'from-zinc-400 to-zinc-700',
    secondary: 'text-zinc-400',
    accent: 'bg-zinc-800 hover:bg-zinc-900 text-white dark:bg-zinc-100 dark:hover:bg-zinc-200 dark:text-black',
    bgGradient: 'from-zinc-900 via-neutral-900 to-stone-950',
    glow: 'shadow-zinc-500/10',
    fontFamily: 'font-sans',
    description: 'Apple Human Interface design style featuring metallic tones, crisp typography, and high contrast.',
  },
  LedgerAI: {
    name: 'Ledger AI',
    primary: 'from-neutral-800 to-neutral-950 dark:from-neutral-100 dark:to-neutral-300',
    secondary: 'text-neutral-600 dark:text-neutral-400',
    accent: 'bg-black hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-200 dark:text-black border border-neutral-300 dark:border-neutral-700',
    bgGradient: 'from-neutral-100 to-white dark:from-neutral-900 dark:to-neutral-950',
    glow: 'shadow-neutral-500/5',
    fontFamily: 'font-mono',
    description: 'Notion-like minimalist layout. Ultra-clean typography, fine lines, zero clutter, code block styles.',
  },
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [brand, setBrandState] = useState<BrandType>('ExpenseAI');
  const [themeMode, setThemeMode] = useState<ThemeMode>('dark');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Sync with localStorage on client load
    const savedBrand = localStorage.getItem('expense-ai-brand') as BrandType;
    const savedTheme = localStorage.getItem('expense-ai-theme') as ThemeMode;
    if (savedBrand && BRANDS[savedBrand]) setBrandState(savedBrand);
    if (savedTheme) setThemeMode(savedTheme);
    setMounted(true);
  }, []);

  const setBrand = (newBrand: BrandType) => {
    setBrandState(newBrand);
    localStorage.setItem('expense-ai-brand', newBrand);
  };

  const toggleTheme = () => {
    const newTheme = themeMode === 'light' ? 'dark' : 'light';
    setThemeMode(newTheme);
    localStorage.setItem('expense-ai-theme', newTheme);
  };

  useEffect(() => {
    if (!mounted) return;
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(themeMode);
  }, [themeMode, mounted]);

  const brandColors = {
    primary: BRANDS[brand].primary,
    secondary: BRANDS[brand].secondary,
    accent: BRANDS[brand].accent,
    bgGradient: BRANDS[brand].bgGradient,
    glow: BRANDS[brand].glow,
    fontFamily: BRANDS[brand].fontFamily,
  };

  return (
    <ThemeContext.Provider value={{ brand, themeMode, setBrand, toggleTheme, brandColors }}>
      <div className={mounted ? "" : "opacity-0"}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
};

export const useThemeContext = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useThemeContext must be used within a ThemeProvider');
  }
  return context;
};
