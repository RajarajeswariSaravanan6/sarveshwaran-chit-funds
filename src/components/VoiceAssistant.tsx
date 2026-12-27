import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Send, X, Volume2, ArrowRight } from 'lucide-react';
import { ChitGroup, VoiceLangCode } from '../types/chit';
import { formatINR } from '../utils/formatters';

interface VoiceAssistantProps {
  groups: ChitGroup[];
  onNavigateSlab: (groupId: string) => void;
  onJoinGroup: (groupId: string) => void;
  onOpenMyChits: () => void;
  onOpenAnnouncements: () => void;
  onTriggerPayInstallment: () => void;
  onTriggerCreateGroup: () => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

const VOICE_LANGS: Array<{
  code: VoiceLangCode;
  label: string;
  native: string;
  greeting: string;
  suggestions: string[];
}> = [
  {
    code: 'ta-IN',
    label: 'Tamil',
    native: 'தமிழ்',
    greeting: 'வணக்கம்! நான் சர்வேஸ்வரன் குரல் உதவியாளர். சீட்டு விவரம், குழுவில் சேர, அல்லது தவணை செலுத்த கேளுங்கள்.',
    suggestions: ['என் சீட்டு விவரம் காட்டு', '1.2 லட்சம் அட்டவணை', 'குழு 2 சேர்', 'தவணை செலுத்து'],
  },
  {
    code: 'ml-IN',
    label: 'Malayalam',
    native: 'മലയാളം',
    greeting: 'നമസ്കാരം! ചിട്ടി പട്ടിക കാണാനോ ഗ്രൂപ്പിൽ ചേരാനോ ചോദിക്കാം.',
    suggestions: ['1.2 ലക്ഷം ചിട്ടി പട്ടിക', 'ഗ്രൂപ്പ് 2 ചേരുക', 'അടവ് അടയ്ക്കുക'],
  },
  {
    code: 'te-IN',
    label: 'Telugu',
    native: 'తెలుగు',
    greeting: 'నమస్కారం! చిట్ పట్టిక చూడటానికి లేదా గ్రూప్‌లో చేరడానికి అడగండి.',
    suggestions: ['1.2 లక్షల చిట్ పట్టిక', 'గ్రూప్ 2 చేరండి', 'వాయిదా చెల్లించండి'],
  },
  {
    code: 'kn-IN',
    label: 'Kannada',
    native: 'ಕನ್ನಡ',
    greeting: 'ನಮಸ್ಕಾರ! ಚಿಟ್ ಪಟ್ಟಿ ನೋಡಲು ಅಥವಾ ಗುಂಪಿಗೆ ಸೇರಲು ಕೇಳಿ.',
    suggestions: ['1.2 ಲಕ್ಷ ಚಿಟ್ ಪಟ್ಟಿ', 'ಗುಂಪು 2 ಸೇರಿ', 'ಕಂತು ಪಾವತಿಸಿ'],
  },
  {
    code: 'en-IN',
    label: 'English',
    native: 'English',
    greeting: 'Hello! Ask me to view any chit slab table, join a group, check announcements, or pay your installment.',
    suggestions: ['Show 1.2 lakh chit table', 'Join Group 2', 'Pay installment', 'Show announcements'],
  },
];

export const VoiceAssistant: React.FC<VoiceAssistantProps> = ({
  groups,
  onNavigateSlab,
  onJoinGroup,
  onOpenMyChits,
  onOpenAnnouncements,
  onTriggerPayInstallment,
  onTriggerCreateGroup,
}) => {
  const [open, setOpen] = useState(false);
  const [voiceLang, setVoiceLang] = useState<VoiceLangCode>('ta-IN');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [query, setQuery] = useState('');
  const [transcript, setTranscript] = useState('');
  const [replyText, setReplyText] = useState(VOICE_LANGS[0].greeting);
  const [previewGroup, setPreviewGroup] = useState<ChitGroup | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const currentLangMeta = VOICE_LANGS.find((l) => l.code === voiceLang) || VOICE_LANGS[0];

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speak = (text: string, langCode: VoiceLangCode) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = langCode;
      utterance.rate = 0.98;
      const voices = window.speechSynthesis.getVoices();
      const match =
        voices.find((v) => v.lang.toLowerCase() === langCode.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(langCode.split('-')[0]));
      if (match) utterance.voice = match;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    } catch {
      setIsSpeaking(false);
    }
  };

  const localizedReply = (
    key: 'g1' | 'g2' | 'g3' | 'join2' | 'pay' | 'mychits' | 'ann' | 'create' | 'fallback',
    group?: ChitGroup
  ): string => {
    const activeRow = group?.schedule.find((r) => r.month === group.currentMonth) || group?.schedule[0];
    const amt = activeRow ? formatINR(activeRow.installment) : '';
    const payout = activeRow?.payout ? formatINR(activeRow.payout) : 'Company';

    const table: Record<VoiceLangCode, Record<typeof key, string>> = {
      'ta-IN': {
        g1: `குழு 1 (₹1,20,000 சீட்டு) திறக்கப்பட்டது. நடப்பு மாதத் தவணை ${amt}, கைக்கு வரும் தொகை ${payout}.`,
        g2: `குழு 2 (₹2,40,000 சீட்டு) திறக்கப்பட்டது. நடப்பு மாதத் தவணை ${amt}, கைக்கு வரும் தொகை ${payout}.`,
        g3: `குழு 3 (₹3,60,000 சீட்டு) திறக்கப்பட்டது. நடப்பு மாதத் தவணை ${amt}, கைக்கு வரும் தொகை ${payout}.`,
        join2: 'குழு 2 (₹2,40,000 சீட்டு) குழுவில் உங்களை இணைத்துவிட்டேன். குழு அறையைத் திறந்துள்ளேன்.',
        pay: 'தவணை கட்டணச் சாளரம் திறக்கப்பட்டுள்ளது. கட்டணத்தை உறுதிப்படுத்தலாம்.',
        mychits: 'உங்கள் செயல்பாட்டில் உள்ள சீட்டுகள் காட்டப்படுகின்றன.',
        ann: 'நிர்வாகியின் முக்கிய அறிவிப்புகள் திறக்கப்பட்டுள்ளன.',
        create: 'புதிய தனிப்பயன் குழு உருவாக்கும் படிவம் திறக்கப்பட்டுள்ளது.',
        fallback: 'மன்னிக்கவும், புரியவில்லை. "1.2 லட்சம் அட்டவணை", "குழு 2 சேர்" அல்லது "தவணை செலுத்து" என்று கேளுங்கள்.',
      },
      'ml-IN': {
        g1: `ഗ്രൂപ്പ് 1 (₹1,20,000 ചിട്ടി) തുറന്നു. ഈ മാസത്തെ അടവ് ${amt}, ലഭിക്കുന്ന തുക ${payout}.`,
        g2: `ഗ്രൂപ്പ് 2 (₹2,40,000 ചിട്ടി) തുറന്നു. ഈ മാസത്തെ അടവ് ${amt}, ലഭിക്കുന്ന തുക ${payout}.`,
        g3: `ഗ്രൂപ്പ് 3 (₹3,60,000 ചിട്ടി) തുറന്നു. ഈ മാസത്തെ അടവ് ${amt}, ലഭിക്കുന്ന തുക ${payout}.`,
        join2: 'നിങ്ങളെ ഗ്രൂപ്പ് 2-ൽ (₹2,40,000) ചേർത്തു.',
        pay: 'അടവ് പേയ്‌മെന്റ് വിൻഡോ തുറന്നു.',
        mychits: 'നിങ്ങളുടെ സജീവ ചിട്ടികൾ കാണിക്കുന്നു.',
        ann: 'പ്രധാന അറിയിപ്പുകൾ തുറന്നു.',
        create: 'പുതിയ ഗ്രൂപ്പ് അഭ്യർത്ഥന ഫോം തുറന്നു.',
        fallback: '1.2 ലക്ഷം ചിട്ടി പട്ടിക, ഗ്രൂപ്പ് 2 ചേരുക, അല്ലെങ്കിൽ അടവ് അടയ്ക്കുക എന്ന് ചോദിക്കൂ.',
      },
      'te-IN': {
        g1: `గ్రూప్ 1 (₹1,20,000 చిట్) తెరవబడింది. ఈ నెల వాయిదా ${amt}, వచ్చే మొత్తం ${payout}.`,
        g2: `గ్రూప్ 2 (₹2,40,000 చిట్) తెరవబడింది. ఈ నెల వాయిదా ${amt}, వచ్చే మొత్తం ${payout}.`,
        g3: `గ్రూప్ 3 (₹3,60,000 చిట్) తెరవబడింది. ఈ నెల వాయిదా ${amt}, వచ్చే మొత్తం ${payout}.`,
        join2: 'మిమ్మల్ని గ్రూప్ 2 (₹2,40,000) లో చేర్చాము.',
        pay: 'వాయిదా చెల్లింపు విండో తెరవబడింది.',
        mychits: 'మీ యాక్టివ్ చిట్‌లు చూపించబడుతున్నాయి.',
        ann: 'ముఖ్య ప్రకటనలు తెరవబడ్డాయి.',
        create: 'కొత్త గ్రూప్ ఫారమ్ తెరవబడింది.',
        fallback: 'దయచేసి "1.2 లక్షల చిట్ పట్టిక", "గ్రూప్ 2 చేరండి", లేదా "వాయిదా చెల్లించండి" అని అడగండి.',
      },
      'kn-IN': {
        g1: `ಗುಂಪು 1 (₹1,20,000 ಚಿಟ್) ತೆರೆಯಲಾಗಿದೆ. ಈ ತಿಂಗಳ ಕಂತು ${amt}, ಕೈಗೆ ಬರುವ ಮೊತ್ತ ${payout}.`,
        g2: `ಗುಂಪು 2 (₹2,40,000 ಚಿಟ್) ತೆರೆಯಲಾಗಿದೆ. ಈ ತಿಂಗಳ ಕಂತು ${amt}, ಕೈಗೆ ಬರುವ ಮೊತ್ತ ${payout}.`,
        g3: `ಗುಂಪು 3 (₹3,60,000 ಚಿಟ್) ತೆರೆಯಲಾಗಿದೆ. ಈ ತಿಂಗಳ ಕಂತು ${amt}, ಕೈಗೆ ಬರುವ ಮೊತ್ತ ${payout}.`,
        join2: 'ನಿಮ್ಮನ್ನು ಗುಂಪು 2 (₹2,40,000) ಕ್ಕೆ ಸೇರಿಸಲಾಗಿದೆ.',
        pay: 'ಕಂತು ಪಾವತಿ ವಿಂಡೋ ತೆರೆಯಲಾಗಿದೆ.',
        mychits: 'ನಿಮ್ಮ ಸಕ್ರಿಯ ಚಿಟ್‌ಗಳನ್ನು ತೋರಿಸಲಾಗುತ್ತಿದೆ.',
        ann: 'ಪ್ರಕಟಣೆಗಳು ತೆರೆಯಲ್ಪಟ್ಟಿವೆ.',
        create: 'ಹೊಸ ಗುಂಪಿನ ಫಾರ್ಮ್ ತೆರೆಯಲಾಗಿದೆ.',
        fallback: 'ದಯವಿಟ್ಟು "1.2 ಲಕ್ಷ ಚಿಟ್ ಪಟ್ಟಿ", "ಗುಂಪು 2 ಸೇರಿ", ಅಥವಾ "ಕಂತು ಪಾವತಿಸಿ" ಎಂದು ಕೇಳಿ.',
      },
      'en-IN': {
        g1: `Opened Group 1 (₹1,20,000 slab). Current month payable is ${amt} and payout is ${payout}.`,
        g2: `Opened Group 2 (₹2,40,000 slab). Current month payable is ${amt} and payout is ${payout}.`,
        g3: `Opened Group 3 (₹3,60,000 slab). Current month payable is ${amt} and payout is ${payout}.`,
        join2: 'I have added you to Group 2 (₹2,40,000 slab) and opened the group room.',
        pay: 'Opening the installment payment sheet now.',
        mychits: 'Here are your active chit groups.',
        ann: 'Opening the latest announcements from Admin.',
        create: 'Opening the Create Custom Group proposal form.',
        fallback: 'Try asking: "Show 1.2 lakh chit table", "Join Group 2", "Pay installment", or "Show announcements".',
      },
    };
    return table[voiceLang][key];
  };

  const processCommand = (raw: string) => {
    const text = raw.trim();
    if (!text) return;
    setTranscript(text);
    const lower = text.toLowerCase();

    const g1 = groups[0];
    const g2 = groups[1];
    const g3 = groups[2];

    const isJoin =
      lower.includes('join') ||
      lower.includes('சேர்') ||
      lower.includes('ചേര') ||
      lower.includes('చేర') ||
      lower.includes('ಸೇರಿ');
    const isPay =
      lower.includes('pay') ||
      lower.includes('installment') ||
      lower.includes('செலுத்து') ||
      lower.includes('கட்டணம்') ||
      lower.includes('അട') ||
      lower.includes('చెల్లి') ||
      lower.includes('ಪಾವತಿ');
    const isAnn =
      lower.includes('announce') ||
      lower.includes('news') ||
      lower.includes('அறிவிப்பு') ||
      lower.includes('അറിയിപ്പ്') ||
      lower.includes('ప్రకటన') ||
      lower.includes('ಪ್ರಕಟಣೆ');
    const isCreate =
      lower.includes('create') ||
      lower.includes('new group') ||
      lower.includes('புதிய குழு') ||
      lower.includes('പുതിയ ഗ്രൂപ്പ്');
    const isMyChits =
      lower.includes('my chit') ||
      lower.includes('my group') ||
      lower.includes('என் சீட்டு') ||
      lower.includes('எனது சீட்டு') ||
      lower.includes('സജീവ') ||
      lower.includes('యాక్టివ్') ||
      lower.includes('ಸಕ್ರಿಯ');

    let response = '';

    if (isJoin && (lower.includes('2') || lower.includes('2.4') || lower.includes('two') || lower.includes('இரண்டு'))) {
      if (g2) {
        onJoinGroup(g2.id);
        setPreviewGroup(g2);
        response = localizedReply('join2', g2);
      }
    } else if (isPay) {
      onTriggerPayInstallment();
      setPreviewGroup(g1 || null);
      response = localizedReply('pay', g1);
    } else if (lower.includes('3.6') || lower.includes('360') || lower.includes('group 3') || lower.includes('குழு 3') || lower.includes('ഗ്രൂപ്പ് 3') || lower.includes('గ్రూప్ 3') || lower.includes('ಗುಂಪು 3')) {
      if (g3) {
        onNavigateSlab(g3.id);
        setPreviewGroup(g3);
        response = localizedReply('g3', g3);
      }
    } else if (lower.includes('2.4') || lower.includes('240') || lower.includes('group 2') || lower.includes('குழு 2') || lower.includes('ഗ്രൂപ്പ് 2') || lower.includes('గ్రూప్ 2') || lower.includes('ಗುಂಪು 2')) {
      if (g2) {
        onNavigateSlab(g2.id);
        setPreviewGroup(g2);
        response = localizedReply('g2', g2);
      }
    } else if (lower.includes('1.2') || lower.includes('120') || lower.includes('group 1') || lower.includes('குழு 1') || lower.includes('லட்சம்') || lower.includes('ലക്ഷം') || lower.includes('లక్ష') || lower.includes('ಲಕ್ಷ') || lower.includes('table') || lower.includes('அட்டவணை') || lower.includes('പട്ടിക') || lower.includes('పట్టిక') || lower.includes('ಪಟ್ಟಿ')) {
      if (g1) {
        onNavigateSlab(g1.id);
        setPreviewGroup(g1);
        response = localizedReply('g1', g1);
      }
    } else if (isMyChits) {
      onOpenMyChits();
      setPreviewGroup(groups.find((g) => g.joinedByClient) || g1 || null);
      response = localizedReply('mychits');
    } else if (isAnn) {
      onOpenAnnouncements();
      setPreviewGroup(null);
      response = localizedReply('ann');
    } else if (isCreate) {
      onTriggerCreateGroup();
      setPreviewGroup(null);
      response = localizedReply('create');
    } else {
      setPreviewGroup(null);
      response = localizedReply('fallback');
    }

    setReplyText(response);
    speak(response, voiceLang);
  };

  const toggleListening = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    if (!SpeechRec) {
      setReplyText(
        voiceLang === 'ta-IN'
          ? 'இந்த உலாவியில் குரல் உள்ளீடு ஆதரிக்கப்படவில்லை. கீழே தட்டச்சு செய்து கேளுங்கள்.'
          : 'Voice recognition is unavailable in this browser. Please type your command below.'
      );
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = voiceLang;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const spoken = event.results?.[0]?.[0]?.transcript || '';
      if (spoken) {
        processCommand(spoken);
      }
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognitionRef.current = recognition;
    setIsListening(true);
    try {
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  const handleLangSelect = (code: VoiceLangCode) => {
    setVoiceLang(code);
    const meta = VOICE_LANGS.find((l) => l.code === code) || VOICE_LANGS[0];
    setReplyText(meta.greeting);
    setTranscript('');
  };

  return (
    <>
      {/* Attractive Custom SVG Emerald-and-Gold Orb */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open Multilingual Voice Assistant"
        className="no-print fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full flex items-center justify-center shadow-[0_10px_30px_rgba(4,120,87,0.38)] hover:scale-105 active:scale-95 transition-transform cursor-pointer group"
        style={{
          background: 'radial-gradient(circle at 30% 28%, #00B386 0%, #047857 62%, #022C22 100%)',
        }}
      >
        <span
          className="absolute inset-0 rounded-full border-2 border-[#F59E0B]/60 animate-orb-ring pointer-events-none"
          aria-hidden="true"
        />
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none" aria-hidden="true">
          {/* Soundwave / Microphone outer arc */}
          <path
            d="M7 18C7 11.9249 11.9249 7 18 7"
            stroke="#FBBF24"
            strokeWidth="1.7"
            strokeLinecap="round"
            opacity="0.9"
          />
          <path
            d="M29 18C29 24.0751 24.0751 29 18 29"
            stroke="#6EE7B7"
            strokeWidth="1.7"
            strokeLinecap="round"
            opacity="0.9"
          />
          <circle cx="18" cy="18" r="10.5" stroke="rgba(255,255,255,0.28)" strokeWidth="1" strokeDasharray="3 3" />
          {/* Four-point Gemini-style sparkle star */}
          <path
            d="M18 8.5C18.7 13.7 22.3 17.3 27.5 18C22.3 18.7 18.7 22.3 18 27.5C17.3 22.3 13.7 18.7 8.5 18C13.7 17.3 17.3 13.7 18 8.5Z"
            fill="#FFFFFF"
          />
          <circle cx="24.5" cy="11.5" r="1.7" fill="#FBBF24" />
        </svg>
      </button>

      {/* Gemini Live-Style Slide-Up Assistant Sheet */}
      {open && (
        <aside className="no-print fixed bottom-24 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[390px] bg-white border border-[#E9ECEF] rounded-3xl shadow-[0_20px_60px_rgba(2,44,34,0.18)] overflow-hidden animate-fade-slide-up">
          {/* Header */}
          <div className="px-5 py-4 bg-gradient-to-r from-[#047857] to-[#065F46] text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M12 2C12.8 7.5 16.5 11.2 22 12C16.5 12.8 12.8 16.5 12 22C11.2 16.5 7.5 12.8 2 12C7.5 11.2 11.2 7.5 12 2Z"
                    fill="#FBBF24"
                  />
                </svg>
              </div>
              <div>
                <h3 className="font-display text-sm font-bold leading-tight">
                  Sarveswaran Voice
                </h3>
                <p className="text-[11px] text-emerald-100">
                  {currentLangMeta.native} · {isListening ? 'Listening...' : isSpeaking ? 'Speaking...' : 'Free Browser Voice'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-full hover:bg-white/15 transition-colors cursor-pointer"
              aria-label="Close voice assistant"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5 space-y-4">
            {/* Quick South Indian Language Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {VOICE_LANGS.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => handleLangSelect(l.code)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    voiceLang === l.code
                      ? 'bg-[#047857] text-white'
                      : 'bg-[#F3F4F6] text-[#4B5563] hover:text-[#111827]'
                  }`}
                >
                  {l.native}
                </button>
              ))}
            </div>

            {/* Animated Audio Wave Visualizer */}
            <div className="flex items-center justify-center gap-1.5 h-10 bg-[#F8F9FA] rounded-2xl border border-[#E9ECEF]">
              {[0, 1, 2, 3, 4, 5, 6].map((bar) => (
                <span
                  key={bar}
                  className={`w-1 rounded-full transition-all ${
                    isListening
                      ? 'h-6 bg-[#D97706] animate-voice-wave'
                      : isSpeaking
                      ? 'h-6 bg-[#00B386] animate-voice-wave'
                      : 'h-2 bg-[#D1D5DB]'
                  }`}
                  style={{
                    animationDelay: `${bar * 0.1}s`,
                  }}
                />
              ))}
            </div>

            {/* Transcript & Response */}
            <div className="space-y-2.5 max-h-44 overflow-y-auto">
              {transcript && (
                <div className="flex justify-end">
                  <div className="px-3.5 py-2 rounded-2xl bg-[#ECFDF5] text-[#065F46] text-xs font-medium max-w-[85%]">
                    “{transcript}”
                  </div>
                </div>
              )}

              <div className="flex items-start gap-2">
                <Volume2 className="w-4 h-4 text-[#047857] shrink-0 mt-0.5" />
                <p className="text-xs leading-relaxed text-[#374151]">{replyText}</p>
              </div>

              {/* Contextual Chit Card inside Assistant */}
              {previewGroup && (
                <button
                  type="button"
                  onClick={() => onNavigateSlab(previewGroup.id)}
                  className="w-full text-left p-3 rounded-xl bg-[#F8F9FA] border border-[#E9ECEF] hover:border-[#047857] transition-colors flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div>
                    <p className="text-xs font-bold text-[#111827]">{previewGroup.nameEn}</p>
                    <p className="text-[11px] text-[#047857] font-mono tabular-nums mt-0.5">
                      {formatINR(previewGroup.slabAmount)} · Month {previewGroup.currentMonth} Payable:{' '}
                      {formatINR(
                        (previewGroup.schedule.find((r) => r.month === previewGroup.currentMonth) ||
                          previewGroup.schedule[0]
                        ).installment
                      )}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#047857] shrink-0" />
                </button>
              )}
            </div>

            {/* Quick Suggestion Chips */}
            <div className="flex flex-wrap gap-1.5">
              {currentLangMeta.suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => processCommand(suggestion)}
                  className="px-2.5 py-1.5 text-[11px] font-medium bg-[#F8F9FA] border border-[#E5E7EB] hover:border-[#047857] hover:text-[#047857] rounded-lg text-[#4B5563] transition-colors cursor-pointer"
                >
                  {suggestion}
                </button>
              ))}
            </div>

            {/* Voice Mic + Text Fallback Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!query.trim()) return;
                processCommand(query);
                setQuery('');
              }}
              className="flex items-center gap-2 pt-1"
            >
              <button
                type="button"
                onClick={toggleListening}
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                  isListening
                    ? 'bg-[#D97706] text-white'
                    : 'bg-[#047857] hover:bg-[#065F46] text-white'
                }`}
                title={isListening ? 'Stop listening' : 'Start speaking'}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  voiceLang === 'ta-IN'
                    ? 'பேசுங்கள் அல்லது தட்டச்சு செய்யுங்கள்...'
                    : 'Speak or type a command...'
                }
                className="flex-1 px-3.5 py-2.5 text-xs bg-[#F8F9FA] border border-[#E5E7EB] rounded-xl focus:outline-none focus:border-[#047857] focus:bg-white"
              />

              <button
                type="submit"
                disabled={!query.trim()}
                className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#F3F4F6] text-[#374151] hover:bg-[#ECFDF5] hover:text-[#047857] disabled:opacity-40 shrink-0 cursor-pointer"
                aria-label="Send command"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </aside>
      )}
    </>
  );
};
