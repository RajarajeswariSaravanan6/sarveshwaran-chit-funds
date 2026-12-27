import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  Copy,
  Check,
  IndianRupee,
  Trophy,
  Calendar,
  LayoutDashboard,
  MessageSquareText,
  Users,
  Printer,
  Edit3,
  X,
  Pin,
  Trash2,
  Send,
  Lock,
  HandCoins,
  Plus,
  Search,
  MoreVertical,
  UserCheck,
  UserMinus,
  Download,
  Share2,
  CheckCircle2,
  ShieldCheck,
  LogOut,
  Image as ImageIcon,
  MessageCircle,
} from 'lucide-react';
import {
  ChatMessage,
  ChitGroup,
  ChitMember,
  ChitScheduleRow,
  CircleTab,
  GroupPermissions,
  Language,
  PaymentFrequency,
  UserProfile,
} from '../types/chit';
import {
  computeCadenceAmount,
  formatINR,
  getCadenceLabel,
  getInitials,
} from '../utils/formatters';
import { ProgressRing } from './ProgressRing';
import { PosterModal } from './PosterModal';

interface CircleWorkspaceProps {
  group: ChitGroup;
  user: UserProfile;
  lang: Language;
  initialTab?: CircleTab;
  openPaySignal?: number;
  openScheduleSignal?: number;
  onBack: () => void;
  onJoinCircle: (groupId: string) => void;
  onPayInstallment: (
    groupId: string,
    amount: number,
    frequency: PaymentFrequency,
    receiptRef: string,
    receiptImage?: string
  ) => void;
  onPostFeed: (
    groupId: string,
    payload: Omit<ChatMessage, 'id' | 'timestamp'>
  ) => void;
  onReplyFeed: (groupId: string, messageId: string, text: string) => void;
  onReactFeed: (groupId: string, messageId: string, emoji: string) => void;
  onMessageAction: (
    groupId: string,
    messageId: string,
    action: 'pin' | 'delete-me' | 'delete-everyone'
  ) => void;
  onUpdateGroupMeta: (groupId: string, updates: Partial<ChitGroup>) => void;
  onUpdatePermissions: (groupId: string, permissions: GroupPermissions) => void;
  onUpdateScheduleRow: (groupId: string, month: number, updates: Partial<ChitScheduleRow>) => void;
  onAddMember: (groupId: string, name: string, phone: string) => void;
  onMemberAction: (
    groupId: string,
    member: ChitMember,
    action: 'toggle-admin' | 'mark-paid' | 'mark-pending' | 'assign-winner' | 'remove'
  ) => void;
  onLeaveCircle: (groupId: string) => void;
  onDeleteCircle: (groupId: string) => void;
}

const REACTION_EMOJIS = ['👍', '🙏', '🎉', '✅'];

