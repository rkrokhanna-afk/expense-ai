'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useThemeContext, BRANDS } from '@/context/ThemeContext';
import { Zap, ChevronLeft, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function Login() {
  const router = useRouter();
  const { brand, brandColors } = useThemeContext();
  const [step, setStep] = useState<1 | 2>(1);
  const [contact, setContact] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [timer, setTimer] = useState(59);

  // Focus helper for OTP inputs
  const handleOtpChange = (element: HTMLInputElement, index: number) => {
    if (isNaN(Number(element.value))) return;
    
    const newOtp = [...otp];
    newOtp[index] = element.value;
    setOtp(newOtp);

    // Focus next input
    if (element.value !== '' && index < 5) {
      const nextInput = element.nextElementSibling as HTMLInputElement;
      if (nextInput) nextInput.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Backspace' && otp[index] === '' && index > 0) {
      const prevInput = (e.target as HTMLInputElement).previousElementSibling as HTMLInputElement;
      if (prevInput) {
        prevInput.focus();
        const newOtp = [...otp];
        newOtp[index - 1] = '';
        setOtp(newOtp);
      }
    }
  };

  // OTP Countdown timer
  useEffect(() => {
    if (step === 2 && timer > 0) {
      const interval = setInterval(() => setTimer(timer - 1), 1000);
      return () => clearInterval(interval);
    }
  }, [step, timer]);

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contact) {
      setError('Please enter a phone number or email');
      return;
    }
    setError('');
    setLoading(true);
    
    // Simulate API delay
    setTimeout(() => {
      setLoading(false);
      setStep(2);
      setTimer(59);
    }, 1200);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const otpCode = otp.join('');
    if (otpCode.length < 6) {
      setError('Please enter all 6 digits');
      return;
    }
    
    setError('');
    setLoading(true);

    // Simulate OTP Verification
    setTimeout(() => {
      setLoading(false);
      if (otpCode === '123456') {
        router.push('/dashboard');
      } else {
        setError('Invalid verification code. Enter "123456" for demo.');
      }
    }, 1500);
  };

  return (
    <div className={`min-h-screen flex items-center justify-center bg-gradient-to-b ${BRANDS[brand].bgGradient} text-slate-100 p-6`}>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-500/5 via-transparent to-transparent -z-10"></div>

      <div className="w-full max-w-md glass-panel rounded-3xl p-8 space-y-6 shadow-2xl relative border border-slate-800/60">
        
        {/* Back button */}
        {step === 2 && (
          <button
            onClick={() => { setStep(1); setError(''); }}
            className="absolute top-6 left-6 p-2 rounded-xl bg-slate-900/40 border border-slate-800 text-slate-400 hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        )}

        {/* Brand Header */}
        <div className="flex flex-col items-center space-y-2 text-center pt-2">
          <div className={`p-3 rounded-2xl bg-gradient-to-tr ${brandColors.primary} text-white shadow-lg`}>
            <Zap className="h-6 w-6" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white">{BRANDS[brand].name}</h2>
          <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
            Secure OTP Access
          </p>
        </div>

        {step === 1 ? (
          /* Step 1: Input Contact details */
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                Mobile Number or Email
              </label>
              <input
                type="text"
                placeholder="e.g. +91 98765 43210 or rohit@example.com"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                className="w-full px-4 py-3.5 rounded-xl bg-slate-905 bg-slate-900/60 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-white placeholder-slate-600 outline-none text-sm transition-all"
                disabled={loading}
              />
            </div>

            {error && <p className="text-xs font-semibold text-rose-500">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className={`w-full flex items-center justify-center space-x-2 py-3.5 rounded-xl text-sm font-bold bg-gradient-to-r ${brandColors.primary} text-white transition-all shadow-md ${brandColors.glow} disabled:opacity-50`}
            >
              {loading ? (
                <span className="h-5 w-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
              ) : (
                <>
                  <span>Send verification code</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
            
            <p className="text-[10px] text-slate-500 text-center leading-normal">
              By signing in, you agree to secure account access and consent to banking alert parsing.
            </p>
          </form>
        ) : (
          /* Step 2: Input OTP Verification */
          <form onSubmit={handleVerifyOtp} className="space-y-6">
            <div className="space-y-2 text-center">
              <p className="text-sm text-slate-400">
                Enter the 6-digit code sent to
              </p>
              <p className="text-xs font-bold text-slate-200 truncate">{contact}</p>
              <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 inline-block font-semibold mt-1">
                Demo Code: 123456
              </div>
            </div>

            {/* OTP Input Grid */}
            <div className="flex justify-between gap-2 max-w-xs mx-auto">
              {otp.map((digit, idx) => (
                <input
                  key={idx}
                  type="text"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(e.target, idx)}
                  onKeyDown={(e) => handleKeyDown(e, idx)}
                  className="w-12 h-14 text-center rounded-xl bg-slate-900/60 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-lg font-bold text-white outline-none transition-all"
                  disabled={loading}
                />
              ))}
            </div>

            {error && <p className="text-xs font-semibold text-rose-500 text-center">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className={`w-full flex items-center justify-center py-3.5 rounded-xl text-sm font-bold bg-gradient-to-r ${brandColors.primary} text-white transition-all shadow-md ${brandColors.glow} disabled:opacity-50`}
            >
              {loading ? (
                <span className="h-5 w-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
              ) : (
                <span>Verify OTP & Sign In</span>
              )}
            </button>

            <div className="flex justify-between items-center text-xs text-slate-500 px-1 pt-2">
              <span>Didn't receive OTP?</span>
              {timer > 0 ? (
                <span className="font-semibold text-slate-400">Resend in {timer}s</span>
              ) : (
                <button
                  type="button"
                  onClick={() => { setTimer(59); setError(''); }}
                  className="font-bold text-indigo-400 hover:text-indigo-300"
                >
                  Resend code
                </button>
              )}
            </div>
          </form>
        )}

      </div>
    </div>
  );
}
