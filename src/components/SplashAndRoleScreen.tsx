import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Globe,
  KeyRound,
  Shield,
  ShieldCheck,
  Store,
  UserCheck,
} from 'lucide-react';
import { useChannel } from '../context/ChannelContext';
import { ChannelRole } from '../types/ecosystem';

export function SplashAndRoleScreen() {
  const {
    language,
    toggleLanguage,
    authStage,
    setAuthStage,
    role,
    enterAsRole,
    distributors,
    dealers,
    dealerOrders,
    companyPOs,
    salesOfficers,
    activeDistributorId,
    setActiveDistributorId,
    activeDealerCode,
    setActiveDealerCode,
    activeOfficerId,
    setActiveOfficerId,
  } = useChannel();

  const [progress, setProgress] = useState(50);
  const [selectedRole, setSelectedRole] = useState<ChannelRole>(role);
  const [otpMode, setOtpMode] = useState(false);
  const [mobileInput, setMobileInput] = useState('+880 1711-228490');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpError, setOtpError] = useState('');

  const isBn = language === 'bn';

  useEffect(() => {
    if (authStage !== 'splash') return;
    setProgress(50);
    const t1 = window.setTimeout(() => setProgress(100), 350);
    const t2 = window.setTimeout(() => setAuthStage('role_select'), 1550);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [authStage, setAuthStage]);

  // Keep mobile hint synced with selected account when role changes
  useEffect(() => {
    if (selectedRole === 'distributor') {
      const d =
        distributors.find((x) => x.distributorId === activeDistributorId) || distributors[0];
      if (d) setMobileInput(d.mobile);
    } else if (selectedRole === 'dealer') {
      const dl = dealers.find((x) => x.dealerCode === activeDealerCode) || dealers[0];
      if (dl) setMobileInput(dl.mobile);
    } else if (selectedRole === 'sales_officer') {
      const rep = salesOfficers.find((x) => x.id === activeOfficerId) || salesOfficers[0];
      if (rep) setMobileInput(rep.phone);
    } else {
      setMobileInput('+880 1700-000001');
    }
    setOtpSent(false);
    setOtpCode('');
    setOtpError('');
  }, [selectedRole, activeDistributorId, activeDealerCode, activeOfficerId]);

  const activeDist =
    distributors.find((d) => d.distributorId === activeDistributorId) || distributors[0];
  const pendingDealerCount = dealerOrders.filter(
    (o) => o.distributorId === activeDist?.distributorId && o.status === 'pending_review'
  ).length;

  // =========================================================================
  // BEAT 1: EXACT FIGMA SPLASH SCREEN (20:3) FOR HALIMA BRANDS
  // =========================================================================
  if (authStage === 'splash') {
    return (
      <div
        onClick={() => setAuthStage('role_select')}
        className="relative min-h-full flex-1 text-white flex flex-col justify-between overflow-hidden cursor-pointer select-none"
        style={{
          backgroundImage:
            'linear-gradient(166deg, rgb(135, 16, 42) 0%, rgb(164, 0, 45) 41%, rgb(115, 9, 31) 71%)',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full border border-white/10 bg-white/[0.04]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-20 w-72 h-72 rounded-full border border-white/10 bg-white/[0.04]"
        />

        <div className="h-10" />

        <div className="relative z-10 px-6 flex flex-col items-center text-center">
          <div className="w-20 h-20 rounded-2xl border border-white/25 bg-white/10 flex items-center justify-center shadow-lg">
            <Shield className="w-9 h-9 text-white stroke-[1.75]" />
          </div>

          <div className="mt-6 space-y-1">
            <p className="font-display text-3xl font-extrabold italic tracking-tight text-white">
              HALIMA
            </p>
            <p className="text-[11px] font-semibold tracking-[0.28em] uppercase text-white/90">
              BRANDS
            </p>
          </div>

          <div className="mt-5 px-4 py-1.5 rounded-full border border-white/25 bg-white/10 text-[11px] font-semibold tracking-[0.18em] uppercase text-white">
            CHANNEL OS
          </div>

          <h1 className="mt-6 font-display text-2xl font-bold tracking-tight text-white">
            Distributor App
          </h1>
          <p className="mt-2 text-sm text-white/85 max-w-[260px] leading-relaxed">
            Orders, dealers and business growth—all connected.
          </p>
        </div>

        <div className="relative z-10 px-6 pb-8 flex flex-col items-center gap-3">
          <div className="w-28 h-1 rounded-full bg-white/25 overflow-hidden">
            <div
              className="h-full rounded-full bg-white transition-all duration-1000 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs text-white/75">Powered by Halima Brands</p>
        </div>
      </div>
    );
  }

  // =========================================================================
  // BEAT 2: ROLE-BASED SIGN-IN & PORTAL ENTRY (1st Interactive Screen)
  // =========================================================================
  const handleVerifyAndEnter = () => {
    if (otpCode.trim().length !== 4) {
      setOtpError('Enter the 4-digit demo OTP (use 4829).');
      return;
    }
    setOtpError('');
    enterAsRole(selectedRole);
  };

  const roleCards: {
    id: ChannelRole;
    title: string;
    titleBn: string;
    subtitle: string;
    subtitleBn: string;
    badge?: string;
    icon: typeof Building2;
  }[] = [
    {
      id: 'distributor',
      title: 'Distributor App',
      titleBn: 'ডিস্ট্রিবিউটর অ্যাপ',
      subtitle: 'Dealer orders, order merge, quick order & reports',
      subtitleBn: 'ডিলার অর্ডার মার্জ, কুইক অর্ডার এবং রিপোর্ট',
      badge: `${pendingDealerCount} Pending`,
      icon: Building2,
    },
    {
      id: 'dealer',
      title: 'Dealer / Retailer',
      titleBn: 'ডিলার / রিটেইলার',
      subtitle: 'Place stock orders to your assigned distributor',
      subtitleBn: 'ডিস্ট্রিবিউটরের কাছে সরাসরি স্টক অর্ডার পাঠান',
      icon: Store,
    },
    {
      id: 'sales_officer',
      title: 'Sales Officer',
      titleBn: 'সেলস অফিসার',
      subtitle: 'Log dealer visits & assist order capture',
      subtitleBn: 'ডিলার ভিজিট ও ফিল্ড অর্ডার সহায়তা',
      icon: UserCheck,
    },
    {
      id: 'company_admin',
      title: 'Halima Brands HQ',
      titleBn: 'হালিমা ব্র্যান্ডস এইচকিউ',
      subtitle: 'Review merged company POs & plant dispatch',
      subtitleBn: 'মার্জ করা কোম্পানি পিও ও ডিসপ্যাচ অনুমোদন',
      badge: `${companyPOs.length} POs`,
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="min-h-full flex-1 bg-[#F8F8F9] flex flex-col justify-between">
      {/* Crimson Header */}
      <div
        className="px-5 pt-5 pb-7 text-white relative overflow-hidden"
        style={{
          backgroundImage:
            'linear-gradient(166deg, rgb(135, 16, 42) 0%, rgb(164, 0, 45) 41%, rgb(115, 9, 31) 71%)',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 w-40 h-40 rounded-full border border-white/10 bg-white/[0.05]"
        />
        <div className="relative z-10 flex items-center justify-between gap-2">
          <span className="px-2.5 py-1 rounded-full border border-white/25 bg-white/10 text-[10px] font-semibold tracking-[0.16em] uppercase">
            CHANNEL OS
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLanguage}
              className="min-h-[34px] px-3 rounded-full border border-white/25 bg-white/10 hover:bg-white/20 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{isBn ? 'EN' : 'বাংলা'}</span>
            </button>
          </div>
        </div>

        <div className="relative z-10 mt-5 flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl border border-white/25 bg-white/10 flex items-center justify-center shrink-0">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="font-display text-2xl font-extrabold italic tracking-tight leading-none">
              HALIMA <span className="not-italic font-semibold text-sm tracking-widest uppercase opacity-90">BRANDS</span>
            </p>
            <p className="text-xs text-white/85 mt-1">
              {isBn ? 'আপনার রোল নির্বাচন করে প্রবেশ করুন' : 'Select your role to launch Channel OS'}
            </p>
          </div>
        </div>
      </div>

      {/* Role Cards + Account Selector */}
      <div className="flex-1 px-4 -mt-3 pb-6 space-y-3.5 relative z-10">
        <div className="rounded-2xl bg-white border border-[#E5E7EB] p-4 shadow-[0px_1px_3px_0px_rgba(0,0,0,0.08)] space-y-2.5">
          <p className="text-xs font-semibold text-[#6B7280]">
            {isBn ? 'ভূমিকা নির্বাচন (Role-Based Access)' : 'Choose Role (Role-Based Access)'}
          </p>

          <div className="space-y-2">
            {roleCards.map((item) => {
              const Icon = item.icon;
              const active = selectedRole === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedRole(item.id)}
                  className={`w-full text-left p-3 rounded-xl border transition-all flex items-start gap-3 ${
                    active
                      ? 'bg-[#F7E8ED]/55 border-[#87102A] shadow-xs'
                      : 'bg-white border-[#E5E7EB] hover:bg-[#F8F8F9]'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      active ? 'bg-[#87102A] text-white' : 'bg-[#F7E8ED] text-[#87102A]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-display font-semibold text-sm text-[#202124]">
                        {isBn ? item.titleBn : item.title}
                      </p>
                      {item.badge && (
                        <span className="px-2 py-0.5 rounded-full bg-[#F7E8ED] text-[#87102A] text-[10px] font-mono font-semibold shrink-0">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#6B7280] mt-0.5">
                      {isBn ? item.subtitleBn : item.subtitle}
                    </p>
                  </div>
                  {active && <CheckCircle2 className="w-4 h-4 text-[#87102A] shrink-0 mt-1" />}
                </button>
              );
            })}
          </div>

          {/* Account Picker for Selected Role */}
          {selectedRole !== 'company_admin' && (
            <div className="pt-2 border-t border-[#F3F4F6] space-y-1.5">
              <label className="block text-[11px] font-semibold text-[#6B7280]">
                {selectedRole === 'distributor'
                  ? isBn
                    ? 'ডিস্ট্রিবিউটর অ্যাকাউন্ট'
                    : 'Active Distributor Account'
                  : selectedRole === 'dealer'
                  ? isBn
                    ? 'ডিলার অ্যাকাউন্ট'
                    : 'Active Dealer Account'
                  : isBn
                  ? 'সেলস অফিসার অ্যাকাউন্ট'
                  : 'Active Sales Officer'}
              </label>

              {selectedRole === 'distributor' && (
                <select
                  value={activeDistributorId}
                  onChange={(e) => setActiveDistributorId(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl bg-[#F8F8F9] border border-[#E5E7EB] text-xs font-medium text-[#202124]"
                >
                  {distributors.map((d) => (
                    <option key={d.id} value={d.distributorId}>
                      {d.distributorId} · {d.businessName} ({d.city})
                    </option>
                  ))}
                </select>
              )}

              {selectedRole === 'dealer' && (
                <select
                  value={activeDealerCode}
                  onChange={(e) => setActiveDealerCode(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl bg-[#F8F8F9] border border-[#E5E7EB] text-xs font-medium text-[#202124]"
                >
                  {dealers.map((dl) => (
                    <option key={dl.id} value={dl.dealerCode}>
                      {dl.dealerCode} · {dl.shopName} ({dl.city})
                    </option>
                  ))}
                </select>
              )}

              {selectedRole === 'sales_officer' && (
                <select
                  value={activeOfficerId}
                  onChange={(e) => setActiveOfficerId(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl bg-[#F8F8F9] border border-[#E5E7EB] text-xs font-medium text-[#202124]"
                >
                  {salesOfficers.map((rep) => (
                    <option key={rep.id} value={rep.id}>
                      {rep.name} · {rep.division}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          {/* Optional OTP Sign-In Toggle */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setOtpMode((prev) => !prev)}
              className="text-xs font-medium text-[#87102A] inline-flex items-center gap-1.5 hover:underline"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>
                {otpMode
                  ? isBn
                    ? 'ওটিপি ছাড়া সরাসরি প্রবেশ করুন'
                    : 'Use instant demo sign-in instead'
                  : isBn
                  ? 'মোবাইল ওটিপি দিয়ে সাইন-ইন করুন'
                  : 'Or sign in with Mobile OTP'}
              </span>
            </button>
          </div>

          {otpMode ? (
            <div className="p-3 rounded-xl bg-[#F8F8F9] border border-[#E5E7EB] space-y-2.5">
              <div>
                <label className="block text-[11px] font-medium text-[#6B7280] mb-1">
                  Registered Mobile (+880)
                </label>
                <input
                  type="tel"
                  value={mobileInput}
                  onChange={(e) => {
                    setMobileInput(e.target.value);
                    setOtpSent(false);
                    setOtpCode('');
                    setOtpError('');
                  }}
                  className="w-full min-h-[42px] px-3 rounded-xl bg-white border border-[#E5E7EB] text-xs font-mono text-[#202124]"
                />
              </div>

              {!otpSent ? (
                <button
                  type="button"
                  onClick={() => {
                    if (mobileInput.replace(/\D/g, '').length < 10) {
                      setOtpError('Enter a valid +880 mobile number.');
                      return;
                    }
                    setOtpError('');
                    setOtpSent(true);
                  }}
                  className="w-full min-h-[44px] rounded-xl bg-[#87102A] text-white text-xs font-semibold"
                >
                  Send OTP (Demo: 4829)
                </button>
              ) : (
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={4}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="4-digit OTP (4829)"
                      className="flex-1 min-h-[42px] px-3 rounded-xl bg-white border border-[#E5E7EB] font-mono text-xs tracking-widest"
                    />
                    <button
                      type="button"
                      onClick={() => setOtpCode('4829')}
                      className="min-h-[42px] px-3 rounded-xl bg-white border border-[#E5E7EB] text-xs font-medium text-[#6B7280]"
                    >
                      Auto-fill
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleVerifyAndEnter}
                    className="w-full min-h-[44px] rounded-xl bg-[#87102A] text-white text-xs font-semibold"
                  >
                    Verify &amp; Sign In
                  </button>
                </div>
              )}

              {otpError && <p className="text-[11px] font-medium text-[#B91C1C]">{otpError}</p>}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => enterAsRole(selectedRole)}
              className="w-full min-h-[48px] px-5 rounded-xl bg-[#87102A] hover:bg-[#73091F] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors mt-1"
            >
              <span>
                {isBn ? 'এগিয়ে যান' : 'Enter'}{' '}
                {
                  roleCards.find((r) => r.id === selectedRole)?.[
                    isBn ? 'titleBn' : 'title'
                  ]
                }
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between px-1 text-[11px] text-[#6B7280]">
          <span>Powered by Halima Brands</span>
          <button
            type="button"
            onClick={() => setAuthStage('splash')}
            className="font-medium text-[#87102A] hover:underline"
          >
            Replay Splash
          </button>
        </div>
      </div>
    </div>
  );
}
