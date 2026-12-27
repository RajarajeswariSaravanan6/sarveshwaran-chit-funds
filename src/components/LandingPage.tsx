import React, { useState, useMemo } from 'react';
import {
  Search,
  Globe,
  ShieldCheck,
  ArrowRight,
  Calendar,
  Calculator,
  Megaphone,
  TrendingUp,
} from 'lucide-react';
import { BrandMark } from './BrandMark';
import { Announcement, ChitGroup, Language } from '../types/chit';
import { computeCadenceAmount, formatINR } from '../utils/formatters';

interface LandingPageProps {
  lang: Language;
  groups: ChitGroup[];
  announcements: Announcement[];
  onToggleLang: () => void;
  onOpenAuth: (mode?: 'signin' | 'signup') => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  lang,
  groups,
  announcements,
  onToggleLang,
  onOpenAuth,
}) => {
  const [search, setSearch] = useState('');
  const [calcSlabId, setCalcSlabId] = useState(groups[0]?.id || '');
  const [calcMonth, setCalcMonth] = useState(6);

  const selectedSlab = groups.find((g) => g.id === calcSlabId) || groups[0];
  const calcRow = selectedSlab?.schedule.find((r) => r.month === calcMonth) || selectedSlab?.schedule[1];

  const searchMatches = useMemo(() => {
    if (!search.trim()) return [];
    const q = search.toLowerCase();
    return groups.filter(
      (g) =>
        g.nameEn.toLowerCase().includes(q) ||
        g.nameTa.toLowerCase().includes(q) ||
        String(g.slabAmount).includes(q) ||
        g.code.toLowerCase().includes(q)
    );
  }, [groups, search]);

  const latestAnnouncement = announcements.find((a) => a.pinned) || announcements[0];

  return (
    <div className="min-h-screen bg-white text-slate-800">
      {/* Pure White Top Navbar (h-20) */}
      <header className="sticky top-0 z-30 h-20 bg-white/95 backdrop-blur border-b border-slate-100">
        <div className="max-w-6xl h-full mx-auto px-4 md:px-6 flex items-center justify-between gap-4">
          {/* Left: Brand Emblem + Links */}
          <div className="flex items-center gap-8 min-w-0">
            <a href="#top" className="flex items-center gap-2.5 shrink-0">
              <BrandMark size={36} />
              <span className="font-display font-bold text-lg tracking-tight text-slate-900 whitespace-nowrap">
                {lang === 'ta' ? 'சர்வேஸ்வரன்' : 'Sarveswaran Chit Funds'}
              </span>
            </a>

            <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600">
              <a href="#slabs" className="hover:text-[#047857] transition-colors whitespace-nowrap">
                {lang === 'ta' ? 'சீட்டு திட்டங்கள்' : 'Chit Slabs'}
              </a>
              <a href="#calculator" className="hover:text-[#047857] transition-colors whitespace-nowrap">
                {lang === 'ta' ? 'கணக்கீடு' : 'Calculator'}
              </a>
              <a href="#announcements" className="hover:text-[#047857] transition-colors whitespace-nowrap">
                {lang === 'ta' ? 'அறிவிப்புகள்' : 'Announcements'}
              </a>
            </nav>
          </div>

          {/* Right: Search Pill + தமிழ் / EN + Login/Sign up */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="relative hidden md:block">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={lang === 'ta' ? 'திட்டங்களைத் தேடு...' : 'Search chit plans...'}
                className="w-56 pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-full focus:outline-none focus:border-[#00B386] focus:bg-white transition-all"
              />
              {searchMatches.length > 0 && (
                <div className="absolute right-0 mt-2 w-72 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-40">
                  {searchMatches.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        setSearch('');
                        onOpenAuth('signin');
                      }}
                      className="w-full px-4 py-2 text-left hover:bg-slate-50 flex items-center justify-between text-xs cursor-pointer"
                    >
                      <span className="font-semibold text-slate-900 truncate">{g.nameEn}</span>
                      <span className="font-mono text-[#047857] shrink-0 ml-2">
                        {formatINR(g.slabAmount)}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onToggleLang}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 border border-slate-200 hover:border-[#00B386] hover:text-[#047857] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === 'ta' ? 'EN' : 'தமிழ்'}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenAuth('signin')}
              className="bg-[#00B386] hover:bg-[#009973] text-white font-semibold text-sm px-5 sm:px-6 py-2.5 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              {lang === 'ta' ? 'உள்நுழைக' : 'Login/Sign up'}
            </button>
          </div>
        </div>
      </header>

      {/* Airy Hero Section */}
      <section id="top" className="pt-16 sm:pt-24 pb-8 px-4 md:px-6 text-center overflow-hidden">
        <div className="max-w-3xl mx-auto">
          <h1 className="font-display text-5xl md:text-6xl font-bold tracking-tight text-slate-800 leading-[1.1] text-balance">
            {lang === 'ta'
              ? 'உங்கள் செல்வத்தை வளர்க்க, சீட்டு மூலம் சேமிப்பு'
              : 'Grow your wealth, Chit by Chit'}
          </h1>
          <p className="mt-5 text-base sm:text-lg text-slate-500 max-w-xl mx-auto leading-relaxed">
            {lang === 'ta'
              ? 'தினசரி, வாராந்திர & மாதாந்திர நெகிழ்வுடன் வெளிப்படையான 12 மாத சீட்டு திட்டங்கள்.'
              : 'Transparent 12-month chit plans with Daily, Weekly & Monthly flexibility'}
          </p>

          <div className="mt-9">
            <button
              type="button"
              onClick={() => onOpenAuth('signup')}
              className="inline-flex items-center gap-2 px-9 py-3.5 rounded-full bg-[#00B386] hover:bg-[#009973] text-white font-semibold text-base shadow-[0_8px_24px_rgba(0,179,134,0.28)] transition-all hover:-translate-y-0.5 cursor-pointer"
            >
              <span>{lang === 'ta' ? 'தொடங்குங்கள்' : 'Get started'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Custom Pastel-Emerald & Slate Isometric Cityscape / Financial Growth SVG */}
        <div className="max-w-5xl mx-auto mt-10">
          <svg
            viewBox="0 0 1120 260"
            className="w-full h-auto block"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            {/* Subtle ground horizon */}
            <rect x="0" y="236" width="1120" height="24" fill="#F8FAFC" />
            <line x1="60" y1="236" x2="1060" y2="236" stroke="#E2E8F0" strokeWidth="1.5" />

            {/* Soft pastel ambient clouds / arcs */}
            <circle cx="210" cy="88" r="54" fill="#ECFDF5" />
            <circle cx="890" cy="76" r="68" fill="#F0FDF9" />
            <circle cx="580" cy="110" r="82" fill="#F8FAFC" />

            {/* Left isometric buildings (slate pastel) */}
            <polygon points="120,236 120,164 166,142 166,236" fill="#E2E8F0" />
            <polygon points="166,236 166,142 212,164 212,236" fill="#F1F5F9" />
            <polygon points="120,164 166,142 212,164 166,186" fill="#CBD5E1" />

            <polygon points="236,236 236,132 288,108 288,236" fill="#D1FAE5" />
            <polygon points="288,236 288,108 340,132 340,236" fill="#ECFDF5" />
            <polygon points="236,132 288,108 340,132 288,156" fill="#A7F3D0" />
            <rect x="252" y="156" width="18" height="10" rx="2" fill="#FFFFFF" opacity="0.8" />
            <rect x="252" y="178" width="18" height="10" rx="2" fill="#FFFFFF" opacity="0.8" />

            {/* Center ascending emerald wealth pillars */}
            <polygon points="410,236 410,168 456,148 456,236" fill="#A7F3D0" />
            <polygon points="456,236 456,148 502,168 502,236" fill="#D1FAE5" />
            <polygon points="410,168 456,148 502,168 456,188" fill="#6EE7B7" />

            <polygon points="520,236 520,126 572,102 572,236" fill="#34D399" />
            <polygon points="572,236 572,102 624,126 624,236" fill="#6EE7B7" />
            <polygon points="520,126 572,102 624,126 572,150" fill="#10B981" />

            <polygon points="642,236 642,84 698,58 698,236" fill="#00B386" />
            <polygon points="698,236 698,58 754,84 754,236" fill="#10B981" />
            <polygon points="642,84 698,58 754,84 698,110" fill="#047857" />

            {/* Right isometric buildings (calm slate + gold accent) */}
            <polygon points="790,236 790,148 840,124 840,236" fill="#E2E8F0" />
            <polygon points="840,236 840,124 890,148 890,236" fill="#F1F5F9" />
            <polygon points="790,148 840,124 890,148 840,172" fill="#CBD5E1" />

            <polygon points="914,236 914,174 960,152 960,236" fill="#FEF3C7" />
            <polygon points="960,236 960,152 1006,174 1006,236" fill="#FFFBEB" />
            <polygon points="914,174 960,152 1006,174 960,196" fill="#FDE68A" />

            {/* Rising smooth growth ribbon */}
            <path
              d="M150 180 C280 172, 390 130, 505 112 C620 94, 710 48, 860 36"
              stroke="#047857"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="0"
            />
            <circle cx="860" cy="36" r="9" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="3" />
            <circle cx="505" cy="112" r="5" fill="#00B386" stroke="#FFFFFF" strokeWidth="2" />
            <circle cx="288" cy="148" r="5" fill="#047857" stroke="#FFFFFF" strokeWidth="2" />

            {/* Minimal floating coin badge */}
            <circle cx="770" cy="64" r="14" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2" />
            <text x="770" y="69" textAnchor="middle" fill="#B45309" fontSize="13" fontWeight="700">₹</text>
          </svg>
        </div>

        {/* Subtle Trust Badge */}
        <div className="mt-6 flex items-center justify-center gap-2 text-xs sm:text-sm font-medium text-slate-500">
          <ShieldCheck className="w-4 h-4 text-[#00B386] shrink-0" />
          <span>Trusted by Families &amp; Business Owners · 100% Transparent Payouts</span>
        </div>
      </section>

      {/* Bento Showcase Cards */}
      <section id="slabs" className="max-w-5xl mx-auto px-4 md:px-6 py-12 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card 1: 12-Month Chit Slabs */}
        <article
          onClick={() => onOpenAuth('signin')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter') onOpenAuth('signin');
          }}
          className="rounded-2xl border border-slate-200 bg-white p-8 hover:border-[#00B386] hover:shadow-[0_12px_32px_rgba(0,179,134,0.08)] transition-all cursor-pointer flex flex-col justify-between gap-6"
        >
          <div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#047857] flex items-center justify-center mb-4">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h2 className="font-display text-2xl font-bold text-slate-800">
              12-Month Chit Slabs
            </h2>
            <p className="text-sm text-slate-500 mt-1.5">
              Choose from three transparent savings circles designed for every milestone.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-100">
            {groups.slice(0, 3).map((g) => (
              <div key={g.id} className="p-3 rounded-xl bg-slate-50">
                <p className="text-[11px] font-medium text-slate-500">{g.code}</p>
                <p className="font-display text-base font-bold text-slate-900 tabular-nums mt-0.5">
                  {g.slabAmount === 120000
                    ? '₹1.2L'
                    : g.slabAmount === 240000
                    ? '₹2.4L'
                    : '₹3.6L'}
                </p>
              </div>
            ))}
          </div>
        </article>

        {/* Card 2: Flexible Frequency */}
        <article
          onClick={() => onOpenAuth('signin')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter') onOpenAuth('signin');
          }}
          className="rounded-2xl border border-slate-200 bg-white p-8 hover:border-[#00B386] hover:shadow-[0_12px_32px_rgba(0,179,134,0.08)] transition-all cursor-pointer flex flex-col justify-between gap-6"
        >
          <div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-[#D97706] flex items-center justify-center mb-4">
              <Calendar className="w-5 h-5" />
            </div>
            <h2 className="font-display text-2xl font-bold text-slate-800">
              Flexible Frequency
            </h2>
            <p className="text-sm text-slate-500 mt-1.5">
              Pay comfortably on a Daily, Weekly, or Monthly rhythm that fits your income.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-100 text-center">
            {(['daily', 'weekly', 'monthly'] as const).map((freq) => (
              <div key={freq} className="p-3 rounded-xl bg-slate-50">
                <p className="text-[11px] font-medium text-slate-500 capitalize">{freq}</p>
                <p className="font-mono text-sm font-bold text-[#047857] tabular-nums mt-0.5">
                  {formatINR(computeCadenceAmount(8400, freq))}
                </p>
              </div>
            ))}
          </div>
        </article>

        {/* Card 3: Instant Payout Calculator (Interactive!) */}
        <article
          id="calculator"
          className="rounded-2xl border border-slate-200 bg-white p-8 flex flex-col justify-between gap-6"
        >
          <div>
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#047857] flex items-center justify-center">
                <Calculator className="w-5 h-5" />
              </div>
              <div className="flex gap-1.5">
                {groups.slice(0, 3).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setCalcSlabId(g.id)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold tabular-nums cursor-pointer transition-colors ${
                      calcSlabId === g.id
                        ? 'bg-[#047857] text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {g.slabAmount === 120000 ? '₹1.2L' : g.slabAmount === 240000 ? '₹2.4L' : '₹3.6L'}
                  </button>
                ))}
              </div>
            </div>

            <h2 className="font-display text-2xl font-bold text-slate-800">
              Instant Payout Calculator
            </h2>

            <div className="mt-4">
              <div className="flex justify-between text-xs text-slate-500 mb-1.5">
                <span>Selected Draw Month</span>
                <span className="font-semibold text-slate-900 tabular-nums">Month {calcMonth}</span>
              </div>
              <input
                type="range"
                min={2}
                max={12}
                value={calcMonth}
                onChange={(e) => setCalcMonth(Number(e.target.value))}
                className="w-full accent-[#00B386]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
            <div>
              <p className="text-xs text-slate-500">Payable (தொகை)</p>
              <p className="font-mono text-xl font-bold text-slate-900 tabular-nums mt-0.5">
                {calcRow ? formatINR(calcRow.installment) : '—'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">Net Payout (கைக்கு வரும்)</p>
              <p className="font-mono text-xl font-bold text-[#D97706] tabular-nums mt-0.5">
                {calcRow?.payout ? formatINR(calcRow.payout) : 'Company'}
              </p>
            </div>
          </div>
        </article>

        {/* Card 4: Latest Announcement Preview */}
        <article
          id="announcements"
          onClick={() => onOpenAuth('signin')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter') onOpenAuth('signin');
          }}
          className="rounded-2xl border border-slate-200 bg-white p-8 hover:border-[#00B386] hover:shadow-[0_12px_32px_rgba(0,179,134,0.08)] transition-all cursor-pointer flex flex-col justify-between gap-5"
        >
          <div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-[#D97706] flex items-center justify-center mb-4">
              <Megaphone className="w-5 h-5" />
            </div>
            <p className="text-xs font-semibold text-[#047857]">
              Official Notice · {latestAnnouncement?.createdAt}
            </p>
            <h2 className="font-display text-xl font-bold text-slate-800 mt-1">
              {latestAnnouncement
                ? lang === 'ta'
                  ? latestAnnouncement.titleTa
                  : latestAnnouncement.titleEn
                : 'Latest Updates'}
            </h2>
            <p className="text-sm text-slate-500 mt-2 leading-relaxed line-clamp-3">
              {latestAnnouncement
                ? lang === 'ta'
                  ? latestAnnouncement.bodyTa
                  : latestAnnouncement.bodyEn
                : ''}
            </p>
          </div>

          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#047857]">
            <span>Sign in to view all updates</span>
            <ArrowRight className="w-4 h-4" />
          </span>
        </article>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-100 py-8 px-4 md:px-6 text-center text-xs text-slate-400">
        © 2026 Sarveswaran Chit Funds · Simple, Transparent &amp; Trusted Community Savings
      </footer>
    </div>
  );
};
