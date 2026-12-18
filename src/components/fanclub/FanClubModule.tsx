import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Gift,
  HelpCircle,
  MessageCircle,
  Send,
  Share2,
  ShieldCheck,
  Sparkles,
  ThumbsUp,
} from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import { COPY } from '../../data/i18n';
import { HALIMA_PRODUCTS, ILLUSTRATIVE_REWARDS, INITIAL_CAMPAIGNS } from '../../data/seedData';
import { ProductCategory } from '../../types/ecosystem';
import { StatusBadge } from '../ui/SharedUI';

const FAN_INTERESTS: ProductCategory[] = [
  'Chargers and Power Banks',
  'Halima Mobile',
  'Audio Accessories',
  'Batteries and Data Cables',
  'Lights and Switches',
  'Home Appliances',
];

export function FanClubRegistration() {
  const { language, registerFanMember, navigate } = useEcosystem();
  const t = COPY[language];

  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('+880 17');
  const [whatsapp, setWhatsapp] = useState('+880 17');
  const [location, setLocation] = useState('Dhaka');
  const [customerType, setCustomerType] = useState<'Consumer' | 'Retailer' | 'Distributor'>('Consumer');
  const [interests, setInterests] = useState<ProductCategory[]>([
    'Chargers and Power Banks',
    'Halima Mobile',
  ]);
  const [dob, setDob] = useState('');
  const [whatsappConsent, setWhatsappConsent] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [error, setError] = useState('');

  const toggleInterest = (cat: ProductCategory) => {
    setInterests((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const fillDemoFan = () => {
    setFullName('Farzana Akter Mim');
    setMobile('+880 1719-552014');
    setWhatsapp('+880 1719-552014');
    setLocation('Kandirpar, Cumilla');
    setCustomerType('Consumer');
    setInterests(['Chargers and Power Banks', 'Audio Accessories']);
    setWhatsappConsent(true);
    setPrivacyAccepted(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!fullName.trim() || mobile.trim().length < 10) {
      setError('Please enter your full name and Bangladesh mobile number.');
      return;
    }
    if (!whatsappConsent || !privacyAccepted) {
      setError(
        'Explicit WhatsApp Business Platform opt-in consent and privacy policy acceptance are required.'
      );
      return;
    }

    registerFanMember({
      fullName,
      mobile,
      whatsapp: whatsapp || mobile,
      location,
      customerType,
      interests,
      dob: dob || undefined,
      whatsappConsent,
      privacyAccepted,
    });

    navigate('fanclub_portal');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="rounded-2xl bg-[#111315] text-white p-6 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#4ADE80]">
            <MessageCircle className="w-4 h-4" />
            <span>Official Meta WhatsApp Business Platform Ready</span>
          </span>
          <button
            type="button"
            onClick={fillDemoFan}
            className="min-h-[36px] px-3 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white"
          >
            Auto-fill Demo
          </button>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-balance">
          {t.fanClubHeadline}
        </h1>
        <p className="text-sm text-[#D1D5DB]">{t.fanClubSubhead}</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-white border border-[#E4E7EC] p-5 sm:p-6 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#344054] mb-1.5">Full Name *</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Tanvir Ahmed"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D0D5DD] text-sm focus:outline-none focus:border-[#D71920]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#344054] mb-1.5">
              Customer Type
            </label>
            <select
              value={customerType}
              onChange={(e) => setCustomerType(e.target.value as typeof customerType)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#D0D5DD] bg-white text-sm"
            >
              <option value="Consumer">Consumer / End User</option>
              <option value="Retailer">Retailer</option>
              <option value="Distributor">Distributor</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#344054] mb-1.5">
              Mobile Number (+880) *
            </label>
            <input
              type="tel"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D0D5DD] text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#344054] mb-1.5">
              WhatsApp Number (+880) *
            </label>
            <input
              type="tel"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D0D5DD] text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#344054] mb-1.5">
              City / District
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Dhanmondi, Dhaka"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D0D5DD] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#344054] mb-1.5">
              Date of Birth (Optional)
            </label>
            <input
              type="date"
              max={new Date().toISOString().split('T')[0]}
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D0D5DD] text-sm"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-medium text-[#344054]">Product Interests</label>
          <div className="flex flex-wrap gap-2">
            {FAN_INTERESTS.map((cat) => {
              const active = interests.includes(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => toggleInterest(cat)}
                  className={`min-h-[38px] px-3 rounded-xl border text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#16A34A]/10 border-[#16A34A] text-[#15803D]'
                      : 'bg-white border-[#D0D5DD] text-[#475467]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] space-y-3">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={whatsappConsent}
              onChange={(e) => setWhatsappConsent(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-[#16A34A]"
            />
            <span className="text-xs text-[#111315] leading-relaxed">
              <strong>Explicit WhatsApp Opt-In:</strong> I agree to receive approved Halima Group product announcements, promotional updates, and reward alerts via the official Meta WhatsApp Business Platform. I can reply STOP or opt out anytime.
            </span>
          </label>
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={privacyAccepted}
              onChange={(e) => setPrivacyAccepted(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-[#16A34A]"
            />
            <span className="text-xs text-[#475467] leading-relaxed">
              I accept the Halima Fan Club Privacy Notice (Prototype demonstration; no live external WhatsApp API credentials connected).
            </span>
          </label>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#B91C1C]">
            {error}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="submit"
            className="flex-1 min-h-[48px] px-6 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{t.joinFanClubCta}</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('fanclub_portal')}
            className="min-h-[48px] px-5 rounded-xl border border-[#D0D5DD] bg-white text-sm font-semibold text-[#111315]"
          >
            Already a Member? View Dashboard
          </button>
        </div>
      </form>
    </div>
  );
}

export function FanClubPortal() {
  const {
    fanMembers,
    activeFanId,
    setActiveFanId,
    awardFanPoints,
    redeemFanReward,
    updateFanPreferences,
    whatsappMessages,
    sendSimulatedWhatsApp,
    navigate,
  } = useEcosystem();

  const [tab, setTab] = useState<'overview' | 'rewards' | 'whatsapp'>('overview');
  const [scratchRevealed, setScratchRevealed] = useState(false);
  const [quizAnswer, setQuizAnswer] = useState('');
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackDone, setFeedbackDone] = useState(false);
  const [supportInput, setSupportInput] = useState('');
  const [toast, setToast] = useState('');
  const toastTimerRef = useRef<number | null>(null);
  const replyTimerRef = useRef<number | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  const member = fanMembers.find((m) => m.memberId === activeFanId) || fanMembers[0];

  useEffect(() => {
    setScratchRevealed(false);
    setQuizAnswer('');
    setFeedbackText('');
    setFeedbackDone(false);
  }, [member?.memberId]);

  useEffect(() => {
    if (tab === 'whatsapp' && chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [tab, whatsappMessages.length]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (replyTimerRef.current) window.clearTimeout(replyTimerRef.current);
    };
  }, []);

  if (!member) return null;

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(''), 3500);
  };

  const handleScratch = () => {
    if (member.scratchClaimed || scratchRevealed) return;
    setScratchRevealed(true);
    awardFanPoints(member.memberId, 'Scratch & Win Bonus (Illustrative)', 120, {
      scratchClaimed: true,
    });
    showToast('+120 illustrative points added from Scratch & Win!');
  };

  const handleQuiz = (choice: string) => {
    setQuizAnswer(choice);
    if (!member.completedChallenge && choice === 'Cumilla') {
      awardFanPoints(member.memberId, 'Product Discovery Challenge', 150, {
        completedChallenge: true,
      });
      showToast('Correct! +150 illustrative points added.');
    }
  };

  const handleVotePoll = (option: string) => {
    if (member.votedPollOption) return;
    awardFanPoints(member.memberId, `Poll Vote: ${option}`, 50, {
      votedPollOption: option,
    });
    showToast(`Vote recorded (${option})! +50 illustrative points added.`);
  };

  const handleRedeem = (title: string, cost: number) => {
    const ok = redeemFanReward(member.memberId, title, cost);
    if (ok) {
      showToast(`Demo reward "${title}" redeemed!`);
    } else {
      showToast('Not enough illustrative points yet — try Scratch & Win or Quiz!');
    }
  };

  const handleSendWhatsAppSupport = () => {
    if (!supportInput.trim()) return;
    sendSimulatedWhatsApp({
      direction: 'inbound',
      category: 'Support',
      text: supportInput.trim(),
    });
    setSupportInput('');
    if (replyTimerRef.current) window.clearTimeout(replyTimerRef.current);
    replyTimerRef.current = window.setTimeout(() => {
      sendSimulatedWhatsApp({
        direction: 'outbound',
        templateName: 'halima_support_auto_ack',
        category: 'Support',
        text: `Thank you ${member.fullName} (${member.memberId}). Our Halima Care representative has received your message and will reply here shortly.`,
      });
    }, 300);
  };

  const triggerSampleTemplate = (category: 'New Launch' | 'Promotion' | 'Campaign') => {
    if (!member.whatsappConsent) {
      showToast('Member unsubscribed (STOP active). Re-subscribe to send WhatsApp marketing templates.');
      return;
    }
    const templates: Record<typeof category, { name: string; text: string }> = {
      'New Launch': {
        name: 'halima_launch_brightline_led',
        text: 'New Arrival: Halima BrightLine Surge-Resistant LED Series is now reaching authorised retail stores across Bangladesh.',
      },
      Promotion: {
        name: 'halima_promo_winter_display',
        text: 'Fan Club Exclusive: Check out our Winter Accessory Showcase at participating Halima Telecom outlets and earn campaign points.',
      },
      Campaign: {
        name: 'halima_campaign_reminder',
        text: 'Reminder: Complete this week’s Halima Product Discovery Challenge inside the Fan Club app for +150 illustrative bonus points.',
      },
    };
    const tpl = templates[category];
    sendSimulatedWhatsApp({
      direction: 'outbound',
      templateName: tpl.name,
      category,
      text: tpl.text,
    });
    showToast(`Simulated WhatsApp "${category}" template delivered.`);
  };

  return (
    <div className="space-y-5">
      {toast && (
        <div className="p-3.5 rounded-xl bg-[#111315] text-white text-xs font-semibold flex items-center justify-between">
          <span>{toast}</span>
          <button type="button" onClick={() => setToast('')} className="text-[#9CA3AF]">
            Dismiss
          </button>
        </div>
      )}

      {/* Membership Card */}
      <div className="rounded-2xl bg-[#111315] text-white p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs text-[#4ADE80] font-semibold">
              Halima Fan Club · {member.tier} Member · {member.customerType}
            </p>
            <h1 className="font-display text-xl sm:text-2xl font-bold mt-1">{member.fullName}</h1>
            <p className="text-xs text-[#D1D5DB] font-mono mt-0.5">
              ID: {member.memberId} · WhatsApp: {member.whatsapp}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/15 text-right">
              <p className="text-[11px] text-[#D1D5DB]">Available Points</p>
              <p className="font-display text-2xl font-bold tabular-nums text-white">
                {member.points}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
          <div className="flex items-center gap-2">
            <select
              value={member.memberId}
              onChange={(e) => setActiveFanId(e.target.value)}
              aria-label="Switch demo fan member"
              className="min-h-[38px] px-3 rounded-lg bg-white/10 border border-white/20 text-xs text-white"
            >
              {fanMembers.map((f) => (
                <option key={f.id} value={f.memberId} className="text-[#111315]">
                  {f.memberId} · {f.fullName} ({f.points} pts)
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => navigate('fanclub_join')}
              className="min-h-[38px] px-3 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-xs font-semibold text-white whitespace-nowrap"
            >
              + New Member
            </button>
          </div>
          <span className="text-[11px] text-[#9CA3AF]">
            Illustrative loyalty rules · Configurable
          </span>
        </div>
      </div>

      {/* Segmented Navigation Tabs */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#E4E7EC]/70">
        {(
          [
            { key: 'overview', label: 'Fan Home' },
            { key: 'rewards', label: 'Rewards & Games' },
            { key: 'whatsapp', label: 'WhatsApp API' },
          ] as const
        ).map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`min-h-[42px] rounded-lg text-xs font-semibold transition-colors ${
              tab === item.key
                ? 'bg-white text-[#111315] shadow-xs'
                : 'text-[#475467] hover:text-[#111315]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB 1: FAN HOME */}
      {tab === 'overview' && (
        <div className="space-y-5">
          {/* Latest News & Launches */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {INITIAL_CAMPAIGNS.map((c) => (
              <div key={c.id} className="p-4 rounded-2xl bg-white border border-[#E4E7EC] space-y-2">
                <p className="text-xs font-semibold text-[#D71920]">
                  {c.category} · +{c.pointsBonus} Illustrative Pts
                </p>
                <h2 className="font-display font-bold text-base text-[#111315]">{c.title}</h2>
                <p className="text-xs text-[#475467] leading-relaxed">{c.description}</p>
                <button
                  type="button"
                  onClick={() => setTab('rewards')}
                  className="min-h-[38px] text-xs font-semibold text-[#111315] underline underline-offset-4"
                >
                  Participate in Activity →
                </button>
              </div>
            ))}
          </div>

          {/* Product Education & New Launches */}
          <div className="rounded-2xl bg-white border border-[#E4E7EC] p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-base text-[#111315] flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#D71920]" />
                <span>New Product Launches &amp; Product Education</span>
              </h2>
              <span className="text-xs text-[#667085]">Official Portfolio</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {HALIMA_PRODUCTS.slice(0, 3).map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl border border-[#E4E7EC] overflow-hidden bg-[#F9FAFB]"
                >
                  <img
                    src={p.image}
                    alt={p.name}
                    referrerPolicy="no-referrer"
                    className="w-full aspect-[4/3] object-cover"
                  />
                  <div className="p-3 space-y-1">
                    <p className="text-xs font-bold text-[#111315]">{p.name}</p>
                    <p className="text-[11px] text-[#475467]">{p.highlights[0]}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick WhatsApp Support Banner */}
          <div className="rounded-2xl bg-[#F0FDF4] border border-[#BBF7D0] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-display font-bold text-base text-[#111315]">
                Need Product Info or Warranty Guidance?
              </h3>
              <p className="text-xs text-[#475467] mt-0.5">
                Preview our official WhatsApp Business Cloud API support &amp; opt-in preferences.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setTab('whatsapp')}
              className="min-h-[44px] px-4 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap self-start"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Open WhatsApp Experience</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: REWARDS & GAMIFICATION */}
      {tab === 'rewards' && (
        <div className="space-y-5">
          <div className="p-3.5 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E]">
            All demo rewards, points values, and gamification activities below are <strong>illustrative</strong> with configurable business rules.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Scratch & Win */}
            <div className="p-5 rounded-2xl bg-white border border-[#E4E7EC] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-base text-[#111315] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#D71920]" />
                  <span>Scratch &amp; Win</span>
                </h3>
                <span className="text-xs text-[#667085]">Demo Game</span>
              </div>
              {member.scratchClaimed || scratchRevealed ? (
                <div className="p-5 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] text-center space-y-1">
                  <p className="text-sm font-bold text-[#15803D]">+120 Illustrative Points Won</p>
                  <p className="text-xs text-[#475467]">Credited to {member.memberId}</p>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleScratch}
                  className="w-full p-6 rounded-xl bg-[#111315] hover:bg-[#272A2E] text-white text-center space-y-1 transition-colors"
                >
                  <p className="font-display font-bold text-base">Tap to Scratch Demo Card</p>
                  <p className="text-xs text-[#D1D5DB]">Reveal instant illustrative bonus points</p>
                </button>
              )}
            </div>

            {/* Product Discovery Challenge */}
            <div className="p-5 rounded-2xl bg-white border border-[#E4E7EC] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-base text-[#111315] flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-[#D71920]" />
                  <span>Product Discovery Challenge</span>
                </h3>
                <span className="text-xs font-semibold text-[#15803D]">+150 Pts</span>
              </div>
              <p className="text-xs text-[#475467]">
                Where is Halima Group’s flagship handset and charger manufacturing plant located?
              </p>
              <div className="grid grid-cols-3 gap-2">
                {['Cumilla', 'Sylhet', 'Khulna'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleQuiz(opt)}
                    className={`min-h-[42px] rounded-xl border text-xs font-semibold ${
                      quizAnswer === opt || (member.completedChallenge && opt === 'Cumilla')
                        ? opt === 'Cumilla'
                          ? 'bg-[#F0FDF4] border-[#16A34A] text-[#15803D]'
                          : 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]'
                        : 'bg-[#F7F8FA] border-[#E4E7EC] text-[#111315]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {/* Poll */}
            <div className="p-5 rounded-2xl bg-white border border-[#E4E7EC] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-base text-[#111315] flex items-center gap-2">
                  <ThumbsUp className="w-4 h-4 text-[#D71920]" />
                  <span>Community Poll</span>
                </h3>
                <span className="text-xs font-semibold text-[#15803D]">+50 Pts</span>
              </div>
              <p className="text-xs text-[#475467]">
                Which Halima product category would you like to see bundled next?
              </p>
              <div className="space-y-2">
                {[
                  '30W Fast Charger + Braided Cable',
                  'T-1 Feature Phone + Power Bank',
                  'BrightLine LED Multi-Pack',
                ].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleVotePoll(opt)}
                    className={`w-full min-h-[42px] px-3.5 rounded-xl border text-left text-xs font-semibold flex items-center justify-between ${
                      member.votedPollOption === opt
                        ? 'border-[#16A34A] bg-[#F0FDF4] text-[#15803D]'
                        : 'border-[#E4E7EC] bg-[#F7F8FA] text-[#111315]'
                    }`}
                  >
                    <span>{opt}</span>
                    {member.votedPollOption === opt && <CheckCircle2 className="w-4 h-4" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Refer a Friend & Product Feedback */}
            <div className="p-5 rounded-2xl bg-white border border-[#E4E7EC] space-y-4">
              <div>
                <h3 className="font-display font-bold text-base text-[#111315] flex items-center gap-2">
                  <Share2 className="w-4 h-4 text-[#D71920]" />
                  <span>Refer a Friend &amp; Feedback</span>
                </h3>
                <p className="text-xs text-[#475467] mt-1">
                  Share invite code <span className="font-mono font-bold text-[#111315]">REF-{member.memberId}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  awardFanPoints(member.memberId, 'Demo Friend Referral Credit', 100);
                  showToast('Simulated referral invite shared! +100 illustrative points added.');
                }}
                className="w-full min-h-[42px] rounded-xl bg-[#111315] text-white text-xs font-semibold"
              >
                Simulate Friend Referral (+100 Pts)
              </button>

              <div className="pt-2 border-t border-[#E4E7EC] space-y-2">
                <label className="block text-xs font-medium text-[#344054]">
                  Share Quick Product Feedback (+75 Pts)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    placeholder="e.g. Great charger durability in Cumilla"
                    className="flex-1 min-h-[42px] px-3 rounded-xl border border-[#D0D5DD] text-xs"
                  />
                  <button
                    type="button"
                    disabled={feedbackDone}
                    onClick={() => {
                      if (!feedbackText.trim()) return;
                      setFeedbackDone(true);
                      awardFanPoints(member.memberId, 'Product Feedback Submitted', 75);
                      setFeedbackText('');
                      showToast('Feedback saved! +75 illustrative points added.');
                    }}
                    className="min-h-[42px] px-4 rounded-xl bg-[#D71920] disabled:bg-[#9CA3AF] text-white text-xs font-semibold"
                  >
                    {feedbackDone ? 'Sent' : 'Submit'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Redeem Rewards */}
          <div className="rounded-2xl bg-white border border-[#E4E7EC] p-5 space-y-3.5">
            <h3 className="font-display font-bold text-base text-[#111315] flex items-center gap-2">
              <Gift className="w-4 h-4 text-[#D71920]" />
              <span>Redeem Illustrative Rewards</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {ILLUSTRATIVE_REWARDS.map((rew) => (
                <div
                  key={rew.id}
                  className="p-4 rounded-xl bg-[#F7F8FA] border border-[#E4E7EC] flex flex-col justify-between gap-3"
                >
                  <div>
                    <p className="text-[11px] font-semibold text-[#667085]">{rew.category}</p>
                    <p className="text-sm font-bold text-[#111315] mt-1">{rew.title}</p>
                    <p className="text-[11px] text-[#667085] mt-1">{rew.note}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRedeem(rew.title, rew.pointsCost)}
                    className="min-h-[42px] px-3 rounded-lg bg-[#111315] hover:bg-[#272A2E] text-white text-xs font-semibold tabular-nums"
                  >
                    Redeem · {rew.pointsCost} pts
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Points History */}
          <div className="rounded-2xl bg-white border border-[#E4E7EC] overflow-hidden">
            <div className="p-4 border-b border-[#E4E7EC]">
              <h3 className="font-display font-bold text-sm text-[#111315]">
                Points Ledger ({member.pointsHistory.length})
              </h3>
            </div>
            <div className="divide-y divide-[#F2F4F7]">
              {member.pointsHistory.map((tx) => (
                <div key={tx.id} className="p-3.5 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-semibold text-[#111315]">{tx.activity}</p>
                    <p className="text-[#667085] font-mono tabular-nums">{tx.date}</p>
                  </div>
                  <span
                    className={`font-mono font-bold tabular-nums ${
                      tx.type === 'earned' ? 'text-[#15803D]' : 'text-[#D71920]'
                    }`}
                  >
                    {tx.type === 'earned' ? `+${tx.points}` : `-${tx.points}`} pts
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: WHATSAPP BUSINESS PLATFORM INTEGRATION EXPERIENCE */}
      {tab === 'whatsapp' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Simulated WhatsApp Cloud API Conversation */}
          <div className="lg:col-span-7 rounded-2xl border border-[#E4E7EC] bg-[#EFEAE2] overflow-hidden flex flex-col">
            <div className="px-4 py-3 bg-[#075E54] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-[#D71920] text-white font-display font-bold text-sm flex items-center justify-center">
                  H
                </div>
                <div>
                  <p className="text-sm font-bold flex items-center gap-1.5">
                    <span>Halima Group Official</span>
                    <ShieldCheck className="w-3.5 h-3.5 text-[#4ADE80]" />
                  </p>
                  <p className="text-[11px] text-[#D1FAE5]">
                    Simulated Meta WhatsApp Business Cloud API
                  </p>
                </div>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded bg-white/15">
                {member.whatsappConsent ? 'Opt-In Verified' : 'STOP · Opted Out'}
              </span>
            </div>

            <div
              ref={chatScrollRef}
              className="p-4 space-y-3 max-h-[420px] overflow-y-auto flex-1"
            >
              {whatsappMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.direction === 'inbound' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl p-3 text-xs shadow-xs space-y-1 ${
                      msg.direction === 'inbound'
                        ? 'bg-[#D9FDD3] text-[#111315]'
                        : 'bg-white text-[#111315]'
                    }`}
                  >
                    {msg.templateName && (
                      <p className="text-[10px] font-mono text-[#075E54] font-semibold">
                        Template: {msg.templateName}
                      </p>
                    )}
                    <p className="leading-relaxed">{msg.text}</p>
                    <p className="text-[10px] text-[#667085] text-right font-mono">
                      {msg.timestamp} · {msg.status}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 bg-[#F0F2F5] border-t border-[#D0D5DD] flex items-center gap-2">
              <input
                type="text"
                value={supportInput}
                onChange={(e) => setSupportInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendWhatsAppSupport()}
                placeholder="Send simulated WhatsApp support message..."
                className="flex-1 min-h-[42px] px-3.5 rounded-xl bg-white border border-[#D0D5DD] text-xs focus:outline-none"
              />
              <button
                type="button"
                onClick={handleSendWhatsAppSupport}
                aria-label="Send simulated WhatsApp message"
                className="min-h-[42px] min-w-[42px] rounded-xl bg-[#075E54] text-white flex items-center justify-center"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Template Triggers & Consent Management */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl bg-white border border-[#E4E7EC] p-4 space-y-3">
              <h3 className="font-display font-bold text-sm text-[#111315]">
                Preview Approved Cloud API Templates
              </h3>
              <p className="text-xs text-[#475467]">
                Trigger compliant, opt-in Meta template notifications without unauthorized group adds or bulk spam.
              </p>
              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={() => triggerSampleTemplate('New Launch')}
                  className="min-h-[42px] px-3.5 rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] hover:bg-[#EEF1F5] text-left text-xs font-semibold text-[#111315]"
                >
                  Trigger: New Product Launch Template
                </button>
                <button
                  type="button"
                  onClick={() => triggerSampleTemplate('Promotion')}
                  className="min-h-[42px] px-3.5 rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] hover:bg-[#EEF1F5] text-left text-xs font-semibold text-[#111315]"
                >
                  Trigger: Promotional Showcase Template
                </button>
                <button
                  type="button"
                  onClick={() => triggerSampleTemplate('Campaign')}
                  className="min-h-[42px] px-3.5 rounded-xl border border-[#E4E7EC] bg-[#F7F8FA] hover:bg-[#EEF1F5] text-left text-xs font-semibold text-[#111315]"
                >
                  Trigger: Campaign Reminder Template
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-[#E4E7EC] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-sm text-[#111315]">
                  Opt-In &amp; Notification Preferences
                </h3>
                <StatusBadge
                  status={member.whatsappConsent ? 'approved' : 'warning'}
                  label={member.whatsappConsent ? 'Opted In' : 'Unsubscribed'}
                />
              </div>
              {(
                [
                  { key: 'launches', label: 'New Product Launches' },
                  { key: 'promotions', label: 'Promotional Offers' },
                  { key: 'rewards', label: 'Reward & Points Alerts' },
                  { key: 'support', label: 'Customer Support Replies' },
                ] as const
              ).map((pref) => (
                <label
                  key={pref.key}
                  className="flex items-center justify-between py-1.5 text-xs text-[#344054] cursor-pointer"
                >
                  <span>{pref.label}</span>
                  <input
                    type="checkbox"
                    checked={member.notificationsEnabled[pref.key]}
                    onChange={(e) =>
                      updateFanPreferences(member.memberId, { [pref.key]: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#16A34A]"
                  />
                </label>
              ))}
              <button
                type="button"
                onClick={() => {
                  const next = !member.whatsappConsent;
                  updateFanPreferences(member.memberId, {}, next);
                  showToast(
                    next
                      ? 'WhatsApp Fan Club opt-in re-enabled.'
                      : 'Unsubscribed (STOP simulated). No marketing messages will be sent.'
                  );
                }}
                className="w-full min-h-[42px] rounded-xl border border-[#FECACA] bg-[#FEF2F2] text-xs font-semibold text-[#B91C1C]"
              >
                {member.whatsappConsent
                  ? 'Unsubscribe from WhatsApp Updates (STOP)'
                  : 'Re-subscribe to WhatsApp Updates'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
