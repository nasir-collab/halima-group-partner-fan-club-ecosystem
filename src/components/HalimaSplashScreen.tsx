import { useState } from 'react';
import {
  ArrowRight,
  Building2,
  ClipboardList,
  Globe,
  LogIn,
  MessageCircle,
  Shield,
  Store,
  UserCheck,
  Users,
} from 'lucide-react';
import { useEcosystem } from '../context/EcosystemContext';
import { UserRole } from '../types/ecosystem';

const MANAGEMENT_SUBROLES: { key: UserRole; label: string; labelBn: string }[] = [
  { key: 'super_admin', label: 'Super Admin', labelBn: 'সুপার অ্যাডমিন' },
  { key: 'sales_head', label: 'Sales Head', labelBn: 'সেলস হেড' },
  { key: 'rsm', label: 'RSM', labelBn: 'আরএসএম' },
  { key: 'asm', label: 'ASM', labelBn: 'এএসএম' },
];

export function HalimaSplashScreen() {
  const {
    language,
    toggleLanguage,
    role,
    setRole,
    navigate,
    distributors,
    retailers,
    salesReps,
    fanMembers,
    dealerOrders,
    distributorPOs,
    activeDistributorId,
    setActiveDistributorId,
    activeRetailerId,
    setActiveRetailerId,
    activeRepId,
    setActiveRepId,
    mobileFramePreview,
  } = useEcosystem();

  const [mgmtRole, setMgmtRole] = useState<UserRole>(
    role === 'sales_head' || role === 'rsm' || role === 'asm' || role === 'super_admin'
      ? role
      : 'super_admin'
  );

  const approvedDistributors = distributors.filter((d) => d.stage === 'approved');
  const activeDist =
    approvedDistributors.find((d) => d.distributorId === activeDistributorId) ||
    approvedDistributors[0];
  const approvedRetailers = retailers.filter((r) => r.status === 'approved');
  const activeRet =
    approvedRetailers.find(
      (r) => r.retailerId === activeRetailerId || r.referenceNumber === activeRetailerId
    ) || approvedRetailers[0];
  const activeRep = salesReps.find((r) => r.id === activeRepId) || salesReps[0];
  const activeFan = fanMembers[0];

  const pendingDealerOrdersCount = activeDist?.distributorId
    ? dealerOrders.filter(
        (o) => o.distributorId === activeDist.distributorId && o.status === 'pending_review'
      ).length
    : 0;

  const isBn = language === 'bn';

  const launchDistributor = () => {
    if (activeDist?.distributorId) setActiveDistributorId(activeDist.distributorId);
    setRole('distributor');
    navigate('distributor_portal');
  };

  const launchRetailer = () => {
    if (activeRet) setActiveRetailerId(activeRet.retailerId || activeRet.referenceNumber);
    setRole('retailer');
    navigate('retailer_portal');
  };

  const launchSalesRep = () => {
    if (activeRep) setActiveRepId(activeRep.id);
    setRole('sales_rep');
    navigate('sales_portal');
  };

  const launchManagement = (selectedMgmtRole: UserRole = mgmtRole) => {
    setRole(selectedMgmtRole);
    navigate('admin_portal');
  };

  const launchFanClub = () => {
    setRole('fan');
    navigate('fanclub_portal');
  };

  return (
    <div
      className={`relative w-full text-white flex flex-col justify-between overflow-hidden ${
        mobileFramePreview ? 'min-h-full' : 'min-h-screen'
      }`}
      style={{
        backgroundImage:
          'linear-gradient(166deg, rgb(135, 16, 42) 0%, rgb(164, 0, 45) 41%, rgb(115, 9, 31) 75%)',
      }}
    >
      {/* Decorative Ambient Rings matching Figma 20:3 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-20 w-72 h-72 rounded-full border border-white/10 bg-white/[0.04]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -left-24 w-80 h-80 rounded-full border border-white/10 bg-white/[0.04]"
      />

      {/* Top Bar */}
      <div className="relative z-10 w-full max-w-4xl mx-auto px-4 sm:px-6 pt-4 flex items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full border border-white/25 bg-white/10 text-[10px] font-semibold tracking-[0.16em] uppercase">
            CHANNEL OS
          </span>
          <span className="text-[11px] font-mono text-white/80 hidden sm:inline">
            Halima Group Bangladesh
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleLanguage}
            className="min-h-[36px] px-3 rounded-full border border-white/25 bg-white/10 hover:bg-white/20 text-xs font-semibold text-white inline-flex items-center gap-1.5 transition-colors"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{isBn ? 'EN' : 'বাংলা'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setRole('guest');
              navigate('welcome');
            }}
            className="min-h-[36px] px-3 rounded-full border border-white/25 bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition-colors"
          >
            {isBn ? 'ওভারভিউ' : 'Overview'}
          </button>
        </div>
      </div>

      {/* Center Brand Identity + Role-Based Selector */}
      <div
        className={`relative z-10 w-full mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-5 ${
          mobileFramePreview ? 'max-w-full' : 'max-w-4xl'
        }`}
      >
        {/* Halima Brand Lockup (Figma 20:3) */}
        <div className="flex flex-col items-center text-center space-y-2.5">
          <div className="w-16 h-16 rounded-2xl border border-white/25 bg-white/10 backdrop-blur-xs flex items-center justify-center shadow-lg">
            <Shield className="w-8 h-8 text-white stroke-[1.75]" />
          </div>
          <div>
            <p className="font-display text-3xl sm:text-4xl font-extrabold italic tracking-tight leading-none text-white">
              HALIMA
            </p>
            <p className="text-[10px] font-semibold tracking-[0.28em] uppercase text-white/90 mt-1">
              GROUP BANGLADESH
            </p>
          </div>
          <div className="space-y-1 pt-1">
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
              {isBn ? 'আপনার ভূমিকা নির্বাচন করুন' : 'Select Your Role to Enter'}
            </h1>
            <p className="text-xs sm:text-sm text-white/85 max-w-md mx-auto">
              {isBn
                ? 'অর্ডার, ডিলার নেটওয়ার্ক, ফিল্ড সেলস এবং ব্যবসার প্রবৃদ্ধি—সব এক প্ল্যাটফর্মে।'
                : 'Orders, dealers, field sales and business growth—all connected.'}
            </p>
          </div>
        </div>

        {/* Role Cards Grid */}
        <div
          className={`grid grid-cols-1 ${
            mobileFramePreview ? '' : 'md:grid-cols-2'
          } gap-3`}
        >
          {/* ROLE 1: DISTRIBUTOR PARTNER (Primary Channel OS Flow) */}
          <div
            className={`rounded-2xl bg-white text-[#202124] p-4 shadow-lg border-2 flex flex-col justify-between gap-3 ${
              role === 'distributor' ? 'border-white ring-2 ring-white/40' : 'border-transparent'
            } ${mobileFramePreview ? '' : 'md:col-span-2'}`}
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#F7E8ED] text-[#87102A] flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display font-bold text-base text-[#202124]">
                      {isBn ? 'ডিস্ট্রিবিউটর অ্যাপ (Distributor)' : 'Distributor App'}
                    </h2>
                    <span className="px-2 py-0.5 rounded-full bg-[#F7E8ED] text-[#87102A] text-[10px] font-semibold">
                      {pendingDealerOrdersCount} {isBn ? 'টি ডিলার অর্ডার' : 'Pending Dealer Orders'}
                    </span>
                  </div>
                  <p className="text-xs text-[#6B7280] mt-0.5">
                    {isBn
                      ? 'ডিলার অর্ডার মার্জ, কুইক অর্ডার, রিঅর্ডার, অফার এবং রিপোর্ট'
                      : 'Dealer Order Selection & Merge, Quick Order, Reorder, Schemes & Reports'}
                  </p>
                </div>
              </div>

              <select
                value={activeDist?.distributorId || ''}
                onChange={(e) => setActiveDistributorId(e.target.value)}
                aria-label="Choose distributor account"
                className="min-h-[38px] px-2.5 rounded-lg bg-[#F8F8F9] border border-[#E5E7EB] text-xs font-medium text-[#202124] max-w-full sm:max-w-[230px]"
              >
                {approvedDistributors.map((d) => (
                  <option key={d.id} value={d.distributorId}>
                    {d.distributorId} · {d.businessName}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={launchDistributor}
              className="w-full min-h-[46px] px-4 rounded-xl bg-[#87102A] hover:bg-[#73091F] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <span>
                {isBn ? 'ডিস্ট্রিবিউটর হিসেবে প্রবেশ করুন' : 'Continue as Distributor'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* ROLE 2: RETAILER / DEALER PARTNER */}
          <div
            className={`rounded-2xl bg-white/95 text-[#202124] p-4 shadow-md flex flex-col justify-between gap-3 ${
              role === 'retailer' ? 'ring-2 ring-white' : ''
            }`}
          >
            <div className="space-y-2.5">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F7E8ED] text-[#87102A] flex items-center justify-center shrink-0">
                  <Store className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display font-bold text-sm sm:text-base text-[#202124]">
                    {isBn ? 'রিটেইলার / ডিলার পোর্টাল' : 'Retailer / Dealer Portal'}
                  </h2>
                  <p className="text-xs text-[#6B7280] mt-0.5">
                    {isBn
                      ? 'ডিস্ট্রিবিউটরকে স্টক অর্ডার পাঠান ও পণ্যের ক্যাটালগ দেখুন'
                      : 'Send stock orders to your distributor & view product schemes'}
                  </p>
                </div>
              </div>
              <select
                value={activeRet?.retailerId || activeRet?.referenceNumber || ''}
                onChange={(e) => setActiveRetailerId(e.target.value)}
                aria-label="Choose retailer account"
                className="w-full min-h-[38px] px-2.5 rounded-lg bg-[#F8F8F9] border border-[#E5E7EB] text-xs font-medium text-[#202124]"
              >
                {approvedRetailers.map((r) => (
                  <option key={r.id} value={r.retailerId || r.referenceNumber}>
                    {r.retailerId} · {r.shopName}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={launchRetailer}
              className="w-full min-h-[44px] px-4 rounded-xl bg-[#202124] hover:bg-[#111315] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <span>{isBn ? 'রিটেইলার পোর্টাল খুলুন' : 'Continue as Retailer'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* ROLE 3: FIELD SALES REPRESENTATIVE */}
          <div
            className={`rounded-2xl bg-white/95 text-[#202124] p-4 shadow-md flex flex-col justify-between gap-3 ${
              role === 'sales_rep' ? 'ring-2 ring-white' : ''
            }`}
          >
            <div className="space-y-2.5">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F7E8ED] text-[#87102A] flex items-center justify-center shrink-0">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display font-bold text-sm sm:text-base text-[#202124]">
                    {isBn ? 'ফিল্ড সেলস রিপ্রেজেন্টেটিভ' : 'Field Sales Representative'}
                  </h2>
                  <p className="text-xs text-[#6B7280] mt-0.5">
                    {isBn
                      ? 'মার্কেট ভিজিট, জিপিএস চেক-ইন ও নতুন দোকান অনবোর্ডিং'
                      : 'Market visits, GPS check-in & assisted dealer onboarding'}
                  </p>
                </div>
              </div>
              <select
                value={activeRep?.id || ''}
                onChange={(e) => setActiveRepId(e.target.value)}
                aria-label="Choose sales representative"
                className="w-full min-h-[38px] px-2.5 rounded-lg bg-[#F8F8F9] border border-[#E5E7EB] text-xs font-medium text-[#202124]"
              >
                {salesReps.map((rep) => (
                  <option key={rep.id} value={rep.id}>
                    {rep.name} · {rep.division}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={launchSalesRep}
              className="w-full min-h-[44px] px-4 rounded-xl bg-[#202124] hover:bg-[#111315] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <span>{isBn ? 'ফিল্ড সেলস অ্যাপ খুলুন' : 'Continue as Sales Rep'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* ROLE 4: MANAGEMENT & COMPANY APPROVALS */}
          <div
            className={`rounded-2xl bg-white/95 text-[#202124] p-4 shadow-md flex flex-col justify-between gap-3 ${
              role === 'super_admin' || role === 'sales_head' || role === 'rsm' || role === 'asm'
                ? 'ring-2 ring-white'
                : ''
            }`}
          >
            <div className="space-y-2.5">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F7E8ED] text-[#87102A] flex items-center justify-center shrink-0">
                  <Shield className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h2 className="font-display font-bold text-sm sm:text-base text-[#202124]">
                      {isBn ? 'ম্যানেজমেন্ট ও কোম্পানি কনসোল' : 'Management & Admin'}
                    </h2>
                    <span className="px-2 py-0.5 rounded-full bg-[#F8F8F9] border border-[#E5E7EB] text-[10px] font-mono font-semibold text-[#202124]">
                      {distributorPOs.length} POs
                    </span>
                  </div>
                  <p className="text-xs text-[#6B7280] mt-0.5">
                    {isBn
                      ? 'ডিস্ট্রিবিউটর অনুমোদন ও কোম্পানি পিও পরিচালনা'
                      : 'Approve distributors, retailers & merged company POs'}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {MANAGEMENT_SUBROLES.map((mr) => (
                  <button
                    key={mr.key}
                    type="button"
                    onClick={() => setMgmtRole(mr.key)}
                    className={`min-h-[32px] px-2.5 rounded-lg text-[11px] font-semibold transition-colors ${
                      mgmtRole === mr.key
                        ? 'bg-[#87102A] text-white'
                        : 'bg-[#F8F8F9] border border-[#E5E7EB] text-[#6B7280]'
                    }`}
                  >
                    {isBn ? mr.labelBn : mr.label}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => launchManagement(mgmtRole)}
              className="w-full min-h-[44px] px-4 rounded-xl bg-[#202124] hover:bg-[#111315] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <span>{isBn ? 'ম্যানেজমেন্ট কনসোল খুলুন' : 'Continue as Management'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* ROLE 5: HALIMA FAN CLUB MEMBER */}
          <div
            className={`rounded-2xl bg-white/95 text-[#202124] p-4 shadow-md flex flex-col justify-between gap-3 ${
              role === 'fan' ? 'ring-2 ring-white' : ''
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#F0FDF4] text-[#15803D] flex items-center justify-center shrink-0">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display font-bold text-sm sm:text-base text-[#202124]">
                  {isBn ? 'হালিমা ফ্যান ক্লাব' : 'Halima Fan Club Member'}
                </h2>
                <p className="text-xs text-[#6B7280] mt-0.5">
                  {isBn
                    ? 'হোয়াটসঅ্যাপ আপডেট, লয়্যালটি পয়েন্ট ও রিওয়ার্ডস'
                    : 'WhatsApp updates, loyalty points & gamified rewards'}
                </p>
                {activeFan && (
                  <p className="text-[11px] font-mono text-[#15803D] mt-1.5">
                    {activeFan.memberId} · {activeFan.fullName} ({activeFan.points} pts)
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={launchFanClub}
              className="w-full min-h-[44px] px-4 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <span>{isBn ? 'ফ্যান ক্লাব ড্যাশবোর্ড' : 'Continue as Fan Club Member'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* New Partner / Guest Quick Actions */}
        <div className="rounded-2xl border border-white/20 bg-white/10 backdrop-blur-xs p-3.5 space-y-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-white/85 flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" />
            <span>
              {isBn ? 'নতুন আবেদন ও পার্টনার লগইন' : 'New Partner Onboarding & OTP Sign-In'}
            </span>
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setRole('guest');
                navigate('distributor_apply');
              }}
              className="min-h-[38px] px-3 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>{isBn ? 'ডিস্ট্রিবিউটর আবেদন' : 'Apply as Distributor'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRole('guest');
                navigate('distributor_track');
              }}
              className="min-h-[38px] px-3 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <ClipboardList className="w-3.5 h-3.5" />
              <span>{isBn ? 'আবেদন ট্র্যাক' : 'Track Application'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRole('guest');
                navigate('retailer_apply');
              }}
              className="min-h-[38px] px-3 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Store className="w-3.5 h-3.5" />
              <span>{isBn ? 'রিটেইলার নিবন্ধন' : 'Register Retailer'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRole('guest');
                navigate('fanclub_join');
              }}
              className="min-h-[38px] px-3 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{isBn ? 'ফ্যান ক্লাবে যোগ দিন' : 'Join Fan Club'}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('partner_login')}
              className="min-h-[38px] px-3 rounded-xl bg-white text-[#87102A] hover:bg-white/90 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{isBn ? 'ওটিপি লগইন' : 'Mobile OTP Login'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Indicator & Halima Footer (Figma 20:3) */}
      <div className="relative z-10 px-6 pb-6 pt-2 flex flex-col items-center gap-2.5">
        <div className="w-24 h-1 rounded-full bg-white/30 overflow-hidden">
          <div className="w-1/2 h-full rounded-full bg-white" />
        </div>
        <p className="text-xs text-white/80 font-medium">Powered by Halima Group</p>
      </div>
    </div>
  );
}
