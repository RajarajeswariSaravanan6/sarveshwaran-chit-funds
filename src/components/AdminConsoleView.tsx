import React, { useMemo, useState } from 'react';
import {
  Printer,
  Layers,
  Users,
  Wallet,
  Inbox,
  CheckCircle2,
  XCircle,
  MessageSquare,
} from 'lucide-react';
import { BrandMark } from './BrandMark';
import { ChitGroup, CustomGroupRequest, Language } from '../types/chit';
import { formatINR } from '../utils/formatters';

interface AdminConsoleViewProps {
  lang: Language;
  groups: ChitGroup[];
  requests: CustomGroupRequest[];
  onApproveRequest: (requestId: string) => void;
  onRejectRequest: (requestId: string) => void;
  onOpenGroupChat: (groupId: string) => void;
}

export const AdminConsoleView: React.FC<AdminConsoleViewProps> = ({
  lang,
  groups,
  requests,
  onApproveRequest,
  onRejectRequest,
  onOpenGroupChat,
}) => {
  const [subTab, setSubTab] = useState<'master' | 'approvals'>('master');

  const g1 = groups.find((g) => g.slabAmount === 120000) || groups[0];
  const g2 = groups.find((g) => g.slabAmount === 240000) || groups[1];
  const g3 = groups.find((g) => g.slabAmount === 360000) || groups[2];

  const kpis = useMemo(() => {
    const totalMembers = groups.reduce((s, g) => s + g.members.length, 0);
    const totalCollection = groups.reduce((s, g) => {
      const row = g.schedule.find((r) => r.month === g.currentMonth) || g.schedule[0];
      return s + row.installment * g.members.length;
    }, 0);
    const paidMembers = groups.reduce(
      (s, g) => s + g.members.filter((m) => m.status === 'paid').length,
      0
    );
    const pendingRequests = requests.filter((r) => r.status === 'pending').length;
    return { totalMembers, totalCollection, paidMembers, pendingRequests };
  }, [groups, requests]);

  const months = Array.from({ length: 12 }, (_, i) => i + 1);

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#D97706] mb-1">
            Admin Master Console
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
            {lang === 'ta'
              ? 'அனைத்து சீட்டு அட்டவணை & ஒப்புதல்கள்'
              : 'All-Slab Poster Table & Approvals'}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="no-print inline-flex items-center gap-2 px-4 py-2.5 bg-[#047857] hover:bg-[#065F46] text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer shrink-0"
        >
          <Printer className="w-4 h-4" />
          <span>Print Master Poster</span>
        </button>
      </div>

      {/* KPI Row */}
      <div className="no-print grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E9ECEF] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#6B7280] mb-2">
            <span>Active Slabs</span>
            <Layers className="w-4 h-4 text-[#047857]" />
          </div>
          <p className="font-display text-3xl font-bold text-[#111827] tabular-nums">
            {groups.length}
          </p>
        </div>

        <div className="bg-white border border-[#E9ECEF] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#6B7280] mb-2">
            <span>Enrolled Members</span>
            <Users className="w-4 h-4 text-[#00B386]" />
          </div>
          <p className="font-display text-3xl font-bold text-[#111827] tabular-nums">
            {kpis.totalMembers}
          </p>
          <p className="text-[11px] text-[#047857] mt-0.5 tabular-nums">
            {kpis.paidMembers} paid this month
          </p>
        </div>

        <div className="bg-white border border-[#E9ECEF] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-[#6B7280] mb-2">
            <span>Monthly Collection Target</span>
            <Wallet className="w-4 h-4 text-[#047857]" />
          </div>
          <p className="font-display text-2xl font-bold text-[#047857] tabular-nums">
            {formatINR(kpis.totalCollection)}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSubTab('approvals')}
          className="text-left bg-white border border-[#E9ECEF] hover:border-[#D97706] rounded-2xl p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-[#6B7280] mb-2">
            <span>Pending Approvals</span>
            <Inbox className="w-4 h-4 text-[#D97706]" />
          </div>
          <p className="font-display text-3xl font-bold text-[#D97706] tabular-nums">
            {kpis.pendingRequests}
          </p>
        </button>
      </div>

      {/* Sub-navigation */}
      <div className="no-print inline-flex p-1 bg-[#EAECEF] rounded-xl gap-1">
        <button
          type="button"
          onClick={() => setSubTab('master')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
            subTab === 'master' ? 'bg-white text-[#111827] shadow-xs' : 'text-[#6B7280]'
          }`}
        >
          Master 3-Slab Poster Table
        </button>
        <button
          type="button"
          onClick={() => setSubTab('approvals')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
            subTab === 'approvals' ? 'bg-white text-[#111827] shadow-xs' : 'text-[#6B7280]'
          }`}
        >
          Pending Group Requests ({kpis.pendingRequests})
        </button>
      </div>

      {subTab === 'master' ? (
        <section
          id="print-poster-root"
          className="bg-white border border-[#E9ECEF] rounded-2xl overflow-hidden shadow-xs"
        >
          <div className="bg-gradient-to-r from-[#047857] via-[#065F46] to-[#022C22] text-white px-6 py-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <BrandMark size={40} variant="light" />
              <div>
                <h2 className="font-display text-xl font-bold">Sarveswaran Chit Funds</h2>
                <p className="text-xs text-emerald-100">
                  சர்வேஸ்வரன் சிட் ஃபண்ட்ஸ் · 12-Month Master Chit Chart (₹1.2L | ₹2.4L | ₹3.6L)
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 no-print">
              {[g1, g2, g3].filter(Boolean).map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => onOpenGroupChat(g.id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-white/15 hover:bg-white/25 text-white text-[11px] font-semibold rounded-lg cursor-pointer"
                >
                  <MessageSquare className="w-3 h-3" />
                  <span>{g.code}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse min-w-[820px]">
              <thead>
                <tr className="bg-[#ECFDF5] border-b border-[#A7F3D0] text-[#065F46]">
                  <th className="py-3 px-4 text-left font-bold" rowSpan={2}>
                    தவணை / Month
                  </th>
                  <th className="py-2 px-3 text-center font-bold border-l border-[#A7F3D0]" colSpan={2}>
                    ₹1,20,000 Slab (Group 1)
                  </th>
                  <th className="py-2 px-3 text-center font-bold border-l border-[#A7F3D0]" colSpan={2}>
                    ₹2,40,000 Slab (Group 2)
                  </th>
                  <th className="py-2 px-3 text-center font-bold border-l border-[#A7F3D0]" colSpan={2}>
                    ₹3,60,000 Slab (Group 3)
                  </th>
                </tr>
                <tr className="bg-[#F0FDF9] border-b border-[#E9ECEF] text-[11px] text-[#065F46]">
                  <th className="py-2 px-3 text-right border-l border-[#D1FAE5]">Payable</th>
                  <th className="py-2 px-3 text-right">Payout</th>
                  <th className="py-2 px-3 text-right border-l border-[#D1FAE5]">Payable</th>
                  <th className="py-2 px-3 text-right">Payout</th>
                  <th className="py-2 px-3 text-right border-l border-[#D1FAE5]">Payable</th>
                  <th className="py-2 px-3 text-right">Payout</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F4F6]">
                {months.map((m) => {
                  const r1 = g1?.schedule.find((r) => r.month === m);
                  const r2 = g2?.schedule.find((r) => r.month === m);
                  const r3 = g3?.schedule.find((r) => r.month === m);
                  return (
                    <tr key={m} className={m === 1 ? 'bg-[#FFFBEB]/70' : 'hover:bg-[#F9FAFB]'}>
                      <td className="py-2.5 px-4 font-semibold text-[#111827] tabular-nums whitespace-nowrap">
                        M{m} · {r1?.labelTa || `மாதம் ${m}`}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums border-l border-[#F3F4F6]">
                        {r1 ? formatINR(r1.installment) : '—'}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold text-[#047857] tabular-nums">
                        {r1 ? (r1.isCompany || r1.payout === null ? 'Company' : formatINR(r1.payout)) : '—'}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums border-l border-[#F3F4F6]">
                        {r2 ? formatINR(r2.installment) : '—'}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold text-[#047857] tabular-nums">
                        {r2 ? (r2.isCompany || r2.payout === null ? 'Company' : formatINR(r2.payout)) : '—'}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums border-l border-[#F3F4F6]">
                        {r3 ? formatINR(r3.installment) : '—'}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold text-[#047857] tabular-nums">
                        {r3 ? (r3.isCompany || r3.payout === null ? 'Company' : formatINR(r3.payout)) : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <div className="space-y-4">
          {requests.length === 0 ? (
            <div className="bg-white border border-[#E9ECEF] rounded-2xl p-10 text-center text-sm text-[#6B7280]">
              No pending group requests.
            </div>
          ) : (
            requests.map((req) => (
              <div
                key={req.id}
                className="bg-white border border-[#E9ECEF] rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-full bg-[#ECFDF5] flex items-center justify-center text-xl shrink-0">
                    {req.icon || '💰'}
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold text-[#111827]">
                      {req.groupName}
                    </h3>
                    <p className="text-xs text-[#4B5563] mt-0.5 tabular-nums">
                      Target: <strong className="text-[#047857]">{formatINR(req.targetAmount)}</strong> · {req.durationMonths} Months · {req.frequency}
                    </p>
                    <p className="text-[11px] text-[#6B7280] mt-1">
                      Requested by {req.requestedBy} (+91 {req.phone}) · {req.submittedAt}
                    </p>
                    {req.notes && <p className="text-xs text-[#6B7280] mt-1">{req.notes}</p>}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {req.status === 'pending' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onRejectRequest(req.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#DC2626] bg-[#FEF2F2] hover:bg-[#FEE2E2] rounded-xl cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Reject
                      </button>
                      <button
                        type="button"
                        onClick={() => onApproveRequest(req.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#047857] hover:bg-[#065F46] rounded-xl cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Approve &amp; Activate
                      </button>
                    </>
                  ) : (
                    <span
                      className={`text-xs font-semibold ${
                        req.status === 'approved' ? 'text-[#047857]' : 'text-[#DC2626]'
                      }`}
                    >
                      {req.status === 'approved' ? 'Approved & Live' : 'Rejected'}
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
