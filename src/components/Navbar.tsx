import React, { useState, useRef, useEffect } from 'react';
import {
  ChevronDown,
  LogOut,
  Settings,
  Repeat,
  Check,
  Globe,
} from 'lucide-react';
import { BrandMark } from './BrandMark';
import { PWAInstallButton } from './PWAInstallButton';
import {
  Language,
  PaymentFrequency,
  UserProfile,
  UserRole,
  WorkspaceView,
} from '../types/chit';
import { getCadenceLabel, getInitials } from '../utils/formatters';

interface NavbarProps {
  user: UserProfile;
  lang: Language;
  workspaceView: WorkspaceView;
  pendingRequestCount: number;
  onChangeWorkspace: (view: WorkspaceView) => void;
  onToggleLang: () => void;
  onUpdateFrequency: (freq: PaymentFrequency) => void;
  onSwitchRole: (role: UserRole) => void;
  onOpenSettings: () => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  lang,
  workspaceView,
  pendingRequestCount,
  onChangeWorkspace,
  onToggleLang,
  onUpdateFrequency,
  onSwitchRole,
  onOpenSettings,
  onLogout,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const navItems: Array<{ id: WorkspaceView; label: string; badge?: number }> = [
    { id: 'my-circles', label: lang === 'ta' ? 'எனது வட்டங்கள்' : 'My Circles' },
    { id: 'explore', label: lang === 'ta' ? 'சீட்டு திட்டங்கள்' : 'Explore Slabs' },
    ...(user.role === 'admin'
      ? [
          {
            id: 'admin-console' as WorkspaceView,
            label: lang === 'ta' ? 'முதன்மை அட்டவணை' : 'Admin Master Table',
            badge: pendingRequestCount,
          },
        ]
      : []),
  ];

  return (
    <header className="sticky top-0 z-40 h-16 bg-white/95 backdrop-blur border-b border-slate-200/80 no-print">
      <div className="max-w-6xl h-full mx-auto px-4 md:px-6 flex items-center justify-between gap-4">
        {/* Left: Brand Logo */}
        <button
          type="button"
          onClick={() => onChangeWorkspace('my-circles')}
          className="flex items-center gap-2.5 shrink-0 cursor-pointer"
        >
          <BrandMark size={34} />
          <span className="font-display font-bold text-[15px] sm:text-base tracking-tight text-slate-900 whitespace-nowrap">
            {lang === 'ta' ? 'சர்வேஸ்வரன்' : 'Sarveswaran Chit Funds'}
          </span>
        </button>

        {/* Center: Clean Minimal Navigation */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2">
          {navItems.map((item) => {
            const active = workspaceView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeWorkspace(item.id)}
                className={`relative flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'text-[#047857] bg-[#ECFDF5]'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                }`}
              >
                <span>{item.label}</span>
                {item.badge ? (
                  <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold bg-[#D97706] text-white rounded-full tabular-nums">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* Right: PWA Install + தமிழ் / EN + Profile Menu */}
        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton />

          <button
            type="button"
            onClick={onToggleLang}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 hover:border-[#047857] hover:text-[#047857] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{lang === 'ta' ? 'EN' : 'தமிழ்'}</span>
          </button>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-xl border border-slate-200 hover:border-slate-300 bg-white transition-colors cursor-pointer"
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white shrink-0 ${
                  user.role === 'admin' ? 'bg-[#D97706]' : 'bg-[#047857]'
                }`}
              >
                {getInitials(user.name)}
              </div>
              <span className="hidden sm:block text-xs font-semibold text-slate-900 max-w-[100px] truncate">
                {user.name.split(' ')[0]}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-2xl shadow-[0_12px_36px_rgba(15,23,42,0.1)] py-2 animate-fade-slide-up">
                <div className="px-4 py-2.5 border-b border-slate-100">
                  <p className="text-sm font-semibold text-slate-900 truncate">{user.name}</p>
                  <p className="text-xs text-slate-500 truncate">
                    {user.email} · {user.role === 'admin' ? 'Admin' : 'Member'}
                  </p>
                </div>

                {/* Mobile navigation shortcuts */}
                <div className="md:hidden px-3 py-2 border-b border-slate-100 space-y-1">
                  {navItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onChangeWorkspace(item.id);
                        setMenuOpen(false);
                      }}
                      className={`w-full text-left px-3 py-1.5 text-xs font-semibold rounded-lg ${
                        workspaceView === item.id
                          ? 'bg-[#ECFDF5] text-[#047857]'
                          : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {item.label}
                      {item.badge ? ` (${item.badge})` : ''}
                    </button>
                  ))}
                </div>

                <div className="px-4 py-3 border-b border-slate-100">
                  <p className="text-[11px] font-semibold text-slate-500 mb-2">
                    {lang === 'ta' ? 'கட்டண முறை' : 'Payment Preference'}
                  </p>
                  <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-lg">
                    {(['daily', 'weekly', 'monthly'] as PaymentFrequency[]).map((freq) => (
                      <button
                        key={freq}
                        type="button"
                        onClick={() => onUpdateFrequency(freq)}
                        className={`py-1.5 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                          user.paymentFrequency === freq
                            ? 'bg-white text-[#047857] shadow-xs'
                            : 'text-slate-500 hover:text-slate-900'
                        }`}
                      >
                        {getCadenceLabel(freq, lang)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="py-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenSettings();
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <Settings className="w-4 h-4 text-slate-400" />
                    <span>{lang === 'ta' ? 'சுயவிவரம் & KYC' : 'Profile & KYC Settings'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onSwitchRole(user.role === 'client' ? 'admin' : 'client');
                    }}
                    className="w-full flex items-center justify-between px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      <Repeat className="w-4 h-4 text-slate-400" />
                      <span>
                        {user.role === 'client' ? 'Switch to Admin View' : 'Switch to Client View'}
                      </span>
                    </span>
                    <Check className="w-3.5 h-3.5 text-[#00B386]" />
                  </button>
                </div>

                <div className="pt-1 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onLogout();
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>{lang === 'ta' ? 'வெளியேறு' : 'Logout'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
