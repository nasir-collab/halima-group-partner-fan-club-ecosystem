import { useState } from 'react';
import { Building2, LogIn, MessageCircle, Shield, Store, UserCheck } from 'lucide-react';
import { useEcosystem } from '../context/EcosystemContext';
import { OTPVerificationCard } from './ui/SharedUI';

function normalizeBdPhone(raw: string) {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('880')) return digits.slice(3);
  if (digits.startsWith('0')) return digits.slice(1);
  return digits;
}

export function PartnerLogin() {
  const {
    distributors,
    retailers,
    fanMembers,
    salesReps,
    setActiveDistributorId,
    setActiveRetailerId,
    setActiveFanId,
    setActiveRepId,
    setRole,
    navigate,
  } = useEcosystem();
  const [mobile, setMobile] = useState('+880 1711-228490');
  const [otpVerified, setOtpVerified] = useState(false);
  const [loginMessage, setLoginMessage] = useState('');

  const handleVerifiedLogin = () => {
    setLoginMessage('');
    const target = normalizeBdPhone(mobile);

    const distMatch = distributors.find((d) => normalizeBdPhone(d.mobile) === target);
    if (distMatch) {
      if (distMatch.stage === 'approved' && distMatch.distributorId) {
        setActiveDistributorId(distMatch.distributorId);
        setRole('distributor');
        navigate('distributor_portal');
      } else {
        setRole('guest');
        navigate('distributor_track');
      }
      return;
    }

    const retMatch = retailers.find((r) => normalizeBdPhone(r.mobile) === target);
    if (retMatch) {
      setActiveRetailerId(retMatch.retailerId || retMatch.referenceNumber);
      setRole('retailer');
      navigate('retailer_portal');
      return;
    }

    const fanMatch = fanMembers.find((f) => normalizeBdPhone(f.mobile) === target);
    if (fanMatch) {
      setActiveFanId(fanMatch.memberId);
      setRole('fan');
      navigate('fanclub_portal');
      return;
    }

    const repMatch = salesReps.find((s) => normalizeBdPhone(s.phone) === target);
    if (repMatch) {
      setActiveRepId(repMatch.id);
      setRole('sales_rep');
      navigate('sales_portal');
      return;
    }

    setLoginMessage(
      'No existing demo account matches this mobile number. Try +880 1711-228490 (Distributor), +880 1714-110922 (Retailer), or pick a role portal below.'
    );
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="rounded-2xl bg-white border border-[#E4E7EC] p-5 sm:p-6 space-y-5">
        <div>
          <p className="text-xs font-semibold text-[#D71920]">Partner &amp; Ecosystem Access</p>
          <h1 className="font-display text-2xl font-bold text-[#111315] mt-1">
            Existing Partner Login
          </h1>
          <p className="text-xs text-[#475467] mt-1">
            Sign in with your registered +880 mobile number or choose a role portal below for prototype demonstration.
          </p>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-[#344054] mb-1.5">
              Registered Mobile Number (+880)
            </label>
            <input
              type="tel"
              value={mobile}
              onChange={(e) => {
                setMobile(e.target.value);
                setOtpVerified(false);
                setLoginMessage('');
              }}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D0D5DD] font-mono text-sm focus:outline-none focus:border-[#D71920]"
            />
          </div>
          <OTPVerificationCard
            mobile={mobile}
            verified={otpVerified}
            onVerified={() => setOtpVerified(true)}
          />
          {loginMessage && (
            <div className="p-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs font-medium text-[#92400E]">
              {loginMessage}
            </div>
          )}
          {otpVerified && (
            <button
              type="button"
              onClick={handleVerifiedLogin}
              className="w-full min-h-[48px] rounded-xl bg-[#D71920] hover:bg-[#B01117] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span>Enter Verified Partner Dashboard</span>
            </button>
          )}
        </div>
      </div>

      {/* Role-Based Quick Portal Launcher */}
      <div className="rounded-2xl bg-white border border-[#E4E7EC] p-5 space-y-3">
        <h2 className="font-display font-bold text-base text-[#111315]">
          Role-Based Prototype Portals
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              setRole('distributor');
              navigate('distributor_portal');
            }}
            className="p-4 rounded-xl border border-[#E4E7EC] hover:border-[#D71920] text-left flex items-center gap-3"
          >
            <Building2 className="w-5 h-5 text-[#D71920] shrink-0" />
            <div>
              <p className="text-sm font-bold text-[#111315]">Distributor Dashboard</p>
              <p className="text-xs text-[#667085]">HAL-DIST-0104 · Padma Telecom</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setRole('retailer');
              navigate('retailer_portal');
            }}
            className="p-4 rounded-xl border border-[#E4E7EC] hover:border-[#D71920] text-left flex items-center gap-3"
          >
            <Store className="w-5 h-5 text-[#111315] shrink-0" />
            <div>
              <p className="text-sm font-bold text-[#111315]">Retailer Dashboard</p>
              <p className="text-xs text-[#667085]">HAL-RET-2041 · Mayer Doa Telecom</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setRole('fan');
              navigate('fanclub_portal');
            }}
            className="p-4 rounded-xl border border-[#E4E7EC] hover:border-[#16A34A] text-left flex items-center gap-3"
          >
            <MessageCircle className="w-5 h-5 text-[#16A34A] shrink-0" />
            <div>
              <p className="text-sm font-bold text-[#111315]">Fan Club Dashboard</p>
              <p className="text-xs text-[#667085]">HAL-FAN-8821 · WhatsApp Loyalty</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setRole('sales_rep');
              navigate('sales_portal');
            }}
            className="p-4 rounded-xl border border-[#E4E7EC] hover:border-[#D71920] text-left flex items-center gap-3"
          >
            <UserCheck className="w-5 h-5 text-[#D71920] shrink-0" />
            <div>
              <p className="text-sm font-bold text-[#111315]">Field Sales Representative</p>
              <p className="text-xs text-[#667085]">Market visits &amp; verifications</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setRole('super_admin');
              navigate('admin_portal');
            }}
            className="sm:col-span-2 p-4 rounded-xl bg-[#111315] text-white text-left flex items-center gap-3"
          >
            <Shield className="w-5 h-5 text-[#F87171] shrink-0" />
            <div>
              <p className="text-sm font-bold">Management &amp; Admin Console</p>
              <p className="text-xs text-[#D1D5DB]">
                Super Admin / Sales Head / RSM / ASM Approvals &amp; Analytics
              </p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
