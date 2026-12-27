import React, { useMemo, useState } from 'react';
import {
  Megaphone,
  Plus,
  ArrowRight,
  X,
  Pin,
  ChevronDown,
  ChevronUp,
  Layers,
  CalendarClock,
  Wallet,
  Trash2,
} from 'lucide-react';
import {
  Announcement,
  ChitGroup,
  Language,
  UserProfile,
} from '../types/chit';
import { ProgressRing } from './ProgressRing';
import { formatINR, getInitials } from '../utils/formatters';

interface CirclesHubProps {
  user: UserProfile;
  lang: Language;
  mode: 'my-circles' | 'explore';
  groups: ChitGroup[];
  announcements: Announcement[];
  onOpenCircle: (groupId: string) => void;
  onJoinCircle: (groupId: string) => void;
  onCreateNewCircle: () => void;
  onAddAnnouncement: (payload: {
    titleEn: string;
    titleTa: string;
    bodyEn: string;
    bodyTa: string;
    groupRef: string;
    pinned: boolean;
  }) => void;
  onDeleteAnnouncement: (id: string) => void;
}

export const CirclesHub: React.FC<CirclesHubProps> = ({
  user,
  lang,
  mode,
  groups,
  announcements,
  onOpenCircle,
  onJoinCircle,
  onCreateNewCircle,
  onAddAnnouncement,
  onDeleteAnnouncement,
}) => {
  const isAdmin = user.role === 'admin';
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [bannerExpanded, setBannerExpanded] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [postModalOpen, setPostModalOpen] = useState(false);

  // Post Update modal state
  const [titleEn, setTitleEn] = useState('');
  const [bodyEn, setBodyEn] = useState('');
  const [groupRef, setGroupRef] = useState('All Circles');
  const [pinned, setPinned] = useState(true);

  const latestNotice = announcements.find((a) => a.pinned) || announcements[0];

  const stats = useMemo(() => {
    const joined = isAdmin ? groups : groups.filter((g) => g.joinedByClient);
    const nextDue = joined.reduce((sum, g) => {
      const row = g.schedule.find((r) => r.month === g.currentMonth) || g.schedule[0];
      return sum + row.installment;
    }, 0);
    const totalValue = joined.reduce((sum, g) => sum + g.slabAmount, 0);
    return {
      joinedCount: joined.length,
      nextDue,
      totalValue,
    };
  }, [groups, isAdmin]);

  const visibleGroups = useMemo(() => {
    if (mode === 'my-circles' && !isAdmin) {
      const joined = groups.filter((g) => g.joinedByClient);
      return joined.length > 0 ? joined : groups;
    }
    return groups;
  }, [groups, mode, isAdmin]);

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleEn.trim() || !bodyEn.trim()) return;
    onAddAnnouncement({
      titleEn: titleEn.trim(),
      titleTa: titleEn.trim(),
      bodyEn: bodyEn.trim(),
      bodyTa: bodyEn.trim(),
      groupRef,
      pinned,
    });
    setTitleEn('');
    setBodyEn('');
    setPostModalOpen(false);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-8 space-y-8">
      {/* Sleek Emerald-Tinted Top Announcement Strip */}
      {latestNotice && !bannerDismissed && (
        <section className="rounded-2xl border border-emerald-200/80 bg-[#ECFDF5]/80 px-5 py-3.5 transition-all">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
              <div className="w-8 h-8 rounded-lg bg-[#047857]/10 text-[#047857] flex items-center justify-center shrink-0">
                <Megaphone className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold text-[#047857]">
                    {lang === 'ta' ? 'அறிவிப்பு' : 'Official Update'}
                  </span>
                  <span className="text-emerald-700/60">·</span>
                  <span className="text-slate-600 tabular-nums">{latestNotice.createdAt}</span>
                </div>
                <p className="text-sm font-semibold text-slate-900 truncate">
                  {lang === 'ta' ? latestNotice.titleTa : latestNotice.titleEn}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setBannerExpanded((prev) => !prev)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#047857] hover:bg-emerald-100/70 rounded-lg cursor-pointer"
              >
                {bannerExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                <span>{bannerExpanded ? 'Hide' : 'Read'}</span>
              </button>

              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:border-[#047857] hover:text-[#047857] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                All Announcements
              </button>

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setPostModalOpen(true)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-[#047857] hover:bg-[#065F46] rounded-lg whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Post Update</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setBannerDismissed(true)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
                aria-label="Dismiss banner"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {bannerExpanded && (
            <p className="mt-3 pt-3 border-t border-emerald-200/70 text-sm text-slate-700 leading-relaxed max-w-3xl">
              {lang === 'ta' ? latestNotice.bodyTa : latestNotice.bodyEn}
            </p>
          )}
        </section>
      )}

      {/* Clean Wealth Summary Strip (3 Metric Cards) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between text-slate-500 mb-3">
            <span className="text-xs font-medium">
              {lang === 'ta' ? 'செயலில் உள்ள வட்டங்கள்' : 'Active Circles Joined'}
            </span>
            <Layers className="w-4 h-4 text-[#047857]" />
          </div>
          <p className="font-display text-3xl font-bold text-slate-900 tabular-nums">
            {stats.joinedCount}
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {groups.length} total verified chit slabs available
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between text-slate-500 mb-3">
            <span className="text-xs font-medium">
              {lang === 'ta' ? 'அடுத்த மாதத் தவணை' : 'Next Installment Due'}
            </span>
            <CalendarClock className="w-4 h-4 text-[#D97706]" />
          </div>
          <p className="font-display text-3xl font-bold text-slate-900 tabular-nums">
            {formatINR(stats.nextDue)}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Due on the 10th · Daily, weekly &amp; monthly plans
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between text-slate-500 mb-3">
            <span className="text-xs font-medium">
              {lang === 'ta' ? 'மொத்த சீட்டு மதிப்பு' : 'Total Accumulated Chit Value'}
            </span>
            <Wallet className="w-4 h-4 text-[#00B386]" />
          </div>
          <p className="font-display text-3xl font-bold text-[#047857] tabular-nums">
            {formatINR(stats.totalValue)}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Transparent 12-month community wealth cycles
          </p>
        </div>
      </section>

      {/* Section Header + Create New Circle CTA */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            {mode === 'explore'
              ? lang === 'ta'
                ? 'அனைத்து சீட்டு திட்டங்கள்'
                : 'Explore Chit Slabs'
              : lang === 'ta'
              ? 'எனது சீட்டு வட்டங்கள்'
              : 'Chit Circles'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isAdmin
              ? 'Manage active wealth circles, verify receipts, and launch new slabs.'
              : 'Track your 12-month cycles, payouts, and verified digital receipts.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {bannerDismissed && (
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="px-3.5 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:border-[#047857] rounded-xl cursor-pointer"
            >
              Announcements
            </button>
          )}
          <button
            type="button"
            onClick={onCreateNewCircle}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#047857] hover:bg-[#065F46] text-white text-sm font-semibold rounded-xl shadow-[0_4px_14px_rgba(4,120,87,0.18)] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{lang === 'ta' ? 'புதிய வட்டம் உருவாக்கு' : 'Create New Circle'}</span>
          </button>
        </div>
      </div>

      {/* Rich Fintech Chit Circles Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {visibleGroups.map((group) => {
          const activeRow =
            group.schedule.find((r) => r.month === group.currentMonth) || group.schedule[0];
          const isJoined = group.joinedByClient || isAdmin;
          const previewMembers = group.members.slice(0, 4);
          const extraCount = Math.max(0, group.members.length - previewMembers.length);

          return (
            <article
              key={group.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_4px_20px_rgba(15,23,42,0.03)] hover:shadow-[0_12px_32px_rgba(4,120,87,0.08)] hover:border-[#00B386]/60 transition-all flex flex-col justify-between gap-6"
            >
              <div className="space-y-5">
                {/* Top row: Code + Name + Progress Ring */}
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-slate-500 tabular-nums">
                      {group.code} · {group.durationMonths} Months
                    </p>
                    <h2 className="font-display text-lg font-bold text-slate-900 mt-1 leading-snug">
                      {lang === 'ta' ? group.nameTa : group.nameEn}
                    </h2>
                    <p className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-2">
                      {formatINR(group.slabAmount)}
                    </p>
                  </div>

                  <ProgressRing current={group.currentMonth} total={group.durationMonths} />
                </div>

                {/* Current Installment & Payout Highlight Grid */}
                <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-100">
                  <div>
                    <p className="text-[11px] font-medium text-slate-500">
                      {lang === 'ta' ? 'நடப்பு தவணை' : 'Current Installment'}
                    </p>
                    <p className="font-mono text-base font-bold text-slate-900 tabular-nums mt-0.5">
                      {formatINR(activeRow.installment)}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-[11px] font-medium text-slate-500">
                      {lang === 'ta' ? 'பட்டுவாடா' : 'Current Payout'}
                    </p>
                    <p className="font-mono text-base font-bold text-[#D97706] tabular-nums mt-0.5">
                      {activeRow.isCompany || activeRow.payout === null
                        ? lang === 'ta'
                          ? 'நிறுவனம்'
                          : 'Company'
                        : formatINR(activeRow.payout)}
                    </p>
                  </div>
                </div>

                {/* Stacked Member Avatars */}
                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center -space-x-2">
                    {previewMembers.map((m, idx) => (
                      <div
                        key={m.id}
                        className="w-8 h-8 rounded-full ring-2 ring-white flex items-center justify-center text-[10px] font-bold text-white"
                        style={{
                          backgroundColor:
                            idx % 3 === 0 ? '#047857' : idx % 3 === 1 ? '#00B386' : '#D97706',
                        }}
                        title={m.name}
                      >
                        {getInitials(m.name)}
                      </div>
                    ))}
                    {extraCount > 0 && (
                      <div className="w-8 h-8 rounded-full ring-2 ring-white bg-slate-100 text-slate-600 text-[10px] font-bold flex items-center justify-center tabular-nums">
                        +{extraCount}
                      </div>
                    )}
                  </div>

                  <span className="text-xs font-medium text-slate-500 tabular-nums">
                    {group.members.length}/{group.maxMembers} Members
                  </span>
                </div>
              </div>

              {/* Action CTA */}
              {isJoined ? (
                <button
                  type="button"
                  onClick={() => onOpenCircle(group.id)}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#ECFDF5] hover:bg-[#047857] text-[#047857] hover:text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>{lang === 'ta' ? 'வட்டத்தைத் திற' : 'Open Circle'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onJoinCircle(group.id)}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#047857] hover:bg-[#065F46] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>{lang === 'ta' ? 'வட்டத்தில் சேர்' : 'Join Circle'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </article>
          );
        })}
      </section>

      {/* All Announcements Slide-Over Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/35 backdrop-blur-[1px]">
          <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-slide-in-right">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  All Announcements
                </h3>
                <p className="text-xs text-slate-500">
                  Official notices from Sarveswaran Chit Funds
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {announcements.map((ann) => (
                <article
                  key={ann.id}
                  className="rounded-2xl border border-slate-200/80 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1 font-semibold text-[#047857]">
                      {ann.pinned && <Pin className="w-3 h-3 text-[#D97706]" />}
                      {ann.groupRef || 'All Circles'}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="tabular-nums">{ann.createdAt}</span>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => onDeleteAnnouncement(ann.id)}
                          className="text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <h4 className="font-display font-bold text-sm text-slate-900">
                    {lang === 'ta' ? ann.titleTa : ann.titleEn}
                  </h4>
                  <p className="text-xs leading-relaxed text-slate-600">
                    {lang === 'ta' ? ann.bodyTa : ann.bodyEn}
                  </p>
                </article>
              ))}
            </div>

            {isAdmin && (
              <div className="p-5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    setPostModalOpen(true);
                  }}
                  className="w-full py-2.5 bg-[#047857] hover:bg-[#065F46] text-white text-sm font-semibold rounded-xl cursor-pointer"
                >
                  + Post New Update
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Admin Post Update Modal */}
      {postModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 shadow-2xl animate-fade-slide-up">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Post Official Update
              </h3>
              <button
                type="button"
                onClick={() => setPostModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handlePublish} className="space-y-4">
              <input
                type="text"
                required
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                placeholder="Update headline (e.g. Month 4 Draw Reminder)"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#047857]"
              />
              <textarea
                rows={3}
                required
                value={bodyEn}
                onChange={(e) => setBodyEn(e.target.value)}
                placeholder="Write clear instructions for circle members..."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#047857] resize-none"
              />
              <div className="flex items-center justify-between gap-3">
                <select
                  value={groupRef}
                  onChange={(e) => setGroupRef(e.target.value)}
                  className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-xl bg-white"
                >
                  <option value="All Circles">All Circles</option>
                  {groups.map((g) => (
                    <option key={g.id} value={g.code}>
                      {g.code}
                    </option>
                  ))}
                </select>
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pinned}
                    onChange={(e) => setPinned(e.target.checked)}
                    className="accent-[#047857]"
                  />
                  Pin to top banner
                </label>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-[#047857] hover:bg-[#065F46] text-white text-sm font-semibold rounded-xl cursor-pointer"
              >
                Publish Announcement
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
