import React, { useState } from 'react';
import { X, CheckCircle2 } from 'lucide-react';
import { Language, PaymentFrequency, UserProfile } from '../types/chit';
import { getCadenceLabel } from '../utils/formatters';

interface ProfileSettingsModalProps {
  user: UserProfile;
  lang: Language;
  onSave: (updates: Partial<UserProfile>) => void;
  onClose: () => void;
}

export const ProfileSettingsModal: React.FC<ProfileSettingsModalProps> = ({
  user,
  lang,
  onSave,
  onClose,
}) => {
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [frequency, setFrequency] = useState<PaymentFrequency>(user.paymentFrequency);
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ name: name.trim() || user.name, phone: phone.trim() || user.phone, paymentFrequency: frequency });
    setSaved(true);
    setTimeout(() => onClose(), 650);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-[#E9ECEF] rounded-2xl p-6 shadow-xl animate-fade-slide-up">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display text-lg font-bold text-[#111827]">
            {lang === 'ta' ? 'சுயவிவர அமைப்புகள்' : 'Profile Settings'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1.5">
              {lang === 'ta' ? 'முழுப் பெயர்' : 'Full Name'}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#E5E7EB] rounded-xl focus:outline-none focus:border-[#047857]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1.5">
              {lang === 'ta' ? 'மின்னஞ்சல்' : 'Email Address'}
            </label>
            <input
              type="email"
              value={user.email}
              disabled
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F9FA] text-[#6B7280] border border-[#E5E7EB] rounded-xl cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#374151] mb-1.5">
              {lang === 'ta' ? 'மொபைல் எண் (+91)' : 'Mobile Number (+91)'}
            </label>
            <input
              type="tel"
              maxLength={10}
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
              className="w-full px-3.5 py-2.5 text-sm tabular-nums border border-[#E5E7EB] rounded-xl focus:outline-none focus:border-[#047857]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#374151] mb-2">
              {lang === 'ta' ? 'விருப்பமான கட்டண முறை' : 'Preferred Payment Frequency'}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['daily', 'weekly', 'monthly'] as PaymentFrequency[]).map((freq) => (
                <button
                  key={freq}
                  type="button"
                  onClick={() => setFrequency(freq)}
                  className={`py-2.5 px-3 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
                    frequency === freq
                      ? 'border-[#047857] bg-[#ECFDF5] text-[#047857]'
                      : 'border-[#E5E7EB] text-[#4B5563] hover:border-[#D1D5DB]'
                  }`}
                >
                  {getCadenceLabel(freq, lang)}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-[#4B5563] hover:bg-[#F3F4F6] rounded-xl cursor-pointer"
            >
              {lang === 'ta' ? 'ரத்து செய்' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white bg-[#047857] hover:bg-[#065F46] rounded-xl cursor-pointer"
            >
              {saved && <CheckCircle2 className="w-4 h-4" />}
              <span>{saved ? (lang === 'ta' ? 'சேமிக்கப்பட்டது' : 'Saved') : lang === 'ta' ? 'மாற்றங்களைச் சேமி' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
