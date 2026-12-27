import { PaymentFrequency } from '../types/chit';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatINRPlain(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(amount);
}

export function computeCadenceAmount(monthlyAmount: number, freq: PaymentFrequency): number {
  if (freq === 'daily') return Math.round(monthlyAmount / 30);
  if (freq === 'weekly') return Math.round(monthlyAmount / 4);
  return monthlyAmount;
}

export function getCadenceLabel(freq: PaymentFrequency, lang: 'en' | 'ta'): string {
  const map: Record<PaymentFrequency, { en: string; ta: string }> = {
    daily: { en: 'Daily', ta: 'தினசரி' },
    weekly: { en: 'Weekly', ta: 'வாராந்திர' },
    monthly: { en: 'Monthly', ta: 'மாதாந்திர' },
  };
  return map[freq][lang];
}

export interface PasswordStrength {
  score: number; // 0 to 4
  label: string;
  labelTa: string;
  color: string;
  checks: {
    length: boolean;
    upper: boolean;
    number: boolean;
    symbol: boolean;
  };
}

export function evaluatePasswordStrength(password: string): PasswordStrength {
  const checks = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password) && /[a-z]/.test(password),
    number: /\d/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password),
  };
  const score = Object.values(checks).filter(Boolean).length;
  if (!password) {
    return { score: 0, label: 'Enter password', labelTa: 'கடவுச்சொல் உள்ளிடவும்', color: '#E5E7EB', checks };
  }
  if (score <= 1) {
    return { score: 1, label: 'Weak', labelTa: 'பலவீனம்', color: '#DC2626', checks };
  }
  if (score === 2) {
    return { score: 2, label: 'Fair', labelTa: 'சாதாரணம்', color: '#D97706', checks };
  }
  if (score === 3) {
    return { score: 3, label: 'Good', labelTa: 'நல்லது', color: '#00B386', checks };
  }
  return { score: 4, label: 'Strong', labelTa: 'வலுவானது', color: '#047857', checks };
}

export function generateCaptchaCode(length = 6): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

export function getCurrentTimeLabel(): string {
  return new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function buildLinearSchedule(slabAmount: number, durationMonths: number) {
  const baseMonthly = Math.round(slabAmount / durationMonths);
  const rows = [];
  const startYear = 2026;
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  for (let m = 1; m <= durationMonths; m++) {
    const isCompany = m === 1;
    const installment = isCompany
      ? baseMonthly
      : Math.round(baseMonthly * (0.8 + ((m - 2) / Math.max(1, durationMonths - 2)) * 0.2));
    const payout = isCompany
      ? null
      : Math.round(slabAmount * (0.76 + ((m - 2) / Math.max(1, durationMonths - 2)) * 0.2));
    const monthIndex = (m - 1) % 12;
    const yearOffset = Math.floor((m - 1) / 12);
    rows.push({
      month: m,
      labelEn: `Month ${m}`,
      labelTa: `மாதம் ${m}`,
      installment,
      payout,
      isCompany,
      winner: isCompany ? 'Company (Sarveswaran)' : undefined,
      dueDate: `10 ${monthNames[monthIndex]} ${startYear + yearOffset}`,
    });
  }
  return rows;
}