export const CircleWorkspace: React.FC<CircleWorkspaceProps> = ({
  group,
  user,
  lang,
  initialTab = 'overview',
  openPaySignal,
  openScheduleSignal,
  onBack,
  onJoinCircle,
  onPayInstallment,
  onPostFeed,
  onReplyFeed,
  onReactFeed,
  onMessageAction,
  onUpdateGroupMeta,
  onUpdatePermissions,
  onUpdateScheduleRow,
  onAddMember,
  onMemberAction,
  onLeaveCircle,
  onDeleteCircle,
}) => {
  const isAdmin = user.role === 'admin';
  const [activeTab, setActiveTab] = useState<CircleTab>(initialTab);
  const [cadence, setCadence] = useState<PaymentFrequency>(user.paymentFrequency);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [posterOpen, setPosterOpen] = useState(false);

  // Payment & Digital Receipt modal
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [payMode, setPayMode] = useState<'upi' | 'bank' | 'cash'>('upi');
  const [receiptData, setReceiptData] = useState<{
    ref: string;
    amount: number;
    frequency: PaymentFrequency;
    mode: string;
    date: string;
  } | null>(null);
  const [receiptShared, setReceiptShared] = useState(false);

  // Tab 2 inline edit
  const [editingMonth, setEditingMonth] = useState<number | null>(null);
  const [editInst, setEditInst] = useState('');
  const [editPayout, setEditPayout] = useState('');
  const [editWinner, setEditWinner] = useState('');

  // Tab 3 discussion feed
  const [postText, setPostText] = useState('');
  const [replyOpenFor, setReplyOpenFor] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Tab 4 members & governance
  const [memberSearch, setMemberSearch] = useState('');
  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [memberMenuId, setMemberMenuId] = useState<string | null>(null);
  const [editingMeta, setEditingMeta] = useState(false);
  const [metaName, setMetaName] = useState(group.nameEn);
  const [metaDesc, setMetaDesc] = useState(group.descriptionEn);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const activeRow =
    group.schedule.find((r) => r.month === group.currentMonth) || group.schedule[0];
  const cadenceAmt = computeCadenceAmount(activeRow.installment, cadence);
  const myMember = group.members.find(
    (m) => m.name.toLowerCase() === user.name.toLowerCase() || m.phone === user.phone
  );
  const isPaid = myMember?.status === 'paid';
  const canPost = isAdmin || group.permissions.sendMessages === 'all';
  const canEditMeta = isAdmin || group.permissions.editSettings === 'all';

  useEffect(() => {
    setCadence(user.paymentFrequency);
  }, [user.paymentFrequency]);

  useEffect(() => {
    if (openPaySignal && openPaySignal > 0) {
      setActiveTab('overview');
      setReceiptData(null);
      setPayModalOpen(true);
    }
  }, [openPaySignal]);

  useEffect(() => {
    if (openScheduleSignal && openScheduleSignal > 0) {
      setActiveTab('schedule');
    }
  }, [openScheduleSignal]);

  const completedWinners = useMemo(
    () => group.schedule.filter((r) => r.winner && r.winner.trim().length > 0),
    [group.schedule]
  );

  const filteredMembers = useMemo(() => {
    if (!memberSearch.trim()) return group.members;
    const q = memberSearch.toLowerCase();
    return group.members.filter(
      (m) => m.name.toLowerCase().includes(q) || m.phone.includes(q)
    );
  }, [group.members, memberSearch]);

  const inviteUrl = `https://sarveswaranchits.app/join/${group.inviteCode}`;

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
    } catch {
      // ignore clipboard errors in iframe
    }
    setCopiedInvite(true);
    setTimeout(() => setCopiedInvite(false), 1800);
  };

  const handleConfirmPayment = () => {
    const refPrefix = payMode === 'upi' ? 'UPI' : payMode === 'bank' ? 'NEFT' : 'CASH';
    const ref = `${refPrefix}-${Math.floor(100000000 + Math.random() * 899999999)}`;
    const modeLabel = payMode === 'upi' ? 'UPI / GPay' : payMode === 'bank' ? 'Bank NEFT' : 'Cash Office';
    const dateLabel = new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    onPayInstallment(group.id, activeRow.installment, cadence, ref);
    setReceiptData({
      ref,
      amount: activeRow.installment,
      frequency: cadence,
      mode: modeLabel,
      date: dateLabel,
    });
  };

  const handleDownloadReceiptPNG = () => {
    if (!receiptData) return;
    const canvas = document.createElement('canvas');
    canvas.width = 760;
    canvas.height = 460;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 760, 460);

    // Header gradient bar
    const grad = ctx.createLinearGradient(0, 0, 760, 0);
    grad.addColorStop(0, '#047857');
    grad.addColorStop(1, '#00B386');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 760, 110);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('Sarveswaran Chit Funds', 40, 52);
    ctx.font = '16px sans-serif';
    ctx.fillStyle = '#D1FAE5';
    ctx.fillText('Verified Digital Installment Receipt', 40, 82);

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 40px sans-serif';
    ctx.fillText(formatINR(receiptData.amount), 40, 185);
    ctx.fillStyle = '#047857';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('PAID & VERIFIED', 40, 215);

    const rows = [
      ['Receipt Reference', receiptData.ref],
      ['Member Name', user.name],
      ['Chit Circle', `${group.nameEn} (${group.code})`],
      ['Installment Month', `Month ${activeRow.month} of ${group.durationMonths}`],
      ['Payment Mode', `${receiptData.mode} (${getCadenceLabel(receiptData.frequency, 'en')})`],
      ['Date', receiptData.date],
    ];
    let y = 265;
    rows.forEach(([k, v]) => {
      ctx.fillStyle = '#64748B';
      ctx.font = '15px sans-serif';
      ctx.fillText(k, 40, y);
      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText(v, 280, y);
      y += 30;
    });

    const link = document.createElement('a');
    link.download = `${group.code}-M${activeRow.month}-Receipt.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleShareReceipt = async () => {
    if (!receiptData) return;
    const summary = `Sarveswaran Chit Funds Receipt\nCircle: ${group.nameEn}\nMonth: ${activeRow.month}\nAmount: ${formatINR(receiptData.amount)}\nRef: ${receiptData.ref}`;
    try {
      await navigator.clipboard.writeText(summary);
    } catch {
      // ignore
    }
    setReceiptShared(true);
    setTimeout(() => setReceiptShared(false), 1800);
  };

  const handlePostSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postText.trim()) return;
    onPostFeed(group.id, {
      senderName: user.name,
      senderRole: user.role,
      type: 'text',
      text: postText.trim(),
      month: group.currentMonth,
      read: true,
    });
    setPostText('');
  };

  const handleUploadReceiptToFeed = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = typeof reader.result === 'string' ? reader.result : undefined;
      const ref = `UPI-${Math.floor(100000000 + Math.random() * 899999999)}`;
      onPayInstallment(group.id, activeRow.installment, cadence, ref, img);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleRequestBid = () => {
    onPostFeed(group.id, {
      senderName: user.name,
      senderRole: user.role,
      type: 'bid-request',
      text: `${user.name} submitted a bid request for Month ${activeRow.month} draw (${activeRow.payout ? formatINR(activeRow.payout) : 'Company'}).`,
      month: activeRow.month,
      read: true,
    });
  };

  const startEditRow = (row: ChitScheduleRow) => {
    setEditingMonth(row.month);
    setEditInst(String(row.installment));
    setEditPayout(row.payout === null ? '' : String(row.payout));
    setEditWinner(row.winner || '');
  };

  const saveEditRow = (row: ChitScheduleRow) => {
    onUpdateScheduleRow(group.id, row.month, {
      installment: Math.max(500, Number(editInst) || row.installment),
      payout: row.isCompany ? null : editPayout.trim() === '' ? row.payout : Number(editPayout),
      winner: editWinner.trim(),
    });
    setEditingMonth(null);
  };

  const handleSaveMeta = () => {
    if (!metaName.trim()) return;
    onUpdateGroupMeta(group.id, {
      nameEn: metaName.trim(),
      descriptionEn: metaDesc.trim(),
    });
    setEditingMeta(false);
  };

  const tabs: Array<{ id: CircleTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Overview & Payments', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'schedule', label: '12-Month Schedule', icon: <Calendar className="w-4 h-4" /> },
    { id: 'feed', label: 'Circle Feed & Discussions', icon: <MessageSquareText className="w-4 h-4" /> },
    { id: 'members', label: 'Members & Settings', icon: <Users className="w-4 h-4" /> },
  ];

  const feedPosts = useMemo(() => {
    const items = group.messages.filter((m) => !m.hiddenForMe && !m.deletedForEveryone);
    return [...items].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0)).reverse().sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
  }, [group.messages]);

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 space-y-6">
      {/* Clean Breadcrumb Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:border-[#047857] hover:text-[#047857] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Circles</span>
          </button>
          <span className="text-slate-300 hidden sm:inline">/</span>
          <div className="min-w-0">
            <h1 className="font-display text-lg sm:text-xl font-bold text-slate-900 truncate">
              {lang === 'ta' ? group.nameTa : group.nameEn} · {formatINR(group.slabAmount)}
            </h1>
            <p className="text-xs text-slate-500 tabular-nums">
              {group.code} · Month {group.currentMonth} of {group.durationMonths} · {group.members.length}/{group.maxMembers} Members
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopyInvite}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#047857] bg-[#ECFDF5] hover:bg-[#D1FAE5] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {copiedInvite ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copiedInvite ? 'Invite Link Copied!' : `Invite Link · ${group.inviteCode}`}</span>
        </button>
      </div>

      {/* 4 Horizontal Fintech Tabs */}
      <div className="border-b border-slate-200 overflow-x-auto">
        <div className="flex items-center gap-2 min-w-max">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'border-[#047857] text-[#047857]'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: Overview & Payments */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Hero Payment Card */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-[0_4px_20px_rgba(15,23,42,0.03)] space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#047857]">
                  Active Cycle · Month {activeRow.month} ({activeRow.dueDate})
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 mt-1">
                  {lang === 'ta' ? 'நடப்பு மாதக் கட்டணம் & பட்டுவாடா' : 'Current Installment & Payout'}
                </h2>
              </div>
              <ProgressRing current={group.currentMonth} total={group.durationMonths} size={64} strokeWidth={6} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-5 border-y border-slate-100">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  {getCadenceLabel(cadence, lang)} Payable (தொகை)
                </p>
                <p className="font-display text-3xl sm:text-4xl font-bold text-slate-900 tabular-nums mt-1">
                  {formatINR(cadenceAmt)}
                </p>
                <p className="text-xs text-slate-500 mt-1 tabular-nums">
                  Full Month {activeRow.month} total: {formatINR(activeRow.installment)}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-500">
                  Net Payout (கைக்கு வரும் தொகை)
                </p>
                <p className="font-display text-3xl sm:text-4xl font-bold text-[#D97706] tabular-nums mt-1">
                  {activeRow.isCompany || activeRow.payout === null
                    ? lang === 'ta'
                      ? 'நிறுவனம்'
                      : 'Company'
                    : formatINR(activeRow.payout)}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {activeRow.winner ? `Winner: ${activeRow.winner}` : 'Draw scheduled for the 10th'}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              {/* Interactive Daily / Weekly / Monthly Breakdown Switcher */}
              <div className="inline-flex p-1 bg-slate-100 rounded-xl w-fit">
                {(['daily', 'weekly', 'monthly'] as PaymentFrequency[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setCadence(f)}
                    className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                      cadence === f
                        ? 'bg-white text-[#047857] shadow-xs'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    {getCadenceLabel(f, lang)}
                  </button>
                ))}
              </div>

              {!group.joinedByClient && !isAdmin ? (
                <button
                  type="button"
                  onClick={() => onJoinCircle(group.id)}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#047857] hover:bg-[#065F46] text-white text-sm font-semibold rounded-xl cursor-pointer"
                >
                  <span>Join Circle</span>
                </button>
              ) : isPaid && !isAdmin ? (
                <div className="inline-flex items-center gap-2 px-5 py-3 bg-[#ECFDF5] text-[#047857] text-sm font-semibold rounded-xl">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Month {activeRow.month} Paid</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setReceiptData(null);
                    setPayModalOpen(true);
                  }}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#047857] hover:bg-[#065F46] text-white text-sm font-semibold rounded-xl shadow-[0_4px_14px_rgba(4,120,87,0.2)] transition-colors cursor-pointer"
                >
                  <IndianRupee className="w-4 h-4" />
                  <span>Pay Installment</span>
                </button>
              )}
            </div>
          </div>

          {/* Monthly Draw / Winner Spotlight Card */}
          <aside className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_4px_20px_rgba(15,23,42,0.03)] flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trophy className="w-4.5 h-4.5 text-[#D97706]" />
                <h3 className="font-display text-base font-bold text-slate-900">
                  Winner Spotlight
                </h3>
              </div>
              <span className="text-xs font-medium text-slate-500 tabular-nums">
                {completedWinners.length} draws
              </span>
            </div>

            <div className="space-y-3 flex-1">
              {completedWinners.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center">
                  No completed draws yet.
                </p>
              ) : (
                completedWinners.map((row) => (
                  <div
                    key={row.month}
                    className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/70 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-[#B45309] tabular-nums">
                        Month {row.month} · {row.dueDate}
                      </p>
                      <p className="text-sm font-bold text-slate-900 truncate mt-0.5">
                        {row.winner}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-bold text-[#047857] tabular-nums shrink-0">
                      {row.isCompany || row.payout === null ? 'Company' : formatINR(row.payout)}
                    </span>
                  </div>
                ))
              )}
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('schedule')}
              className="w-full py-2.5 text-xs font-semibold text-[#047857] bg-[#ECFDF5] hover:bg-[#D1FAE5] rounded-xl cursor-pointer"
            >
              View Full 12-Month Schedule →
            </button>
          </aside>
        </div>
      )}

      {/* TAB 2: 12-Month Schedule Table */}
      {activeTab === 'schedule' && (
        <section className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-[0_4px_20px_rgba(15,23,42,0.03)]">
          <div className="px-6 py-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                12-Month Chit Schedule Table
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {isAdmin
                  ? 'Click Edit on any row to adjust amounts or assign monthly winners.'
                  : 'Complete transparent breakdown of every installment and payout.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPosterOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 hover:border-[#047857] hover:text-[#047857] rounded-xl cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Poster Export</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse min-w-[680px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                  <th className="py-3.5 px-6 text-left font-semibold">தவணை / Month</th>
                  <th className="py-3.5 px-4 text-right font-semibold">தொகை / Payable</th>
                  <th className="py-3.5 px-4 text-right font-semibold">கைக்கு வரும் தொகை / Payout</th>
                  <th className="py-3.5 px-4 text-left font-semibold">Status / Winner</th>
                  {isAdmin && <th className="py-3.5 px-6 text-right font-semibold">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {group.schedule.map((row) => {
                  const isEditing = editingMonth === row.month;
                  const isCurrent = row.month === group.currentMonth;
                  return (
                    <tr
                      key={row.month}
                      className={
                        isCurrent
                          ? 'bg-[#ECFDF5]/60'
                          : row.isCompany
                          ? 'bg-amber-50/40'
                          : 'hover:bg-slate-50/70'
                      }
                    >
                      <td className="py-4 px-6">
                        <div className="font-semibold text-slate-900 tabular-nums">
                          M{row.month} · {row.labelEn}
                          {isCurrent && (
                            <span className="ml-2 text-[10px] font-bold text-[#047857] bg-emerald-100 px-2 py-0.5 rounded-full">
                              ACTIVE
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {row.labelTa} · {row.dueDate}
                        </div>
                      </td>

                      <td className="py-4 px-4 text-right font-mono tabular-nums">
                        {isEditing ? (
                          <input
                            type="number"
                            value={editInst}
                            onChange={(e) => setEditInst(e.target.value)}
                            className="w-28 ml-auto block px-2.5 py-1.5 text-right text-sm border border-[#047857] rounded-lg focus:outline-none"
                          />
                        ) : (
                          <span className="font-semibold text-slate-900">
                            {formatINR(row.installment)}
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-4 text-right font-mono tabular-nums">
                        {isEditing && !row.isCompany ? (
                          <input
                            type="number"
                            value={editPayout}
                            onChange={(e) => setEditPayout(e.target.value)}
                            className="w-32 ml-auto block px-2.5 py-1.5 text-right text-sm border border-[#047857] rounded-lg focus:outline-none"
                          />
                        ) : (
                          <span className="font-bold text-[#047857]">
                            {row.isCompany || row.payout === null
                              ? 'Company / நிறுவனம்'
                              : formatINR(row.payout)}
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-4">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editWinner}
                            onChange={(e) => setEditWinner(e.target.value)}
                            placeholder="Assign winner..."
                            className="w-full max-w-[200px] px-2.5 py-1.5 text-xs border border-[#047857] rounded-lg focus:outline-none"
                          />
                        ) : row.winner ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] bg-amber-50 border border-amber-200/70 px-2.5 py-1 rounded-full">
                            <Trophy className="w-3 h-3 text-[#D97706]" />
                            {row.winner}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">
                            {row.month < group.currentMonth ? 'Completed' : 'Upcoming Draw'}
                          </span>
                        )}
                      </td>

                      {isAdmin && (
                        <td className="py-4 px-6 text-right">
                          {isEditing ? (
                            <div className="inline-flex gap-1.5">
                              <button
                                type="button"
                                onClick={() => saveEditRow(row)}
                                className="p-1.5 bg-[#047857] text-white rounded-lg cursor-pointer"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingMonth(null)}
                                className="p-1.5 bg-slate-100 text-slate-600 rounded-lg cursor-pointer"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => startEditRow(row)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-[#047857] hover:bg-[#ECFDF5] rounded-lg cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 3: Circle Feed & Discussions (Modern Fintech Card Stream — NO Chat Bubbles) */}
      {activeTab === 'feed' && (
        <div className="max-w-3xl space-y-5">
          {/* Composer Card or Restricted Notice */}
          {!canPost ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-semibold text-slate-900">
                    Only Circle Admins can post updates
                  </p>
                  <p className="text-xs text-slate-500">
                    You can still request a chit bid or settle your installment anytime.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleRequestBid}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#B45309] bg-amber-50 border border-amber-200 hover:bg-amber-100 rounded-xl cursor-pointer"
              >
                <HandCoins className="w-4 h-4" />
                <span>Request Chit Bid</span>
              </button>
            </div>
          ) : (
            <form
              onSubmit={handlePostSubmit}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)] space-y-3"
            >
              <textarea
                rows={2}
                value={postText}
                onChange={(e) => setPostText(e.target.value)}
                placeholder="Ask a question, share an update, or post a payment note to the circle..."
                className="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#047857] resize-none"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleUploadReceiptToFeed}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#047857] hover:bg-[#ECFDF5] rounded-lg cursor-pointer"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Upload Receipt</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRequestBid}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#D97706] hover:bg-amber-50 rounded-lg cursor-pointer"
                  >
                    <HandCoins className="w-3.5 h-3.5" />
                    <span>Request Chit Bid</span>
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={!postText.trim()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#047857] hover:bg-[#065F46] disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-semibold rounded-xl cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Post Update</span>
                </button>
              </div>
            </form>
          )}

          {/* Clean Card-Based Activity Stream */}
          <div className="space-y-4">
            {feedPosts.map((post) => {
              if (post.type === 'system') {
                return (
                  <div
                    key={post.id}
                    className="px-4 py-2.5 rounded-xl bg-slate-100/80 border border-slate-200/60 flex items-center justify-between text-xs text-slate-500"
                  >
                    <span>{post.text}</span>
                    <span className="tabular-nums">{post.timestamp}</span>
                  </div>
                );
              }

              const replies = post.replies || [];
              const reactions = post.reactions || {};

              return (
                <article
                  key={post.id}
                  className={`bg-white rounded-2xl border p-5 shadow-[0_2px_10px_rgba(15,23,42,0.02)] space-y-3.5 ${
                    post.type === 'winner'
                      ? 'border-amber-300/80 bg-amber-50/30'
                      : post.pinned
                      ? 'border-emerald-300/80'
                      : 'border-slate-200/80'
                  }`}
                >
                  {/* Post Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-full text-xs font-bold text-white flex items-center justify-center shrink-0 ${
                          post.senderRole === 'admin' ? 'bg-[#D97706]' : 'bg-[#047857]'
                        }`}
                      >
                        {getInitials(post.senderName)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-slate-900">
                            {post.senderName}
                          </span>
                          {post.senderRole === 'admin' && (
                            <span className="text-[10px] font-semibold text-[#047857] bg-[#ECFDF5] px-2 py-0.5 rounded-full">
                              Circle Admin
                            </span>
                          )}
                          {post.pinned && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#B45309] bg-amber-100/80 px-2 py-0.5 rounded-full">
                              <Pin className="w-2.5 h-2.5" />
                              Pinned
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 tabular-nums">{post.timestamp}</p>
                      </div>
                    </div>

                    {isAdmin && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onMessageAction(group.id, post.id, 'pin')}
                          className={`p-1.5 rounded-lg cursor-pointer ${
                            post.pinned ? 'text-[#D97706] bg-amber-50' : 'text-slate-400 hover:bg-slate-100'
                          }`}
                          title={post.pinned ? 'Unpin' : 'Pin'}
                        >
                          <Pin className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onMessageAction(group.id, post.id, 'delete-everyone')}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Delete post"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Structured Post Body */}
                  {post.type === 'payment' && (
                    <div className="p-4 rounded-xl bg-[#ECFDF5]/70 border border-emerald-200/70 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#047857]">
                          <CheckCircle2 className="w-4 h-4" />
                          Verified Payment Receipt
                        </span>
                        <span className="font-mono text-base font-bold text-slate-900 tabular-nums">
                          {formatINR(post.amount || 0)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700">{post.text}</p>
                      {post.receiptRef && (
                        <p className="text-[11px] font-mono text-slate-500">Ref: {post.receiptRef}</p>
                      )}
                      {post.receiptImage && (
                        <img
                          src={post.receiptImage}
                          alt="Uploaded Receipt"
                          className="mt-2 rounded-lg max-h-48 object-cover border border-slate-200"
                        />
                      )}
                    </div>
                  )}

                  {post.type === 'winner' && (
                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-200/80 space-y-1">
                      <div className="flex items-center gap-2 text-xs font-bold text-[#B45309]">
                        <Trophy className="w-4 h-4 text-[#D97706]" />
                        Month {post.month} Chit Winner Announced
                      </div>
                      <p className="font-display text-lg font-bold text-slate-900">
                        {post.winnerName} · {post.payoutAmount ? formatINR(post.payoutAmount) : ''}
                      </p>
                      <p className="text-xs text-slate-700">{post.text}</p>
                    </div>
                  )}

                  {post.type === 'bid-request' && (
                    <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/60 text-xs text-slate-800 flex items-center gap-2">
                      <HandCoins className="w-4 h-4 text-[#D97706] shrink-0" />
                      <span>{post.text}</span>
                    </div>
                  )}

                  {(post.type === 'text' || post.type === 'schedule-share') && (
                    <p className="text-sm leading-relaxed text-slate-700 whitespace-pre-wrap">
                      {post.text}
                    </p>
                  )}

                  {/* Reactions & Reply Trigger Bar */}
                  <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {REACTION_EMOJIS.map((emoji) => {
                        const count = reactions[emoji] || 0;
                        return (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => onReactFeed(group.id, post.id, emoji)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs border transition-colors cursor-pointer ${
                              count > 0
                                ? 'bg-emerald-50 border-emerald-200 text-[#047857] font-semibold'
                                : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                            }`}
                          >
                            <span>{emoji}</span>
                            {count > 0 && <span className="tabular-nums">{count}</span>}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setReplyOpenFor((prev) => (prev === post.id ? null : post.id))
                      }
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-slate-500 hover:text-[#047857] rounded-lg cursor-pointer"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>{replies.length > 0 ? `${replies.length} Replies` : 'Reply'}</span>
                    </button>
                  </div>

                  {/* Reply Thread */}
                  {(replies.length > 0 || replyOpenFor === post.id) && (
                    <div className="pt-3 pl-4 border-l-2 border-slate-100 space-y-3">
                      {replies.map((rep) => (
                        <div key={rep.id} className="text-xs space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-slate-900">{rep.senderName}</span>
                            {rep.senderRole === 'admin' && (
                              <span className="text-[9px] font-semibold text-[#047857] bg-[#ECFDF5] px-1.5 py-0.5 rounded">
                                Admin
                              </span>
                            )}
                            <span className="text-slate-400 tabular-nums">{rep.timestamp}</span>
                          </div>
                          <p className="text-slate-600 leading-relaxed">{rep.text}</p>
                        </div>
                      ))}

                      {replyOpenFor === post.id && (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (!replyText.trim()) return;
                            onReplyFeed(group.id, post.id, replyText.trim());
                            setReplyText('');
                          }}
                          className="flex items-center gap-2"
                        >
                          <input
                            type="text"
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder="Write a reply..."
                            className="flex-1 px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-[#047857]"
                          />
                          <button
                            type="submit"
                            className="px-3 py-1.5 bg-[#047857] text-white text-xs font-semibold rounded-lg cursor-pointer"
                          >
                            Reply
                          </button>
                        </form>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: Members & Circle Settings */}
      {activeTab === 'members' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Searchable Member Directory Table */}
          <section className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-[0_4px_20px_rgba(15,23,42,0.03)]">
            <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[200px] max-w-xs">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                  placeholder="Search members..."
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#047857] focus:bg-white"
                />
              </div>

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setAddMemberOpen((p) => !p)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#047857] hover:bg-[#065F46] text-white text-xs font-semibold rounded-xl cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Member</span>
                </button>
              )}
            </div>

            {isAdmin && addMemberOpen && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newName.trim() || newPhone.replace(/\D/g, '').length < 10) return;
                  onAddMember(group.id, newName.trim(), newPhone.replace(/\D/g, '').slice(-10));
                  setNewName('');
                  setNewPhone('');
                  setAddMemberOpen(false);
                }}
                className="px-6 py-3 bg-slate-50 border-b border-slate-100 flex flex-wrap gap-2"
              >
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Full name"
                  className="flex-1 min-w-[140px] px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg"
                />
                <input
                  type="tel"
                  required
                  maxLength={10}
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="10-digit phone"
                  className="w-36 px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg tabular-nums"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#047857] text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Save
                </button>
              </form>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse min-w-[540px]">
                <thead>
                  <tr className="bg-slate-50/70 border-b border-slate-100 text-xs text-slate-500">
                    <th className="py-3 px-6 text-left font-semibold">Member</th>
                    <th className="py-3 px-4 text-left font-semibold">Role</th>
                    <th className="py-3 px-4 text-left font-semibold">Status</th>
                    {isAdmin && <th className="py-3 px-6 text-right font-semibold">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredMembers.map((member) => {
                    const roleLabel = member.isPrimaryAdmin
                      ? 'Primary Admin'
                      : member.isAdmin
                      ? 'Co-Admin'
                      : 'Member';
                    return (
                      <tr key={member.id} className="hover:bg-slate-50/60">
                        <td className="py-3.5 px-6">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-8 h-8 rounded-full text-[11px] font-bold text-white flex items-center justify-center shrink-0 ${
                                member.isAdmin ? 'bg-[#D97706]' : 'bg-[#047857]'
                              }`}
                            >
                              {getInitials(member.name)}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-900">{member.name}</p>
                              <p className="text-[11px] text-slate-500 tabular-nums">
                                +91 {member.phone} · {getCadenceLabel(member.frequency, lang)}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <span
                            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                              member.isPrimaryAdmin
                                ? 'bg-amber-100 text-[#B45309]'
                                : member.isAdmin
                                ? 'bg-emerald-100 text-[#047857]'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {roleLabel}
                          </span>
                        </td>

                        <td className="py-3.5 px-4">
                          <span
                            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                              member.status === 'paid'
                                ? 'bg-emerald-50 text-[#047857]'
                                : member.status === 'partial'
                                ? 'bg-amber-50 text-[#B45309]'
                                : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {member.status === 'paid'
                              ? 'Paid'
                              : member.status === 'partial'
                              ? 'Partial'
                              : 'Pending'}
                          </span>
                        </td>

                        {isAdmin && (
                          <td className="py-3.5 px-6 text-right relative">
                            <button
                              type="button"
                              onClick={() =>
                                setMemberMenuId((prev) => (prev === member.id ? null : member.id))
                              }
                              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>

                            {memberMenuId === member.id && (
                              <div className="absolute right-6 top-11 w-48 bg-white border border-slate-200 rounded-xl shadow-xl py-1.5 z-20 text-left text-xs">
                                {!member.isPrimaryAdmin && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onMemberAction(group.id, member, 'toggle-admin');
                                      setMemberMenuId(null);
                                    }}
                                    className="w-full flex items-center gap-2 px-3.5 py-2 hover:bg-slate-50 cursor-pointer"
                                  >
                                    <UserCheck className="w-3.5 h-3.5 text-[#047857]" />
                                    <span>
                                      {member.isAdmin ? 'Dismiss Co-Admin' : 'Make Co-Admin'}
                                    </span>
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    onMemberAction(
                                      group.id,
                                      member,
                                      member.status === 'paid' ? 'mark-pending' : 'mark-paid'
                                    );
                                    setMemberMenuId(null);
                                  }}
                                  className="w-full flex items-center gap-2 px-3.5 py-2 hover:bg-slate-50 cursor-pointer"
                                >
                                  <IndianRupee className="w-3.5 h-3.5 text-[#00B386]" />
                                  <span>
                                    {member.status === 'paid' ? 'Mark Pending' : 'Mark Paid'}
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    onMemberAction(group.id, member, 'assign-winner');
                                    setMemberMenuId(null);
                                  }}
                                  className="w-full flex items-center gap-2 px-3.5 py-2 hover:bg-amber-50 text-[#B45309] cursor-pointer"
                                >
                                  <Trophy className="w-3.5 h-3.5" />
                                  <span>Assign Month {group.currentMonth} Winner</span>
                                </button>
                                {!member.isPrimaryAdmin && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onMemberAction(group.id, member, 'remove');
                                      setMemberMenuId(null);
                                    }}
                                    className="w-full flex items-center gap-2 px-3.5 py-2 hover:bg-red-50 text-red-600 cursor-pointer"
                                  >
                                    <UserMinus className="w-3.5 h-3.5" />
                                    <span>Remove Member</span>
                                  </button>
                                )}
                              </div>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Circle Governance Card */}
          <aside className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_4px_20px_rgba(15,23,42,0.03)] space-y-5 h-fit">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Circle Governance
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Posting permissions, approvals, and circle controls.
              </p>
            </div>

            {/* Editable Circle Name / Details */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
              {editingMeta ? (
                <>
                  <input
                    type="text"
                    value={metaName}
                    onChange={(e) => setMetaName(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs font-semibold bg-white border border-[#047857] rounded-lg"
                  />
                  <textarea
                    rows={2}
                    value={metaDesc}
                    onChange={(e) => setMetaDesc(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg resize-none"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingMeta(false)}
                      className="px-2.5 py-1 text-xs text-slate-500 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveMeta}
                      className="px-3 py-1 text-xs font-semibold bg-[#047857] text-white rounded-lg cursor-pointer"
                    >
                      Save
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-bold text-slate-900">{group.nameEn}</p>
                    {canEditMeta && (
                      <button
                        type="button"
                        onClick={() => {
                          setMetaName(group.nameEn);
                          setMetaDesc(group.descriptionEn);
                          setEditingMeta(true);
                        }}
                        className="text-xs font-semibold text-[#047857] hover:underline cursor-pointer shrink-0"
                      >
                        Edit
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    {group.descriptionEn}
                  </p>
                </>
              )}
            </div>

            {/* Governance Switches */}
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-slate-900">
                    Allow All Members to Post in Feed
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Turn off to restrict feed to Circle Admins only.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!isAdmin}
                  onClick={() =>
                    onUpdatePermissions(group.id, {
                      ...group.permissions,
                      sendMessages: group.permissions.sendMessages === 'all' ? 'admins' : 'all',
                    })
                  }
                  className={`w-11 h-6 rounded-full transition-colors relative shrink-0 cursor-pointer disabled:opacity-50 ${
                    group.permissions.sendMessages === 'all' ? 'bg-[#00B386]' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      group.permissions.sendMessages === 'all' ? 'left-[22px]' : 'left-0.5'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-slate-900">
                    Require Admin Approval to Join
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Review invite requests before adding members.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!isAdmin}
                  onClick={() =>
                    onUpdatePermissions(group.id, {
                      ...group.permissions,
                      approveNewMembers: !group.permissions.approveNewMembers,
                    })
                  }
                  className={`w-11 h-6 rounded-full transition-colors relative shrink-0 cursor-pointer disabled:opacity-50 ${
                    group.permissions.approveNewMembers ? 'bg-[#00B386]' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      group.permissions.approveNewMembers ? 'left-[22px]' : 'left-0.5'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Danger Zone */}
            <div className="pt-4 border-t border-slate-100 space-y-2">
              {group.joinedByClient && !isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    onLeaveCircle(group.id);
                    onBack();
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-xl cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Leave Circle</span>
                </button>
              )}

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="w-full flex items-center justify-center gap-2 py-2.5 text-xs font-semibold text-red-600 border border-red-200 hover:bg-red-50 rounded-xl cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete Circle</span>
                </button>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Pay Installment + Downloadable / Shareable Digital Receipt Modal */}
      {payModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 shadow-2xl animate-fade-slide-up">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-slate-900">
                {receiptData ? 'Digital Receipt Issued' : 'Pay Installment'}
              </h3>
              <button
                type="button"
                onClick={() => setPayModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {receiptData ? (
              <div className="space-y-4">
                <div className="rounded-2xl border border-emerald-200 overflow-hidden">
                  <div className="bg-gradient-to-r from-[#047857] to-[#00B386] px-5 py-4 text-white flex items-center justify-between">
                    <div>
                      <p className="text-[11px] text-emerald-100">Sarveswaran Chit Funds</p>
                      <p className="font-display text-2xl font-bold tabular-nums">
                        {formatINR(receiptData.amount)}
                      </p>
                    </div>
                    <CheckCircle2 className="w-8 h-8 text-white/90" />
                  </div>
                  <div className="p-4 bg-white space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Reference</span>
                      <span className="font-mono font-semibold text-slate-900">{receiptData.ref}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Member</span>
                      <span className="font-semibold text-slate-900">{user.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Circle</span>
                      <span className="font-semibold text-slate-900">{group.code} · Month {activeRow.month}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Mode</span>
                      <span className="font-semibold text-slate-900">{receiptData.mode}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Date</span>
                      <span className="font-semibold text-slate-900">{receiptData.date}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleDownloadReceiptPNG}
                    className="flex items-center justify-center gap-1.5 py-2.5 bg-[#047857] hover:bg-[#065F46] text-white text-xs font-semibold rounded-xl cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download PNG</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleShareReceipt}
                    className="flex items-center justify-center gap-1.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>{receiptShared ? 'Copied!' : 'Share Receipt'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Circle</span>
                    <span className="font-semibold text-slate-900">{group.nameEn}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Cycle</span>
                    <span className="font-semibold text-slate-900 tabular-nums">
                      Month {activeRow.month} ({getCadenceLabel(cadence, lang)})
                    </span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 flex justify-between items-center">
                    <span className="text-sm font-semibold text-slate-900">Amount Payable</span>
                    <span className="font-display text-xl font-bold text-[#047857] tabular-nums">
                      {formatINR(activeRow.installment)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'upi', label: 'UPI / GPay' },
                    { id: 'bank', label: 'Bank NEFT' },
                    { id: 'cash', label: 'Cash Office' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPayMode(opt.id as 'upi' | 'bank' | 'cash')}
                      className={`py-2.5 text-xs font-semibold rounded-xl border cursor-pointer ${
                        payMode === opt.id
                          ? 'border-[#047857] bg-[#ECFDF5] text-[#047857]'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <ShieldCheck className="w-4 h-4 text-[#00B386] shrink-0" />
                  <span>Generates a downloadable digital receipt & posts to Circle Feed.</span>
                </div>

                <button
                  type="button"
                  onClick={handleConfirmPayment}
                  className="w-full py-3 bg-[#047857] hover:bg-[#065F46] text-white text-sm font-semibold rounded-xl cursor-pointer"
                >
                  Confirm Payment ({formatINR(activeRow.installment)})
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Delete Circle Confirmation Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-[60] bg-slate-900/50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white rounded-2xl p-6 shadow-2xl border border-slate-200">
            <h4 className="font-display font-bold text-base text-slate-900">
              Delete “{group.nameEn}”?
            </h4>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              This will permanently remove the circle schedule, feed posts, and member records from this device.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmDelete(false);
                  onDeleteCircle(group.id);
                  onBack();
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl cursor-pointer"
              >
                Delete Circle
              </button>
            </div>
          </div>
        </div>
      )}

      {posterOpen && (
        <PosterModal group={group} lang={lang} onClose={() => setPosterOpen(false)} />
      )}
    </div>
  );
};
