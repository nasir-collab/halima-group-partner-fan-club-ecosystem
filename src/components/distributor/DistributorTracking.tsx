import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Download,
  FileWarning,
  Phone,
  Search,
  Sparkles,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import { DistributorStage } from '../../types/ecosystem';
import { StatusBadge } from '../ui/SharedUI';

const STAGES: { key: DistributorStage; label: string }[] = [
  { key: 'submitted', label: 'Application Submitted' },
  { key: 'under_verification', label: 'Under Verification' },
  { key: 'field_visit', label: 'Field Visit / Assessment' },
  { key: 'management_approval', label: 'Management Approval' },
  { key: 'approved', label: 'Approved / Decision' },
];

function getStageIndex(stage: DistributorStage) {
  if (stage === 'changes_requested') return 1;
  if (stage === 'rejected') return 4;
  return STAGES.findIndex((s) => s.key === stage);
}

export function DistributorTracking() {
  const {
    distributors,
    salesReps,
    lastCreatedDistributorRef,
    updateDistributorStage,
    setActiveDistributorId,
    setRole,
    navigate,
  } = useEcosystem();

  const [selectedRef, setSelectedRef] = useState(
    lastCreatedDistributorRef || distributors[0]?.referenceNumber || ''
  );
  const [query, setQuery] = useState('');

  const trimmedQuery = query.trim().toLowerCase();
  const activeApp = trimmedQuery
    ? distributors.find(
        (d) =>
          d.referenceNumber.toLowerCase().includes(trimmedQuery) ||
          (d.distributorId && d.distributorId.toLowerCase().includes(trimmedQuery)) ||
          d.businessName.toLowerCase().includes(trimmedQuery) ||
          d.mobile.replace(/\D/g, '').includes(trimmedQuery.replace(/\D/g, '') || '___')
      ) || null
    : distributors.find((d) => d.referenceNumber === selectedRef) || distributors[0] || null;

  const assignedRep =
    salesReps.find((r) => r.id === activeApp?.assignedRepId) || salesReps[0];
  const currentIdx = activeApp ? getStageIndex(activeApp.stage) : 0;

  const handleDownloadSummary = () => {
    if (!activeApp) return;
    const summary = [
      'HALIMA GROUP - DISTRIBUTOR APPLICATION SUMMARY (PROTOTYPE)',
      '=========================================================',
      `Reference Number : ${activeApp.referenceNumber}`,
      `Distributor ID   : ${activeApp.distributorId || 'Pending Approval'}`,
      `Status           : ${activeApp.stage.toUpperCase()}`,
      `Business Name    : ${activeApp.businessName}`,
      `Owner Name       : ${activeApp.ownerName}`,
      `Mobile / WhatsApp: ${activeApp.mobile}`,
      `Territory        : ${activeApp.upazila}, ${activeApp.district}, ${activeApp.division}`,
      `Submitted At     : ${activeApp.submittedAt}`,
      `Assigned Rep     : ${assignedRep.name} (${assignedRep.phone})`,
      `Remarks          : ${activeApp.verificationRemarks}`,
      '',
      'Note: Generated from Halima Group Interactive Prototype (Illustrative Data).',
    ].join('\n');

    const blob = new Blob([summary], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeApp.referenceNumber}_summary.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const simulateNextStage = () => {
    if (!activeApp || activeApp.stage === 'rejected') return;
    const order: DistributorStage[] = [
      'submitted',
      'under_verification',
      'field_visit',
      'management_approval',
      'approved',
    ];
    const next: DistributorStage =
      activeApp.stage === 'changes_requested'
        ? 'under_verification'
        : (() => {
            const idx = order.indexOf(activeApp.stage);
            return idx >= 0 && idx < order.length - 1 ? order[idx + 1] : 'approved';
          })();
    updateDistributorStage(
      activeApp.id,
      next,
      next === 'approved'
        ? 'Approved in executive walkthrough. Territory activated for retailer mapping.'
        : `Progressed to ${next.replace(/_/g, ' ')} during prototype walkthrough.`,
      'Prototype Walkthrough'
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#111315]">
            Distributor Application Tracking
          </h1>
          <p className="text-xs text-[#475467] mt-0.5">
            Track real-time verification milestones, outstanding documents, and Distributor ID issuance.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('distributor_apply')}
          className="min-h-[44px] px-4 rounded-xl bg-[#D71920] hover:bg-[#B01117] text-white text-xs font-semibold whitespace-nowrap self-start"
        >
          New Application
        </button>
      </div>

      {/* Search / Quick Switcher */}
      <div className="p-4 rounded-2xl bg-white border border-[#E4E7EC] space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#667085] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by Reference (e.g. APP-HAL-260127), ID, or Business Name"
              className="w-full min-h-[44px] pl-10 pr-9 rounded-xl border border-[#D0D5DD] text-sm focus:outline-none focus:border-[#D71920]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#667085] hover:text-[#111315]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <select
            value={activeApp?.referenceNumber || selectedRef}
            onChange={(e) => {
              setQuery('');
              setSelectedRef(e.target.value);
            }}
            aria-label="Select application record"
            className="min-h-[44px] px-3 rounded-xl border border-[#D0D5DD] bg-white text-xs font-medium text-[#111315]"
          >
            {distributors.map((d) => (
              <option key={d.id} value={d.referenceNumber}>
                {d.referenceNumber} · {d.businessName} ({d.stage})
              </option>
            ))}
          </select>
        </div>
      </div>

      {!activeApp ? (
        <div className="rounded-2xl bg-white border border-[#E4E7EC] p-8 text-center space-y-3">
          <p className="text-sm font-semibold text-[#111315]">
            No distributor application matched &ldquo;{query}&rdquo;
          </p>
          <p className="text-xs text-[#475467]">
            Verify the reference number (e.g. APP-HAL-260127) or clear the search filter to browse all applications.
          </p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="min-h-[40px] px-4 rounded-xl bg-[#111315] text-white text-xs font-semibold"
          >
            Clear Search
          </button>
        </div>
      ) : (
      <>
      {/* Main Application Status Card */}
      <div className="rounded-2xl bg-white border border-[#E4E7EC] p-5 sm:p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-[#E4E7EC]">
          <div>
            <p className="text-xs font-mono tabular-nums text-[#667085]">
              {activeApp.referenceNumber} · Submitted {activeApp.submittedAt}
            </p>
            <h2 className="font-display text-xl font-bold text-[#111315] mt-1">
              {activeApp.businessName}
            </h2>
            <p className="text-xs text-[#475467] mt-0.5">
              {activeApp.ownerName} · {activeApp.upazila}, {activeApp.district}, {activeApp.division}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge
              status={
                activeApp.stage === 'approved'
                  ? 'approved'
                  : activeApp.stage === 'rejected'
                  ? 'rejected'
                  : activeApp.stage === 'changes_requested'
                  ? 'warning'
                  : 'pending'
              }
              label={activeApp.stage.replace(/_/g, ' ')}
            />
            {activeApp.distributorId && (
              <span className="px-2.5 py-1 rounded-md bg-[#111315] text-white font-mono text-xs font-semibold">
                {activeApp.distributorId}
              </span>
            )}
          </div>
        </div>

        {/* 5-Step Progress Pipeline */}
        <div className="space-y-3">
          {STAGES.map((stage, idx) => {
            const isCompleted = activeApp.stage === 'approved' || idx < currentIdx;
            const isCurrent = idx === currentIdx && activeApp.stage !== 'approved';
            const isRejected = activeApp.stage === 'rejected' && idx === 4;

            return (
              <div key={stage.key} className="flex items-start gap-3">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center border text-xs font-bold ${
                      isRejected
                        ? 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]'
                        : isCompleted
                        ? 'bg-[#15803D] border-[#15803D] text-white'
                        : isCurrent
                        ? 'bg-[#D71920] border-[#D71920] text-white'
                        : 'bg-white border-[#D0D5DD] text-[#667085]'
                    }`}
                  >
                    {isRejected ? (
                      <XCircle className="w-4 h-4" />
                    ) : isCompleted ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : isCurrent ? (
                      <Clock className="w-4 h-4" />
                    ) : (
                      idx + 1
                    )}
                  </div>
                  {idx < STAGES.length - 1 && (
                    <div
                      className={`w-0.5 h-5 mt-1 ${
                        isCompleted ? 'bg-[#15803D]' : 'bg-[#E4E7EC]'
                      }`}
                    />
                  )}
                </div>
                <div className="pt-0.5">
                  <p
                    className={`text-sm font-semibold ${
                      isCurrent || isCompleted ? 'text-[#111315]' : 'text-[#667085]'
                    }`}
                  >
                    {isRejected ? 'Application Rejected' : stage.label}
                  </p>
                  {isCurrent && (
                    <p className="text-xs text-[#D71920] mt-0.5">Current Stage</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
          <div className="p-4 rounded-xl bg-[#F7F8FA] border border-[#E4E7EC] space-y-1.5">
            <p className="text-xs font-semibold text-[#667085]">Assigned Sales Representative</p>
            <p className="text-sm font-bold text-[#111315] flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-[#D71920]" />
              <span>{assignedRep.name}</span>
            </p>
            <p className="text-xs text-[#475467]">{assignedRep.roleTitle}</p>
            <p className="text-xs font-mono text-[#111315] flex items-center gap-1.5 pt-1">
              <Phone className="w-3.5 h-3.5 text-[#667085]" />
              <span>{assignedRep.phone}</span>
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#F7F8FA] border border-[#E4E7EC] space-y-1.5">
            <p className="text-xs font-semibold text-[#667085]">Verification Remarks &amp; Next Action</p>
            <p className="text-xs text-[#111315] leading-relaxed">{activeApp.verificationRemarks}</p>
            <p className="text-xs font-semibold text-[#D71920] pt-1">
              Next: {activeApp.nextAction}
            </p>
          </div>
        </div>

        {activeApp.outstandingDocs.length > 0 && (
          <div className="p-4 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] flex items-start gap-3">
            <FileWarning className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-[#92400E]">Outstanding Documents</p>
              <p className="text-xs text-[#B45309] mt-0.5">
                {activeApp.outstandingDocs.join(', ')}
              </p>
            </div>
          </div>
        )}

        {/* Activity History */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-semibold text-[#667085]">Application Activity Log</h3>
          <div className="divide-y divide-[#F2F4F7] border border-[#E4E7EC] rounded-xl">
            {activeApp.timeline.map((ev) => (
              <div key={ev.id} className="p-3 flex items-start justify-between gap-3 text-xs">
                <div>
                  <p className="font-semibold text-[#111315]">{ev.title}</p>
                  {ev.note && <p className="text-[#475467] mt-0.5">{ev.note}</p>}
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono text-[11px] text-[#667085] tabular-nums">{ev.timestamp}</p>
                  <p className="text-[11px] text-[#475467]">{ev.actor}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E4E7EC]">
          <button
            type="button"
            onClick={handleDownloadSummary}
            className="min-h-[44px] px-4 rounded-xl border border-[#D0D5DD] bg-white hover:bg-[#F7F8FA] text-xs font-semibold text-[#111315] inline-flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Download Application Summary</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            {activeApp.stage !== 'approved' && activeApp.stage !== 'rejected' && (
              <button
                type="button"
                onClick={simulateNextStage}
                className="min-h-[44px] px-4 rounded-xl bg-[#111315] hover:bg-[#272A2E] text-white text-xs font-semibold inline-flex items-center gap-2"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Demo: Advance Approval Stage</span>
              </button>
            )}
            {activeApp.stage === 'approved' && activeApp.distributorId && (
              <button
                type="button"
                onClick={() => {
                  setActiveDistributorId(activeApp.distributorId!);
                  setRole('distributor');
                  navigate('distributor_portal');
                }}
                className="min-h-[44px] px-5 rounded-xl bg-[#D71920] hover:bg-[#B01117] text-white text-xs font-semibold"
              >
                Open Distributor Partner Dashboard
              </button>
            )}
          </div>
        </div>
      </div>
      </>
      )}
    </div>
  );
}
