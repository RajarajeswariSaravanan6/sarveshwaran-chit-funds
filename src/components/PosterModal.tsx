import React from 'react';
import { Printer, X, Phone, ShieldCheck } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { ChitGroup, Language } from '../types/chit';
import { formatINR } from '../utils/formatters';

interface PosterModalProps {
  group: ChitGroup;
  lang: Language;
  onClose: () => void;
}

export const PosterModal: React.FC<PosterModalProps> = ({ group, lang, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl overflow-hidden my-8 animate-fade-slide-up">
        {/* Non-print toolbar */}
        <div className="no-print px-6 py-4 bg-[#F8F9FA] border-b border-[#E9ECEF] flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-[#111827]">
              {lang === 'ta' ? 'அச்சு / போஸ்டர் முன்னோட்டம்' : 'Print / Poster Preview'}
            </p>
            <p className="text-xs text-[#6B7280]">
              {lang === 'ta' ? 'PDF ஆக சேமிக்க அல்லது அச்சிட கீழே கிளிக் செய்யவும்.' : 'Save as PDF or print a clean handout for members.'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex items-center gap-2 px-4 py-2 bg-[#047857] hover:bg-[#065F46] text-white text-xs font-semibold rounded-xl cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>{lang === 'ta' ? 'அச்சிடு / PDF' : 'Print / Save PDF'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-[#6B7280] hover:bg-[#E5E7EB] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Poster Area */}
        <div id="print-poster-root" className="bg-white">
          <div className="bg-gradient-to-r from-[#047857] via-[#065F46] to-[#022C22] text-white px-8 py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <BrandMark size={48} variant="light" />
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight">
                  Sarveswaran Chit Funds
                </h2>
                <p className="text-emerald-100 text-sm">
                  சர்வேஸ்வரன் சிட் ஃபண்ட்ஸ் · {lang === 'ta' ? 'நம்பகமான சீட்டு சேமிப்பு' : 'Trusted Community Savings'}
                </p>
              </div>
            </div>
            <div className="sm:text-right">
              <p className="text-xs text-[#FBBF24] font-semibold uppercase tracking-wider">
                {group.code} · {group.durationMonths} Months
              </p>
              <p className="font-display text-3xl font-bold tabular-nums mt-0.5">
                {formatINR(group.slabAmount)}
              </p>
            </div>
          </div>

          <div className="p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-5 pb-4 border-b border-[#E9ECEF]">
              <div>
                <h3 className="font-display text-lg font-bold text-[#111827]">
                  {group.nameEn}
                </h3>
                <p className="text-sm text-[#4B5563]">{group.nameTa}</p>
              </div>
              <div className="text-xs text-[#6B7280] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#047857]" />
                <span>Fixed Monthly Transparent Schedule</span>
              </div>
            </div>

            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-[#ECFDF5] text-[#065F46] border-y border-[#A7F3D0]">
                  <th className="py-3 px-4 text-left font-semibold">தவணை / Installment</th>
                  <th className="py-3 px-4 text-right font-semibold">தொகை / Payable</th>
                  <th className="py-3 px-4 text-right font-semibold">கைக்கு வரும் தொகை / Payout</th>
                  <th className="py-3 px-4 text-left font-semibold">குறிப்பு / Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9ECEF]">
                {group.schedule.map((row) => (
                  <tr key={row.month} className={row.isCompany ? 'bg-[#FFFBEB]' : ''}>
                    <td className="py-2.5 px-4 font-semibold text-[#111827] tabular-nums">
                      M{row.month} — {row.labelEn} / {row.labelTa}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono font-semibold text-[#111827] tabular-nums">
                      {formatINR(row.installment)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono font-bold text-[#047857] tabular-nums">
                      {row.isCompany || row.payout === null ? 'Company / நிறுவனம்' : formatINR(row.payout)}
                    </td>
                    <td className="py-2.5 px-4 text-xs text-[#6B7280]">
                      {row.winner || row.dueDate}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-6 pt-4 border-t border-[#E9ECEF] flex flex-wrap items-center justify-between gap-3 text-xs text-[#6B7280]">
              <span>Every month due on the 10th · Instant digital receipts inside the app.</span>
              <span className="flex items-center gap-1.5 font-semibold text-[#111827]">
                <Phone className="w-3.5 h-3.5 text-[#047857]" />
                +91 94430 01122
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
