import React, { useState } from 'react';
import { X, CheckCircle2 } from 'lucide-react';
import { Language, PaymentFrequency, UserRole } from '../types/chit';
import { getCadenceLabel } from '../utils/formatters';

interface CreateGroupModalProps {
  lang: Language;
  role: UserRole;
  defaultFrequency: PaymentFrequency;
  onSubmit: (payload: {
    groupName: string;
    icon: string;
    targetAmount: number;
    durationMonths: number;
    frequency: PaymentFrequency;
    notes: string;
  }) => void;
  onClose: () => void;
}

const ICONS = ['💰', '🏦', '🏆', '🏪', '🏠', '🎓', '🪙', '💎'];

export const CreateGroupModal: React.FC<CreateGroupModalProps> = ({
  lang,
  role,
  defaultFrequency,
  onSubmit,
  onClose,
}) => {
  const [icon, setIcon] = useState('💰');
  const [groupName, setGroupName] = useState('');
  const [targetAmount, setTargetAmount] = useState('180000');
  const [durationMonths, setDurationMonths] = useState('12');
  const [frequency, setFrequency] = useState<PaymentFrequency>(defaultFrequency);
  const [notes, setNotes] = useState('');
  const [done, setDone] = useState(false);

  const handleForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) return;
    onSubmit({
      groupName: groupName.trim(),
      icon,
      targetAmount: Math.max(50000, Number(targetAmount) || 120000),
      durationMonths: Math.max(6, Number(durationMonths) || 12),
      frequency,
      notes: notes.trim(),
    });
    setDone(true);
    setTimeout(() => onClose(), 900);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-[#E9ECEF] p-6 shadow-2xl animate-fade-slide-up">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display text-lg font-bold text-[#111827]">
              {role === 'admin'
                ? lang === 'ta'
                  ? 'புதிய சீட்டு குழு உருவாக்கு'
                  : 'Create Active Chit Group'
                : lang === 'ta'
                ? 'புதிய குழு கோரிக்கை'
                : 'Request Custom Chit Group'}
            </h3>
            <p className="text-xs text-[#6B7280] mt-0.5">
              {role === 'admin'
                ? 'Published immediately to the Sarveswaran Chit Community.'
                : 'Admin will review and activate your group inside the community.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#6B7280] hover:bg-[#F3F4F6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {done ? (
          <div className="py-8 text-center">
            <CheckCircle2 className="w-12 h-12 text-[#00B386] mx-auto mb-3" />
            <p className="font-display font-bold text-base text-[#111827]">
              {role === 'admin' ? 'Group Created & Live!' : 'Request Sent to Admin!'}
            </p>
            <p className="text-xs text-[#6B7280] mt-1">
              {role === 'admin'
                ? 'Members can now view and join the group.'
                : 'Switch to Admin Console anytime to approve & publish.'}
            </p>
          </div>
        ) : (
          <form onSubmit={handleForm} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1.5">
                Group Icon
              </label>
              <div className="flex items-center gap-2 flex-wrap">
                {ICONS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setIcon(emoji)}
                    className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center border transition-all cursor-pointer ${
                      icon === emoji
                        ? 'border-[#047857] bg-[#ECFDF5] scale-105'
                        : 'border-[#E5E7EB] hover:bg-[#F9FAFB]'
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1.5">
                Group Name
              </label>
              <input
                type="text"
                required
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="e.g. Madurai Family ₹1.8L Circle"
                className="w-full px-3.5 py-2.5 text-sm border border-[#E5E7EB] rounded-xl focus:outline-none focus:border-[#047857]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#374151] mb-1.5">
                  Chit Value (₹)
                </label>
                <input
                  type="number"
                  min={50000}
                  step={10000}
                  required
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-[#E5E7EB] rounded-xl focus:outline-none focus:border-[#047857]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#374151] mb-1.5">
                  Duration
                </label>
                <select
                  value={durationMonths}
                  onChange={(e) => setDurationMonths(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E5E7EB] rounded-xl bg-white focus:outline-none focus:border-[#047857]"
                >
                  <option value="10">10 Months</option>
                  <option value="12">12 Months</option>
                  <option value="15">15 Months</option>
                  <option value="20">20 Months</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1.5">
                Payment Cycle
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['daily', 'weekly', 'monthly'] as PaymentFrequency[]).map((freq) => (
                  <button
                    key={freq}
                    type="button"
                    onClick={() => setFrequency(freq)}
                    className={`py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
                      frequency === freq
                        ? 'border-[#047857] bg-[#ECFDF5] text-[#047857]'
                        : 'border-[#E5E7EB] text-[#4B5563]'
                    }`}
                  >
                    {getCadenceLabel(freq, lang)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#374151] mb-1.5">
                Description / Notes
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Start date, payout preference, or member count..."
                className="w-full px-3.5 py-2 text-sm border border-[#E5E7EB] rounded-xl focus:outline-none focus:border-[#047857] resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#047857] hover:bg-[#065F46] text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
            >
              {role === 'admin' ? 'Create & Publish Group' : 'Submit Group Request'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
