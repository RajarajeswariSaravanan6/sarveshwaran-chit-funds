import React, { useState, useMemo, useRef } from 'react';
import {
  RefreshCw,
  CheckCircle2,
  X,
  Lock,
  ChevronDown,
  ShieldCheck,
} from 'lucide-react';
import { BrandMark } from './BrandMark';
import { Language, UserProfile, UserRole } from '../types/chit';
import { generateCaptchaCode, getInitials } from '../utils/formatters';
import { DEFAULT_ADMIN_USER, DEFAULT_CLIENT_USER } from '../data/seedData';

interface AuthModalProps {
  isOpen: boolean;
  lang: Language;
  initialMode?: 'signin' | 'signup';
  onClose: () => void;
  onAuthenticated: (user: UserProfile) => void;
}

export const AuthPage: React.FC<AuthModalProps> = ({
  isOpen,
  lang,
  initialMode = 'signin',
  onClose,
  onAuthenticated,
}) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [isSignUp, setIsSignUp] = useState(initialMode === 'signup');
  const [method, setMethod] = useState<'email' | 'phone'>('email');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('karthikeyan@example.com');
  const [phone, setPhone] = useState('9840123456');
  const [password, setPassword] = useState('Sarvesh@2026');
  const [showPassword, setShowPassword] = useState(false);

  // OTP state
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  // CAPTCHA + optional 2FA
  const [captchaCode, setCaptchaCode] = useState(() => generateCaptchaCode(5));
  const [captchaInput, setCaptchaInput] = useState('');
  const [enable2FA, setEnable2FA] = useState(false);
  const [totpCode, setTotpCode] = useState('');

  // Forgot password & Google account switcher states
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotDone, setForgotDone] = useState(false);
  const [googleChooser, setGoogleChooser] = useState(false);
  const [error, setError] = useState('');

  const captchaChars = useMemo(() => captchaCode.split(''), [captchaCode]);

  if (!isOpen) return null;

  const refreshCaptcha = () => {
    setCaptchaCode(generateCaptchaCode(5));
    setCaptchaInput('');
  };

  const resetToStepOne = () => {
    setStep(1);
    setForgotMode(false);
    setForgotDone(false);
    setGoogleChooser(false);
    setError('');
  };

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (method === 'email') {
      if (!email.trim().includes('@')) {
        setError(lang === 'ta' ? 'சரியான மின்னஞ்சலை உள்ளிடவும்.' : 'Enter a valid email address.');
        return;
      }
    } else {
      const cleaned = phone.replace(/\D/g, '');
      if (cleaned.length !== 10) {
        setError(lang === 'ta' ? '10 இலக்க மொபைல் எண்ணை உள்ளிடவும்.' : 'Enter a valid 10-digit mobile number.');
        return;
      }
      const code = String(Math.floor(100000 + Math.random() * 900000));
      setGeneratedOtp(code);
      setOtpDigits(['', '', '', '', '', '']);
      setTimeout(() => otpRefs.current[0]?.focus(), 120);
    }
    refreshCaptcha();
    setStep(2);
  };

  const handleOtpChange = (idx: number, val: string) => {
    const digit = val.replace(/\D/g, '').slice(-1);
    const next = [...otpDigits];
    next[idx] = digit;
    setOtpDigits(next);
    if (digit && idx < 5) otpRefs.current[idx + 1]?.focus();
  };

  const handleOtpKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    }
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isSignUp && !fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }

    if (method === 'phone') {
      const entered = otpDigits.join('');
      if (entered.length !== 6 || entered !== generatedOtp) {
        setError(`Incorrect OTP. Demo code: ${generatedOtp}`);
        return;
      }
    } else if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (captchaInput.trim().toUpperCase() !== captchaCode.toUpperCase()) {
      setError('CAPTCHA code does not match. Please try again.');
      refreshCaptcha();
      return;
    }

    if (enable2FA && totpCode.trim().length < 6) {
      setError('Enter any 6-digit authenticator code to confirm 2FA.');
      return;
    }

    onAuthenticated({
      ...DEFAULT_CLIENT_USER,
      name: isSignUp && fullName.trim() ? fullName.trim() : DEFAULT_CLIENT_USER.name,
      email: method === 'email' ? email.trim() : DEFAULT_CLIENT_USER.email,
      phone: method === 'phone' ? phone.replace(/\D/g, '') : DEFAULT_CLIENT_USER.phone,
    });
  };

  const handleDemoLogin = (role: UserRole) => {
    onAuthenticated(role === 'admin' ? DEFAULT_ADMIN_USER : DEFAULT_CLIENT_USER);
  };

  const identifierDisplay = method === 'email' ? email : `+91 ${phone}`;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-3xl bg-white rounded-2xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2 animate-fade-slide-up">
        {/* Top-Right Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close login modal"
          className="absolute top-3.5 right-3.5 z-20 p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left Half: Solid #00B386 Emerald Brand Panel */}
        <aside className="hidden md:flex flex-col justify-between bg-[#00B386] text-white p-9 relative overflow-hidden">
          {/* Subtle geometric line art */}
          <svg
            className="absolute inset-0 w-full h-full opacity-18 pointer-events-none"
            viewBox="0 0 360 500"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="310" cy="70" r="120" stroke="#FFFFFF" strokeWidth="1.2" />
            <circle cx="310" cy="70" r="80" stroke="#FFFFFF" strokeWidth="1" />
            <path d="M-20 430 L120 350 L210 385 L380 270" stroke="#FFFFFF" strokeWidth="2" />
            <circle cx="120" cy="350" r="5" fill="#FBBF24" />
            <circle cx="210" cy="385" r="4" fill="#FFFFFF" />
            <circle cx="320" cy="310" r="6" fill="#FBBF24" />
          </svg>

          <div className="relative z-10 flex items-center gap-2.5">
            <BrandMark size={34} variant="light" />
            <span className="font-display font-bold text-base tracking-tight">
              Sarveswaran Chit Funds
            </span>
          </div>

          <div className="relative z-10 space-y-3">
            <h2 className="font-display text-3xl font-bold leading-tight text-balance">
              {lang === 'ta'
                ? 'எளிமையான, வெளிப்படையான சீட்டு சேமிப்பு'
                : 'Simple, Transparent Chit Savings'}
            </h2>
            <p className="text-sm text-emerald-50/90 leading-relaxed">
              {lang === 'ta'
                ? '12 மாத வெளிப்படையான தவணைகள், உடனடி டிஜிட்டல் ரசீதுகள் மற்றும் 5 மொழி குரல் உதவியாளர்.'
                : 'Verified 12-month schedules, flexible payment cycles, and instant digital receipts.'}
            </p>
          </div>

          <div className="relative z-10 h-1 w-14 rounded-full bg-[#FBBF24]" />
        </aside>

        {/* Right Half: Google-Style Multi-Step Security Flow (Zero Scrolling) */}
        <section className="p-7 sm:p-8 flex flex-col justify-between min-h-[470px]">
          {googleChooser ? (
            <div className="flex flex-col justify-between h-full animate-fade-slide-up">
              <div>
                <h3 className="font-display text-xl font-bold text-slate-800">
                  Choose an account
                </h3>
                <p className="text-xs text-slate-500 mt-1 mb-5">
                  to continue to Sarveswaran Chit Funds
                </p>
                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => handleDemoLogin('client')}
                    className="w-full flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:border-[#00B386] hover:bg-slate-50 text-left cursor-pointer transition-colors"
                  >
                    <div className="w-9 h-9 rounded-full bg-[#047857] text-white text-xs font-bold flex items-center justify-center shrink-0">
                      KS
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {DEFAULT_CLIENT_USER.name}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {DEFAULT_CLIENT_USER.email} · Client
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDemoLogin('admin')}
                    className="w-full flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:border-[#D97706] hover:bg-amber-50/40 text-left cursor-pointer transition-colors"
                  >
                    <div className="w-9 h-9 rounded-full bg-[#D97706] text-white text-xs font-bold flex items-center justify-center shrink-0">
                      SN
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {DEFAULT_ADMIN_USER.name}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {DEFAULT_ADMIN_USER.email} · Admin
                      </p>
                    </div>
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setGoogleChooser(false)}
                className="text-xs font-semibold text-[#047857] hover:underline self-start cursor-pointer"
              >
                ← Back to sign in
              </button>
            </div>
          ) : step === 1 ? (
            /* STEP 1: Account Identifier */
            <div className="flex flex-col justify-between h-full animate-fade-slide-up">
              <div>
                <h3 className="font-display text-[22px] font-bold text-slate-800 pr-6 leading-snug">
                  {isSignUp
                    ? lang === 'ta'
                      ? 'புதிய கணக்கைத் தொடங்கு'
                      : 'Create your account'
                    : lang === 'ta'
                    ? 'சர்வேஸ்வரன் சிட் ஃபண்ட்ஸில் வரவேற்கிறோம்'
                    : 'Welcome to Sarveswaran Chit Funds'}
                </h3>

                {/* Continue with Google */}
                <button
                  type="button"
                  onClick={() => setGoogleChooser(true)}
                  className="mt-5 w-full flex items-center justify-center gap-2.5 py-2.5 px-4 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-sm font-semibold text-slate-700 transition-colors cursor-pointer"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                  <span>Continue with Google</span>
                </button>

                {/* Minimalist Or Divider */}
                <div className="flex items-center gap-3 my-5">
                  <div className="flex-1 h-px bg-slate-200" />
                  <span className="text-xs font-medium text-slate-400">Or</span>
                  <div className="flex-1 h-px bg-slate-200" />
                </div>

                {/* Bottom-border-only Groww Input */}
                <form onSubmit={handleContinue} className="space-y-5">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-medium text-slate-500">
                        {method === 'email' ? 'Your Email Address' : '+91 Mobile Number'}
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setMethod((m) => (m === 'email' ? 'phone' : 'email'));
                          setError('');
                        }}
                        className="text-[11px] font-semibold text-[#00B386] hover:underline cursor-pointer"
                      >
                        {method === 'email' ? 'Use +91 Mobile' : 'Use Email'}
                      </button>
                    </div>

                    {method === 'email' ? (
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full py-2 text-[15px] bg-transparent border-0 border-b-2 border-slate-200 focus:border-[#00B386] focus:outline-none text-slate-900 placeholder:text-slate-400 transition-colors"
                      />
                    ) : (
                      <div className="flex items-center gap-2 border-b-2 border-slate-200 focus-within:border-[#00B386] transition-colors">
                        <span className="text-[15px] font-semibold text-slate-500 tabular-nums">+91</span>
                        <input
                          type="tel"
                          required
                          maxLength={10}
                          value={phone}
                          onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                          placeholder="9840123456"
                          className="w-full py-2 text-[15px] bg-transparent border-0 focus:outline-none text-slate-900 tabular-nums placeholder:text-slate-400"
                        />
                      </div>
                    )}
                  </div>

                  {error && <p className="text-xs font-medium text-red-600">{error}</p>}

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-[#00B386] hover:bg-[#009973] text-white font-semibold text-sm rounded-lg transition-colors cursor-pointer"
                  >
                    Continue
                  </button>
                </form>

                <p className="text-xs text-center text-slate-500 mt-4">
                  {isSignUp ? 'Already have an account?' : 'New to Sarveswaran?'}{' '}
                  <button
                    type="button"
                    onClick={() => setIsSignUp((prev) => !prev)}
                    className="font-semibold text-[#047857] hover:underline cursor-pointer"
                  >
                    {isSignUp ? 'Sign In' : 'Create Account'}
                  </button>
                </p>
              </div>

              {/* Subtle Quick Demo Login Bar */}
              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px]">
                <span className="text-slate-400">Quick Demo Login</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleDemoLogin('client')}
                    className="px-2.5 py-1 font-semibold rounded-md bg-emerald-50 text-[#047857] hover:bg-emerald-100 cursor-pointer"
                  >
                    Client
                  </button>
                  <span className="text-slate-300">|</span>
                  <button
                    type="button"
                    onClick={() => handleDemoLogin('admin')}
                    className="px-2.5 py-1 font-semibold rounded-md bg-amber-50 text-[#B45309] hover:bg-amber-100 cursor-pointer"
                  >
                    Admin
                  </button>
                </div>
              </div>
            </div>
          ) : forgotMode ? (
            <div className="flex flex-col justify-between h-full animate-slide-in-right">
              <div>
                <h3 className="font-display text-xl font-bold text-slate-800 pr-6">
                  Account Recovery
                </h3>
                <p className="text-xs text-slate-500 mt-1 mb-5">
                  We&apos;ll send a reset verification link to {identifierDisplay}.
                </p>

                {forgotDone ? (
                  <div className="py-6 text-center space-y-2">
                    <CheckCircle2 className="w-10 h-10 text-[#00B386] mx-auto" />
                    <p className="text-sm font-semibold text-slate-900">
                      Recovery link dispatched
                    </p>
                    <p className="text-xs text-slate-500">
                      Check your inbox or SMS to set a new password.
                    </p>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setForgotDone(true)}
                    className="w-full py-2.5 bg-[#00B386] hover:bg-[#009973] text-white text-sm font-semibold rounded-lg cursor-pointer"
                  >
                    Send Recovery Link
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setForgotMode(false);
                  setForgotDone(false);
                }}
                className="text-xs font-semibold text-[#047857] hover:underline self-start cursor-pointer"
              >
                ← Back to verification
              </button>
            </div>
          ) : (
            /* STEP 2: Google Account Verification & Security Challenge */
            <form
              onSubmit={handleVerify}
              className="flex flex-col justify-between h-full animate-slide-in-right"
            >
              <div className="space-y-3.5">
                {/* Google-Style User Identifier Pill */}
                <div className="pr-6">
                  <button
                    type="button"
                    onClick={resetToStepOne}
                    className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer max-w-full"
                    title="Switch account"
                  >
                    <span className="w-5 h-5 rounded-full bg-[#047857] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                      {getInitials(identifierDisplay.replace(/[^A-Za-z]/g, '') || 'U')}
                    </span>
                    <span className="truncate max-w-[190px] tabular-nums">{identifierDisplay}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  </button>
                </div>

                {isSignUp && (
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full py-1.5 text-sm border-0 border-b-2 border-slate-200 focus:border-[#00B386] focus:outline-none"
                  />
                )}

                {method === 'email' ? (
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-slate-700">
                      Enter your password
                    </label>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#00B386]"
                    />
                    <div className="flex items-center justify-between text-xs">
                      <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={showPassword}
                          onChange={(e) => setShowPassword(e.target.checked)}
                          className="accent-[#00B386]"
                        />
                        <span>Show password</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setForgotMode(true)}
                        className="font-semibold text-[#047857] hover:underline cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700">6-digit SMS OTP</span>
                      <span className="font-mono text-[11px] text-[#047857] bg-emerald-50 px-2 py-0.5 rounded">
                        Demo: {generatedOtp}
                      </span>
                    </div>
                    <div className="grid grid-cols-6 gap-1.5">
                      {otpDigits.map((d, idx) => (
                        <input
                          key={idx}
                          ref={(el) => {
                            otpRefs.current[idx] = el;
                          }}
                          type="text"
                          inputMode="numeric"
                          maxLength={1}
                          value={d}
                          onChange={(e) => handleOtpChange(idx, e.target.value)}
                          onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                          className="h-9 text-center font-mono font-bold text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#00B386]"
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Inline CAPTCHA */}
                <div className="flex items-center gap-2">
                  <div className="w-28 h-9 rounded-lg border border-slate-200 bg-slate-100 flex items-center justify-center relative overflow-hidden select-none shrink-0">
                    <svg className="absolute inset-0 w-full h-full opacity-35" aria-hidden="true">
                      <line x1="0" y1="8" x2="120" y2="28" stroke="#047857" strokeWidth="1" />
                      <line x1="0" y1="26" x2="120" y2="10" stroke="#D97706" strokeWidth="1" />
                    </svg>
                    <div className="relative flex gap-1 font-mono text-xs font-bold tracking-wider text-slate-800">
                      {captchaChars.map((ch, idx) => (
                        <span
                          key={`${ch}-${idx}`}
                          style={{
                            transform: `rotate(${(idx % 2 === 0 ? -1 : 1) * 7}deg)`,
                            display: 'inline-block',
                          }}
                        >
                          {ch}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={refreshCaptcha}
                    className="h-9 w-9 flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:text-[#047857] shrink-0 cursor-pointer"
                    title="Refresh CAPTCHA"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                  <input
                    type="text"
                    required
                    value={captchaInput}
                    onChange={(e) => setCaptchaInput(e.target.value)}
                    placeholder="CAPTCHA"
                    className="flex-1 min-w-0 h-9 px-2.5 text-xs font-mono uppercase border border-slate-300 rounded-lg focus:outline-none focus:border-[#00B386]"
                  />
                </div>

                {/* Optional Google 2-Step Verification (2FA) Toggle */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 text-slate-600 font-medium">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#047857]" />
                      <span>2-Step Verification (2FA)</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setEnable2FA((p) => !p)}
                      className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer ${
                        enable2FA ? 'bg-[#00B386]' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${
                          enable2FA ? 'left-[18px]' : 'left-0.5'
                        }`}
                      />
                    </button>
                  </div>
                  {enable2FA && (
                    <input
                      type="text"
                      maxLength={6}
                      value={totpCode}
                      onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="Enter 6-digit Authenticator code"
                      className="w-full px-3 py-1.5 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-[#00B386]"
                    />
                  )}
                </div>

                {error && <p className="text-xs font-medium text-red-600">{error}</p>}
              </div>

              <div className="space-y-2.5 pt-3">
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#00B386] hover:bg-[#009973] text-white font-semibold text-sm rounded-lg transition-colors cursor-pointer"
                >
                  {isSignUp ? 'Verify & Create Account' : 'Verify & Sign In'}
                </button>
                <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
                  <Lock className="w-3 h-3 text-[#047857]" />
                  <span>Protected by Google-grade encryption &amp; reCAPTCHA</span>
                </p>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
};
