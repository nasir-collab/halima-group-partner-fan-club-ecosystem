import React, { useEffect, useState } from 'react';
import {
  Calendar,
  Camera,
  CheckCircle2,
  MapPin,
  Plus,
  Store,
  UserCheck,
} from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import { BANGLADESH_DIVISIONS } from '../../data/bangladeshGeo';
import { BottomSheetModal, StatusBadge } from '../ui/SharedUI';

export function SalesRepModule() {
  const {
    salesReps,
    activeRepId,
    setActiveRepId,
    distributors,
    retailers,
    visits,
    addMarketVisit,
    updateRetailerStatus,
    submitRetailerApplication,
    navigate,
  } = useEcosystem();

  const [tab, setTab] = useState<'today' | 'verifications' | 'visits' | 'onboard'>('today');
  const [visitModalOpen, setVisitModalOpen] = useState(false);

  // Quick Visit Form
  const [outletName, setOutletName] = useState('');
  const [outletType, setOutletType] = useState<'Retailer' | 'Distributor' | 'Lead'>('Retailer');
  const [visitDistrict, setVisitDistrict] = useState('Dhaka');
  const [visitUpazila, setVisitUpazila] = useState('Mirpur');
  const [visitRemarks, setVisitRemarks] = useState('');
  const [followUpDate, setFollowUpDate] = useState('2026-12-24');
  const [visitError, setVisitError] = useState('');
  const [visitOutcome, setVisitOutcome] = useState<
    'Verified' | 'Follow-up Scheduled' | 'Distributor Mapped' | 'Lead Captured'
  >('Verified');

  // Assisted Retailer Onboarding
  const [retShopName, setRetShopName] = useState('');
  const [retOwner, setRetOwner] = useState('');
  const [retMobile, setRetMobile] = useState('+880 17');
  const [retDivision, setRetDivision] = useState('Dhaka');
  const [retAddress, setRetAddress] = useState('');
  const [retConsent, setRetConsent] = useState(false);
  const [retDistId, setRetDistId] = useState(
    distributors.find((d) => d.stage === 'approved')?.distributorId || ''
  );
  const [feedback, setFeedback] = useState('');

  const rep = salesReps.find((r) => r.id === activeRepId) || salesReps[0];
  const approvedDistributors = distributors.filter((d) => d.stage === 'approved');
  const pendingRetailers = retailers.filter(
    (r) => r.status === 'submitted' || r.status === 'under_verification'
  );
  const pendingDistributors = distributors.filter(
    (d) => d.stage === 'field_visit' || d.stage === 'under_verification'
  );
  const repVisits = visits.filter((v) => v.repId === rep.id);

  useEffect(() => {
    const divObj = BANGLADESH_DIVISIONS.find((d) => d.name === rep.division);
    if (divObj) {
      setVisitDistrict(divObj.districts[0].name);
      setVisitUpazila(divObj.districts[0].upazilas[0]);
      setRetDivision(divObj.name);
      const matchingDist = approvedDistributors.find((d) => d.division === divObj.name);
      if (matchingDist?.distributorId) setRetDistId(matchingDist.distributorId);
    }
  }, [rep.id]);

  const handleLogVisit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!outletName.trim()) {
      setVisitError('Please enter the outlet or distributor name.');
      return;
    }
    setVisitError('');
    addMarketVisit({
      repId: rep.id,
      outletName: outletName.trim(),
      outletType,
      division: rep.division,
      district: visitDistrict,
      upazila: visitUpazila,
      gpsPinned: true,
      photoCaptured: true,
      remarks: visitRemarks.trim() || 'On-site field verification completed.',
      followUpDate: followUpDate || undefined,
      outcome: visitOutcome,
    });
    setOutletName('');
    setVisitRemarks('');
    setVisitModalOpen(false);
    setFeedback('Market visit with GPS & photo proof logged.');
  };

  const handleAssistedRetailer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!retShopName.trim() || !retOwner.trim() || retMobile.replace(/\D/g, '').length < 10 || !retConsent) {
      setFeedback('Enter shop name, owner name, valid mobile (+880), and confirm retailer consent.');
      return;
    }
    const divObj =
      BANGLADESH_DIVISIONS.find((d) => d.name === retDivision) || BANGLADESH_DIVISIONS[0];
    const distObj = divObj.districts[0];

    const created = submitRetailerApplication({
      shopName: retShopName,
      ownerName: retOwner,
      mobile: retMobile,
      whatsapp: retMobile,
      shopCategory: 'Mobile & Electronics',
      yearsInBusiness: '3 Years',
      shopType: 'Mobile Store',
      division: divObj.name,
      district: distObj.name,
      upazila: distObj.upazilas[0],
      fullAddress: retAddress || `${distObj.upazilas[0]} Bazar, ${distObj.name}`,
      gpsCoords: { lat: distObj.lat, lng: distObj.lng },
      storefrontPhotoName: 'field_rep_capture.jpg',
      hasTradeLicence: true,
      interestedCategories: ['Mobile Accessories', 'Chargers and Power Banks', 'Halima Mobile'],
      assignedDistributorId: retDistId || undefined,
      distributorAssignmentRequested: !retDistId,
      territoryLabel: `${distObj.name} · ${distObj.upazilas[0]}`,
      assignedRepId: rep.id,
      otpVerified: true,
      onboardedByRep: true,
    });

    setRetShopName('');
    setRetOwner('');
    setRetAddress('');
    setRetConsent(false);
    setFeedback(`Retailer ${created.referenceNumber} onboarded with consent & GPS pin!`);
    setTab('verifications');
  };

  return (
    <div className="space-y-5">
      {feedback && (
        <div className="p-3.5 rounded-xl bg-[#111315] text-white text-xs font-semibold flex items-center justify-between">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback('')} className="text-[#9CA3AF]">
            Close
          </button>
        </div>
      )}

      {/* Sales Rep Header */}
      <div className="rounded-2xl bg-[#111315] text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-[#F87171] font-semibold">Field Sales Mobile App</p>
          <h1 className="font-display text-xl sm:text-2xl font-bold mt-0.5">{rep.name}</h1>
          <p className="text-xs text-[#D1D5DB] mt-0.5">
            {rep.roleTitle} · Territory: {rep.territory}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={rep.id}
            onChange={(e) => setActiveRepId(e.target.value)}
            aria-label="Select sales representative"
            className="min-h-[40px] px-3 rounded-xl bg-white/10 border border-white/20 text-xs text-white"
          >
            {salesReps.map((r) => (
              <option key={r.id} value={r.id} className="text-[#111315]">
                {r.name} ({r.division})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setVisitModalOpen(true)}
            className="min-h-[40px] px-3.5 rounded-xl bg-[#D71920] hover:bg-[#B01117] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Record Visit</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-white border border-[#E4E7EC]">
          <p className="text-xs text-[#667085]">Visits Today</p>
          <p className="font-display text-2xl font-bold text-[#111315] tabular-nums mt-1">
            {rep.visitsToday}
          </p>
        </div>
        <div className="p-4 rounded-xl bg-white border border-[#E4E7EC]">
          <p className="text-xs text-[#667085]">Pending Verifications</p>
          <p className="font-display text-2xl font-bold text-[#D71920] tabular-nums mt-1">
            {pendingRetailers.length + pendingDistributors.length}
          </p>
        </div>
        <div className="p-4 rounded-xl bg-white border border-[#E4E7EC]">
          <p className="text-xs text-[#667085]">Monthly Progress</p>
          <p className="font-display text-2xl font-bold text-[#111315] tabular-nums mt-1">
            {rep.onboardedThisMonth} / {rep.monthlyTargetRetailers}
          </p>
        </div>
          <div className="p-4 rounded-xl bg-white border border-[#E4E7EC]">
            <p className="text-xs text-[#667085]">Territory Hit Rate</p>
            <p className="font-display text-2xl font-bold text-[#15803D] tabular-nums mt-1">
              {Math.round((rep.onboardedThisMonth / (rep.monthlyTargetRetailers || 1)) * 100)}%
            </p>
          </div>
      </div>

      {/* Segmented Tabs */}
      <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#E4E7EC]/70">
        {(
          [
            { key: 'today', label: "Today's Tasks" },
            { key: 'verifications', label: 'Verify Queue' },
            { key: 'onboard', label: 'Add Retailer' },
            { key: 'visits', label: 'Visit Log' },
          ] as const
        ).map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`min-h-[42px] px-2 rounded-lg text-xs font-semibold truncate transition-colors ${
              tab === item.key
                ? 'bg-white text-[#111315] shadow-xs'
                : 'text-[#475467] hover:text-[#111315]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB: TODAY'S TASKS */}
      {tab === 'today' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-white border border-[#E4E7EC] p-5 space-y-3">
            <h2 className="font-display font-bold text-base text-[#111315]">
              Assigned Distributor Field Assessments
            </h2>
            {pendingDistributors.length === 0 ? (
              <p className="text-xs text-[#667085]">All distributor assessments complete.</p>
            ) : (
              <div className="space-y-2.5">
                {pendingDistributors.map((d) => (
                  <div
                    key={d.id}
                    className="p-3.5 rounded-xl bg-[#F7F8FA] border border-[#E4E7EC] flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#111315]">{d.businessName}</p>
                      <p className="text-xs text-[#475467]">
                        {d.referenceNumber} · {d.district} · {d.stage.replace('_', ' ')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('distributor_track')}
                      className="min-h-[38px] px-3 rounded-lg bg-[#111315] text-white text-xs font-semibold shrink-0"
                    >
                      Inspect
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-white border border-[#E4E7EC] p-5 space-y-3">
            <h2 className="font-display font-bold text-base text-[#111315]">
              Quick Field Actions
            </h2>
            <div className="grid grid-cols-1 gap-2.5">
              <button
                type="button"
                onClick={() => setTab('onboard')}
                className="min-h-[48px] px-4 rounded-xl bg-[#D71920] text-white text-xs font-semibold flex items-center justify-between"
              >
                <span>Register New Retailer (With Consent)</span>
                <Store className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('distributor_apply')}
                className="min-h-[48px] px-4 rounded-xl border border-[#D0D5DD] bg-white text-[#111315] text-xs font-semibold flex items-center justify-between"
              >
                <span>Register Distributor Lead</span>
                <UserCheck className="w-4 h-4 text-[#D71920]" />
              </button>
              <button
                type="button"
                onClick={() => setVisitModalOpen(true)}
                className="min-h-[48px] px-4 rounded-xl border border-[#D0D5DD] bg-white text-[#111315] text-xs font-semibold flex items-center justify-between"
              >
                <span>Record Market Visit &amp; Follow-Up</span>
                <Calendar className="w-4 h-4 text-[#111315]" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB: VERIFICATION QUEUE */}
      {tab === 'verifications' && (
        <div className="rounded-2xl bg-white border border-[#E4E7EC] overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-[#E4E7EC]">
            <h2 className="font-display font-bold text-base text-[#111315]">
              Pending Retailer Verifications ({pendingRetailers.length})
            </h2>
            <p className="text-xs text-[#475467]">
              Verify shop photo, GPS pin, and map an authorised distributor
            </p>
          </div>

          {pendingRetailers.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#667085]">
              No pending retailer applications right now.
            </div>
          ) : (
            <div className="divide-y divide-[#F2F4F7]">
              {pendingRetailers.map((ret) => (
                <div
                  key={ret.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-bold text-[#111315]">{ret.shopName}</p>
                    <p className="text-xs text-[#475467]">
                      {ret.referenceNumber} · {ret.ownerName} · {ret.territoryLabel}
                    </p>
                    <p className="text-[11px] font-mono text-[#667085] mt-0.5">
                      GPS: {ret.gpsCoords.lat.toFixed(3)}, {ret.gpsCoords.lng.toFixed(3)} · Photo:{' '}
                      {ret.storefrontPhotoName}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status="pending" label={ret.status.replace('_', ' ')} />
                    <button
                      type="button"
                      onClick={() => {
                        const dist =
                          approvedDistributors.find((d) => d.division === ret.division)
                            ?.distributorId || approvedDistributors[0]?.distributorId;
                        updateRetailerStatus(
                          ret.id,
                          'approved',
                          dist,
                          dist
                            ? `Field verified by ${rep.name} & mapped to ${dist}`
                            : `Field verified by ${rep.name} (pending distributor hub assignment)`
                        );
                        setFeedback(
                          dist
                            ? `${ret.shopName} verified and mapped to ${dist}!`
                            : `${ret.shopName} verified!`
                        );
                      }}
                      className="min-h-[40px] px-3.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Verify &amp; Map</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: ASSISTED RETAILER ONBOARDING */}
      {tab === 'onboard' && (
        <form
          onSubmit={handleAssistedRetailer}
          className="rounded-2xl bg-white border border-[#E4E7EC] p-5 space-y-4"
        >
          <div>
            <h2 className="font-display font-bold text-base text-[#111315]">
              Assisted Field Retailer Onboarding
            </h2>
            <p className="text-xs text-[#475467]">
              Onboard a retail shop directly during your market visit with owner consent.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <input
              type="text"
              value={retShopName}
              onChange={(e) => setRetShopName(e.target.value)}
              placeholder="Shop / Outlet Name *"
              className="min-h-[44px] px-3.5 rounded-xl border border-[#D0D5DD] text-sm"
            />
            <input
              type="text"
              value={retOwner}
              onChange={(e) => setRetOwner(e.target.value)}
              placeholder="Owner Name *"
              className="min-h-[44px] px-3.5 rounded-xl border border-[#D0D5DD] text-sm"
            />
            <input
              type="tel"
              value={retMobile}
              onChange={(e) => setRetMobile(e.target.value)}
              placeholder="+880 17XX-XXXXXX"
              className="min-h-[44px] px-3.5 rounded-xl border border-[#D0D5DD] text-sm font-mono"
            />
            <select
              value={retDivision}
              onChange={(e) => {
                const nextDiv = e.target.value;
                setRetDivision(nextDiv);
                const matchDist = approvedDistributors.find((d) => d.division === nextDiv);
                if (matchDist?.distributorId) setRetDistId(matchDist.distributorId);
              }}
              className="min-h-[44px] px-3 rounded-xl border border-[#D0D5DD] bg-white text-sm"
            >
              {BANGLADESH_DIVISIONS.map((d) => (
                <option key={d.name} value={d.name}>
                  {d.name} Division
                </option>
              ))}
            </select>
            <input
              type="text"
              value={retAddress}
              onChange={(e) => setRetAddress(e.target.value)}
              placeholder="Market / Street Address"
              className="min-h-[44px] px-3.5 rounded-xl border border-[#D0D5DD] text-sm"
            />
            <select
              value={retDistId}
              onChange={(e) => setRetDistId(e.target.value)}
              className="min-h-[44px] px-3 rounded-xl border border-[#D0D5DD] bg-white text-sm"
            >
              {approvedDistributors.map((d) => (
                <option key={d.id} value={d.distributorId}>
                  Map to: {d.distributorId} · {d.businessName}
                </option>
              ))}
            </select>
          </div>
          <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F7F8FA] border border-[#E4E7EC] text-xs text-[#344054] cursor-pointer">
            <input
              type="checkbox"
              checked={retConsent}
              onChange={(e) => setRetConsent(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-[#D71920]"
            />
            <span>
              Retailer proprietor consented to Halima Group registration, GPS capture, and storefront photo verification.
            </span>
          </label>
          <button
            type="submit"
            className="min-h-[48px] px-6 rounded-xl bg-[#D71920] hover:bg-[#B01117] text-white text-sm font-semibold"
          >
            Submit Field Onboarding
          </button>
        </form>
      )}

      {/* TAB: VISIT HISTORY */}
      {tab === 'visits' && (
        <div className="rounded-2xl bg-white border border-[#E4E7EC] overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-[#E4E7EC] flex items-center justify-between">
            <h2 className="font-display font-bold text-base text-[#111315]">
              Market Visit History &amp; Activity Timeline
            </h2>
            <button
              type="button"
              onClick={() => setVisitModalOpen(true)}
              className="min-h-[38px] px-3 rounded-lg bg-[#111315] text-white text-xs font-semibold"
            >
              + Log Visit
            </button>
          </div>
          <div className="divide-y divide-[#F2F4F7]">
            {repVisits.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#667085]">
                No market visits logged yet for {rep.name}. Tap &ldquo;+ Log Visit&rdquo; to record a visit.
              </div>
            ) : (
              repVisits.map((v) => (
                <div key={v.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-[#111315]">
                      {v.outletName} · <span className="font-normal text-[#475467]">{v.outletType}</span>
                    </p>
                    <p className="text-xs text-[#475467] mt-0.5">{v.remarks}</p>
                    <p className="text-[11px] font-mono text-[#667085] mt-1">
                      {v.upazila}, {v.district} · {v.visitTime}
                      {v.followUpDate ? ` · Follow-up: ${v.followUpDate}` : ''}
                    </p>
                  </div>
                  <StatusBadge status="approved" label={v.outcome} />
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Record Visit Modal */}
      <BottomSheetModal
        open={visitModalOpen}
        title="Record Field Market Visit"
        onClose={() => setVisitModalOpen(false)}
      >
        <form onSubmit={handleLogVisit} className="space-y-3.5">
          <input
            type="text"
            value={outletName}
            onChange={(e) => setOutletName(e.target.value)}
            placeholder="Outlet or Distributor Name *"
            className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D0D5DD] text-sm"
          />
          <div className="grid grid-cols-2 gap-2.5">
            <select
              value={outletType}
              onChange={(e) => setOutletType(e.target.value as typeof outletType)}
              className="min-h-[44px] px-3 rounded-xl border border-[#D0D5DD] bg-white text-sm"
            >
              <option value="Retailer">Retailer</option>
              <option value="Distributor">Distributor</option>
              <option value="Lead">New Lead</option>
            </select>
            <select
              value={visitOutcome}
              onChange={(e) => setVisitOutcome(e.target.value as typeof visitOutcome)}
              className="min-h-[44px] px-3 rounded-xl border border-[#D0D5DD] bg-white text-sm"
            >
              <option value="Verified">Verified</option>
              <option value="Follow-up Scheduled">Follow-up Scheduled</option>
              <option value="Distributor Mapped">Distributor Mapped</option>
              <option value="Lead Captured">Lead Captured</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="text"
              value={visitDistrict}
              onChange={(e) => setVisitDistrict(e.target.value)}
              placeholder="District"
              className="min-h-[44px] px-3.5 rounded-xl border border-[#D0D5DD] text-sm"
            />
            <input
              type="text"
              value={visitUpazila}
              onChange={(e) => setVisitUpazila(e.target.value)}
              placeholder="Upazila"
              className="min-h-[44px] px-3.5 rounded-xl border border-[#D0D5DD] text-sm"
            />
          </div>
          <textarea
            rows={2}
            value={visitRemarks}
            onChange={(e) => setVisitRemarks(e.target.value)}
            placeholder="Visit remarks & next steps..."
            className="w-full p-3 rounded-xl border border-[#D0D5DD] text-sm"
          />
          <div>
            <label className="block text-xs font-medium text-[#344054] mb-1">
              Follow-Up Date
            </label>
            <input
              type="date"
              value={followUpDate}
              onChange={(e) => setFollowUpDate(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-xl border border-[#D0D5DD] text-sm"
            />
          </div>
          {visitError && (
            <p className="text-xs text-[#B91C1C] font-medium">{visitError}</p>
          )}
          <div className="flex items-center justify-between gap-2 text-xs text-[#475467]">
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#D71920]" /> GPS auto-pinned
            </span>
            <span className="inline-flex items-center gap-1">
              <Camera className="w-3.5 h-3.5 text-[#15803D]" /> Photo ready
            </span>
          </div>
          <button
            type="submit"
            className="w-full min-h-[48px] rounded-xl bg-[#D71920] text-white text-sm font-semibold"
          >
            Save Market Visit
          </button>
        </form>
      </BottomSheetModal>
    </div>
  );
}
