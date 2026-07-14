'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/navigation';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  ReceiptText,
  TrendingUp,
  Wallet,
  Target,
  BookmarkCheck,
  Bot,
  Upload,
  Settings,
  Bell,
  Sun,
  Moon,
  Menu,
  X,
  CreditCard,
  Zap
} from 'lucide-react';
import { useThemeContext, BRANDS } from '@/context/ThemeContext';

interface LayoutWrapperProps {
  children: React.ReactNode;
}

export const LayoutWrapper: React.FC<LayoutWrapperProps> = ({ children }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { brand, themeMode, toggleTheme, brandColors } = useThemeContext();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [activeAlerts, setActiveAlerts] = useState<string[]>([]);

  // Sample static alerts to populate notification bell
  useEffect(() => {
    setActiveAlerts([
      "You have spent 83% of your Food & Coffee budget.",
      "Cult.fit Gym subscription renewal (₹1,500) due tomorrow.",
      "Salary credited! Emergency fund is 60% complete.",
      "Amazon spending doubled compared to last week."
    ]);
  }, []);

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Transactions', path: '/transactions', icon: ReceiptText },
    { name: 'Analytics', path: '/analytics', icon: TrendingUp },
    { name: 'Budgets', path: '/budget', icon: Wallet },
    { name: 'Savings Goals', path: '/goals', icon: Target },
    { name: 'Subscriptions', path: '/subscriptions', icon: BookmarkCheck },
    { name: 'AI Assistant', path: '/assistant', icon: Bot, highlight: true },
    { name: 'Import Statements', path: '/import', icon: Upload },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  const handleNavClick = (path: string) => {
    setMobileMenuOpen(false);
    router.push(path);
  };

  const getBrandDisplayName = () => {
    return BRANDS[brand].name;
  };

  return (
    <div className={`min-h-screen flex flex-col md:flex-row bg-slate-50 dark:bg-[#070b13] text-slate-900 dark:text-slate-100 transition-colors duration-300 ${BRANDS[brand].fontFamily}`}>
      
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 glass-panel border-r border-slate-200 dark:border-slate-800 p-6 space-y-6 shrink-0 h-screen sticky top-0">
        
        {/* Brand Logo & Name */}
        <div className="flex items-center space-x-3 px-2 py-4">
          <div className={`p-2.5 rounded-xl bg-gradient-to-tr ${brandColors.primary} text-white shadow-md ${brandColors.glow} flex items-center justify-center`}>
            <Zap className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-slate-950 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
              {getBrandDisplayName()}
            </h1>
            <span className="text-[10px] text-slate-500 font-medium tracking-widest uppercase">
              Google PM Quality
            </span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => handleNavClick(item.path)}
                className={`w-full flex items-center space-x-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group relative ${
                  isActive
                    ? `bg-gradient-to-r ${brandColors.primary} text-white shadow-md ${brandColors.glow}`
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className={`h-4.5 w-4.5 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200'}`} />
                <span>{item.name}</span>
                {item.highlight && !isActive && (
                  <span className="absolute right-3.5 flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* User Card & Controls at bottom */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between px-2">
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400"
              title="Toggle Light/Dark Mode"
            >
              {themeMode === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center space-x-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Syncing</span>
            </span>
          </div>

          <div className="flex items-center space-x-3 p-2 rounded-xl bg-slate-100/50 dark:bg-slate-900/40">
            <div className="h-9 w-9 rounded-full bg-slate-300 dark:bg-slate-700 flex items-center justify-center font-bold text-sm text-slate-700 dark:text-slate-300">
              RS
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">Rohit Sharma</p>
              <p className="text-[10px] text-slate-500 truncate">Staff PM @ Google</p>
            </div>
          </div>
        </div>

      </aside>

      {/* Mobile Header Bar */}
      <header className="md:hidden flex items-center justify-between px-6 py-4 glass-panel border-b border-slate-200 dark:border-slate-800 sticky top-0 z-40">
        <div className="flex items-center space-x-2.5">
          <div className={`p-2 rounded-lg bg-gradient-to-tr ${brandColors.primary} text-white`}>
            <Zap className="h-4.5 w-4.5" />
          </div>
          <span className="font-bold text-lg tracking-tight">{getBrandDisplayName()}</span>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="p-2 rounded-lg text-slate-500 dark:text-slate-400 relative"
          >
            <Bell className="h-5 w-5" />
            {activeAlerts.length > 0 && (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500"></span>
            )}
          </button>
          
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-slate-500 dark:text-slate-400"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 top-[60px] bg-slate-900/40 backdrop-blur-sm z-55 flex flex-col">
          <div className="glass-panel border-b border-slate-200 dark:border-slate-800 p-6 flex flex-col space-y-4 max-h-[85vh] overflow-y-auto">
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.path;
                return (
                  <button
                    key={item.path}
                    onClick={() => handleNavClick(item.path)}
                    className={`w-full flex items-center space-x-4 px-4 py-3.5 rounded-xl text-sm font-semibold transition-all ${
                      isActive
                        ? `bg-gradient-to-r ${brandColors.primary} text-white`
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{item.name}</span>
                  </button>
                );
              })}
            </nav>
            
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <button
                onClick={toggleTheme}
                className="flex items-center space-x-3 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-sm font-semibold"
              >
                {themeMode === 'light' ? (
                  <>
                    <Moon className="h-4.5 w-4.5" />
                    <span>Dark Mode</span>
                  </>
                ) : (
                  <>
                    <Sun className="h-4.5 w-4.5" />
                    <span>Light Mode</span>
                  </>
                )}
              </button>
              <div className="flex items-center space-x-2">
                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <span className="text-xs text-slate-500 font-semibold">Live Database Link</span>
              </div>
            </div>
          </div>
          <div className="flex-1" onClick={() => setMobileMenuOpen(false)}></div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 relative overflow-x-hidden pb-16 md:pb-0 h-screen overflow-y-auto">
        {/* Desktop Header bar */}
        <header className="hidden md:flex items-center justify-between px-8 py-5 border-b border-slate-200/60 dark:border-slate-800/40 shrink-0 bg-white/10 dark:bg-black/10 backdrop-blur-sm z-30">
          <div>
            <h2 className="text-sm text-slate-500 dark:text-slate-400 font-medium">Welcome back,</h2>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">Rohit Sharma</h3>
          </div>

          <div className="flex items-center space-x-4">
            {/* Quick Sync */}
            <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center space-x-1.5 border border-emerald-500/20">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>All accounts up to date</span>
            </span>

            {/* Notification Pane */}
            <div className="relative">
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 relative"
              >
                <Bell className="h-4 w-4" />
                {activeAlerts.length > 0 && (
                  <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-rose-500"></span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-3 w-80 glass-panel border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xl z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-200 dark:border-slate-800">
                    <span className="font-bold text-sm">Smart Alerts</span>
                    <button
                      onClick={() => setActiveAlerts([])}
                      className="text-[10px] text-slate-500 hover:text-slate-800 dark:hover:text-white font-semibold uppercase"
                    >
                      Clear All
                    </button>
                  </div>
                  <div className="space-y-3 max-h-60 overflow-y-auto no-scrollbar">
                    {activeAlerts.length === 0 ? (
                      <p className="text-xs text-slate-500 text-center py-4">No active budget alerts.</p>
                    ) : (
                      activeAlerts.map((alert, index) => (
                        <div key={index} className="flex items-start space-x-2.5 text-xs p-2 rounded-lg bg-slate-100/50 dark:bg-slate-900/30">
                          <span className="text-amber-500 font-bold">●</span>
                          <span className="text-slate-600 dark:text-slate-300 font-medium leading-normal">{alert}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
            
            {/* Quick AI Help */}
            <button
              onClick={() => router.push('/assistant')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r ${brandColors.primary} text-white shadow-md ${brandColors.glow}`}
            >
              <Bot className="h-4 w-4" />
              <span>Ask MoneyMind</span>
            </button>
          </div>
        </header>

        {/* Content Children */}
        <div className="flex-1 p-6 md:p-8">
          {children}
        </div>
      </main>

      {/* Mobile-first bottom tab bar */}
      <footer className="md:hidden fixed bottom-0 left-0 right-0 h-16 glass-panel border-t border-slate-200 dark:border-slate-800 flex items-center justify-around px-4 z-40 bg-white/90 dark:bg-black/90">
        {[
          { name: 'Home', path: '/dashboard', icon: LayoutDashboard },
          { name: 'Ledger', path: '/transactions', icon: ReceiptText },
          { name: 'AI Chat', path: '/assistant', icon: Bot, isCenter: true },
          { name: 'Upload', path: '/import', icon: Upload },
          { name: 'Settings', path: '/settings', icon: Settings },
        ].map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => handleNavClick(item.path)}
              className={`flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all ${
                item.isCenter 
                  ? `bg-gradient-to-tr ${brandColors.primary} text-white shadow-md ${brandColors.glow} -translate-y-2.5 w-11 h-11` 
                  : isActive 
                    ? 'text-indigo-500' 
                    : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className={item.isCenter ? "h-5 w-5" : "h-5 w-5"} />
              {!item.isCenter && <span className="text-[9px] font-semibold mt-0.5">{item.name}</span>}
            </button>
          );
        })}
      </footer>

    </div>
  );
};

export default LayoutWrapper;
