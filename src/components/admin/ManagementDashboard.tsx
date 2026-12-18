import { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  FileText,
  Shield,
  XCircle,
} from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import { UNCOVERED_TERRITORIES } from '../../data/bangladeshGeo';
import { DistributorApplication, UserRole } from '../../types/ecosystem';
import { BottomSheetModal, StatusBadge } from '../ui/SharedUI';

const MANAGEMENT_ROLES: { key: UserRole; label: string }[] = [
  { key: 'super_admin', label: 'Super Admin' },
  { key: 'sales_head', label: 'Sales Head' },
  { key: 'rsm', label: 'Regional Sales Manager' },
  { key: 'asm', label: 'Area Sales Manager' },
];

export function ManagementDashboard() {
  const {
    role,
    setRole,
    distributors,
    retailers,
    fanMembers,
    salesReps,
    distributorPOs,
    updateDistributorStage,
    updateRetailerStatus,
    updateCompanyOrderStatus,
    navigate,
  } = useEcosystem();

  const [section, setSection] = useState<'applications' | 'orders' | 'territories' | 'analytics'>(
    'applications'
  );
  const [showAllRetailers, setShowAllRetailers] = useState(false);
  const [inspectApp, setInspectApp] = useState<DistributorApplication | null>(null);
  const [adminRemarks, setAdminRemarks] = useState('');
  const [assignedRsm, setAssignedRsm] = useState('Nurul Amin (RSM Dhaka)');
  const [toast, setToast] = useState('');
  const toastTimerRef = useRef<number | null>(null);

  const approvedDists = distributors.filter((d) => d.stage === 'approved');
  const pendingDists = distributors.filter(
    (d) => d.stage !== 'approved' && d.stage !== 'rejected'
  );
  const pendingRetailers = retailers.filter(
    (r) => r.status === 'submitted' || r.status === 'under_verification'
  );
  const activeTerritories = new Set(approvedDists.map((d) => d.division)).size;

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const notify = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(''), 3500);
  };

  // Analytics aggregations
  const divisionBreakdown = Array.from(
    retailers.reduce((acc, r) => {
      acc.set(r.division, (acc.get(r.division) || 0) + 1);
      return acc;
    }, new Map<string, number>())
  ).sort((a, b) => b[1] - a[1]);

  const categoryInterest = Array.from(
    retailers.reduce((acc, r) => {
      r.interestedCategories.forEach((c) => acc.set(c, (acc.get(c) || 0) + 1));
      return acc;
    }, new Map<string, number>())
  ).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-5">
      {toast && (
        <div className="p-3.5 rounded-xl bg-[#111315] text-white text-xs font-semibold flex items-center justify-between">
          <span>{toast}</span>
          <button type="button" onClick={() => setToast('')} className="text-[#9CA3AF]">
            Close
          </button>
        </div>
      )}

      {/* Executive Header & Role Selector */}
      <div className="rounded-2xl bg-[#111315] text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#F87171] flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5" />
            <span>Halima Group Role-Based Management Console</span>
          </p>
          <h1 className="font-display text-xl sm:text-2xl font-bold mt-1">
            Distribution, Retailer &amp; Fan Club Operations
          </h1>
          <p className="text-xs text-[#D1D5DB] mt-0.5">
            Demo KPIs &amp; illustrative operational workflows · Ready for ERP &amp; CRM integration
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {MANAGEMENT_ROLES.map((mr) => (
            <button
              key={mr.key}
              type="button"
              onClick={() => setRole(mr.key)}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors ${
                role === mr.key
                  ? 'bg-[#D71920] text-white'
                  : 'bg-white/10 text-[#D1D5DB] hover:bg-white/15'
              }`}
            >
              {mr.label}
            </button>
          ))}
        </div>
      </div>

      {/* 8 Executive KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Dist. Applications', val: distributors.length },
          { label: 'Approved Distributors', val: approvedDists.length },
          { label: 'Pending Dist. Apps', val: pendingDists.length },
          { label: 'Total Retailers', val: retailers.length },
          { label: 'Pending Retailer Approvals', val: pendingRetailers.length },
          { label: 'Active Divisions', val: activeTerritories },
          { label: 'Fan Club Members', val: fanMembers.length },
          { label: 'New This Month (Demo)', val: distributors.length + retailers.length },
        ].map((kpi) => (
          <div key={kpi.label} className="p-4 rounded-xl bg-white border border-[#E4E7EC]">
            <p className="text-xs text-[#667085]">{kpi.label}</p>
            <p className="font-display text-2xl font-bold text-[#111315] tabular-nums mt-1">
              {kpi.val}
            </p>
          </div>
        ))}
      </div>

      {/* Section Switcher */}
      <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#E4E7EC]/70">
        {(
          [
            { key: 'applications', label: 'Applications' },
            { key: 'orders', label: `Company POs (${distributorPOs.length})` },
            { key: 'territories', label: 'Territories' },
            { key: 'analytics', label: 'Analytics' },
          ] as const
        ).map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setSection(item.key)}
            className={`min-h-[42px] px-1 rounded-lg text-xs font-semibold truncate transition-colors ${
              section === item.key
                ? 'bg-white text-[#111315] shadow-xs'
                : 'text-[#475467] hover:text-[#111315]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* SECTION 1: APPLICATION MANAGEMENT */}
      {section === 'applications' && (
        <div className="space-y-5">
          {/* Distributor Applications */}
          <div className="rounded-2xl bg-white border border-[#E4E7EC] overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-[#E4E7EC] flex items-center justify-between">
              <div>
                <h2 className="font-display font-bold text-base text-[#111315]">
                  Distributor Applications ({distributors.length})
                </h2>
                <p className="text-xs text-[#475467]">
                  Verify documents, assign managers, and approve Distributor IDs
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('distributor_apply')}
                className="min-h-[38px] px-3 rounded-lg bg-[#F2F4F7] text-xs font-semibold text-[#111315]"
              >
                + New App
              </button>
            </div>

            <div className="divide-y divide-[#F2F4F7]">
              {distributors.map((app) => (
                <div
                  key={app.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F9FAFB]"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#667085]">
                        {app.referenceNumber}
                      </span>
                      {app.distributorId && (
                        <span className="font-mono text-xs font-bold text-[#15803D]">
                          {app.distributorId}
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-bold text-[#111315] mt-0.5">{app.businessName}</p>
                    <p className="text-xs text-[#475467]">
                      {app.ownerName} · {app.district}, {app.division} · Docs:{' '}
                      {app.documents.length}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge
                      status={
                        app.stage === 'approved'
                          ? 'approved'
                          : app.stage === 'rejected'
                          ? 'rejected'
                          : app.stage === 'changes_requested'
                          ? 'warning'
                          : 'pending'
                      }
                      label={app.stage.replace(/_/g, ' ')}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setInspectApp(app);
                        setAdminRemarks(app.verificationRemarks);
                        setAssignedRsm(app.assignedRegionalManager || 'Nurul Amin (RSM Dhaka)');
                      }}
                      className="min-h-[40px] px-3.5 rounded-lg bg-[#111315] text-white text-xs font-semibold"
                    >
                      Review / Process
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Retailer Applications */}
          <div className="rounded-2xl bg-white border border-[#E4E7EC] overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-[#E4E7EC] flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display font-bold text-base text-[#111315]">
                  Retailer Applications &amp; Distributor Mapping ({retailers.length})
                </h2>
                <p className="text-xs text-[#475467]">
                  Approve pending retailers and assign them to an active territory distributor
                </p>
              </div>
              {retailers.length > 8 && (
                <button
                  type="button"
                  onClick={() => setShowAllRetailers((prev) => !prev)}
                  className="min-h-[36px] px-3 rounded-lg bg-[#F2F4F7] text-xs font-semibold text-[#111315] whitespace-nowrap shrink-0"
                >
                  {showAllRetailers ? 'Show Fewer' : `View All (${retailers.length})`}
                </button>
              )}
            </div>
            <div className="divide-y divide-[#F2F4F7]">
              {(showAllRetailers ? retailers : retailers.slice(0, 8)).map((ret) => (
                <div
                  key={ret.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-bold text-[#111315]">{ret.shopName}</p>
                    <p className="text-xs text-[#475467]">
                      {ret.referenceNumber} · {ret.territoryLabel} · Mapped:{' '}
                      <span className="font-mono font-semibold text-[#111315]">
                        {ret.assignedDistributorId || 'Unmapped'}
                      </span>
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge
                      status={
                        ret.status === 'approved'
                          ? 'approved'
                          : ret.status === 'rejected'
                          ? 'rejected'
                          : 'pending'
                      }
                      label={ret.retailerId || ret.status.replace(/_/g, ' ')}
                    />
                    {(ret.status === 'submitted' || ret.status === 'under_verification') && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            const targetDist =
                              ret.assignedDistributorId ||
                              approvedDists.find((d) => d.division === ret.division)
                                ?.distributorId ||
                              approvedDists[0]?.distributorId;
                            updateRetailerStatus(
                              ret.id,
                              'approved',
                              targetDist,
                              targetDist
                                ? `Approved by Management & mapped to ${targetDist}`
                                : 'Approved by Management'
                            );
                            notify(
                              targetDist
                                ? `${ret.shopName} approved and mapped to ${targetDist}!`
                                : `${ret.shopName} approved!`
                            );
                          }}
                          className="min-h-[38px] px-3 rounded-lg bg-[#15803D] text-white text-xs font-semibold"
                        >
                          Approve &amp; Map
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            updateRetailerStatus(
                              ret.id,
                              'rejected',
                              undefined,
                              'Declined during management review.'
                            );
                            notify(`${ret.shopName} marked rejected.`);
                          }}
                          className="min-h-[38px] px-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] text-xs font-semibold"
                        >
                          Reject
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 1B: DISTRIBUTOR CONSOLIDATED & DIRECT POs */}
      {section === 'orders' && (
        <div className="rounded-2xl bg-white border border-[#E4E7EC] overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-[#E4E7EC]">
            <h2 className="font-display font-bold text-base text-[#111315]">
              Distributor Company Purchase Orders ({distributorPOs.length})
            </h2>
            <p className="text-xs text-[#475467]">
              Merged dealer orders and direct Quick Orders received from authorised distributors
            </p>
          </div>
          <div className="divide-y divide-[#F2F4F7]">
            {distributorPOs.map((po) => {
              const distName =
                distributors.find((d) => d.distributorId === po.distributorId)?.businessName ||
                po.distributorId;
              return (
                <div
                  key={po.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#111315]">
                        {po.poNumber}
                      </span>
                      <span className="text-[11px] px-2 py-0.5 rounded bg-[#F2F4F7] text-[#344054]">
                        {po.source}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-[#111315]">{distName}</p>
                    <p className="text-xs text-[#475467] font-mono">
                      {po.totalItemsCount} SKUs · {po.totalQty} pcs · ৳
                      {po.totalValueBDT.toLocaleString('en-IN')} · {po.createdAt}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge
                      status={
                        po.status === 'Delivered' || po.status === 'Confirmed by Plant'
                          ? 'approved'
                          : po.status === 'Dispatched'
                          ? 'neutral'
                          : 'pending'
                      }
                      label={po.status}
                    />
                    {po.status === 'Submitted to Halima' && (
                      <button
                        type="button"
                        onClick={() => {
                          updateCompanyOrderStatus(po.id, 'Confirmed by Plant');
                          notify(`${po.poNumber} confirmed by Cumilla Plant.`);
                        }}
                        className="min-h-[38px] px-3 rounded-lg bg-[#15803D] text-white text-xs font-semibold"
                      >
                        Confirm PO
                      </button>
                    )}
                    {po.status === 'Confirmed by Plant' && (
                      <button
                        type="button"
                        onClick={() => {
                          updateCompanyOrderStatus(po.id, 'Dispatched');
                          notify(`${po.poNumber} marked Dispatched.`);
                        }}
                        className="min-h-[38px] px-3 rounded-lg bg-[#111315] text-white text-xs font-semibold"
                      >
                        Dispatch
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 2: TERRITORY & PARTNER COVERAGE */}
      {section === 'territories' && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-white border border-[#E4E7EC] p-5 space-y-3">
            <h2 className="font-display font-bold text-base text-[#111315]">
              Distributor-Wise Retailer Network
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {approvedDists.map((dist) => {
                const count = retailers.filter(
                  (r) => r.assignedDistributorId === dist.distributorId
                ).length;
                return (
                  <div
                    key={dist.id}
                    className="p-4 rounded-xl bg-[#F7F8FA] border border-[#E4E7EC] flex items-start justify-between gap-3"
                  >
                    <div>
                      <p className="font-mono text-xs font-semibold text-[#D71920]">
                        {dist.distributorId}
                      </p>
                      <p className="text-sm font-bold text-[#111315] mt-0.5">{dist.businessName}</p>
                      <p className="text-xs text-[#475467] mt-0.5">{dist.preferredTerritory}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-display text-xl font-bold tabular-nums text-[#111315]">
                        {count}
                      </p>
                      <p className="text-[11px] text-[#667085]">Mapped Shops</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-[#E4E7EC] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-base text-[#111315]">
                Uncovered Territories &amp; Expansion Opportunities
              </h2>
              <span className="text-xs text-[#667085]">Target Districts</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {UNCOVERED_TERRITORIES.map((u) => (
                <div
                  key={u.district}
                  className="p-3.5 rounded-xl border border-[#E4E7EC] flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-bold text-[#111315]">
                      {u.upazila}, {u.district}
                    </p>
                    <p className="text-xs text-[#475467]">
                      {u.division} Division · Est. {u.potentialOutlets} retail outlets
                    </p>
                  </div>
                  <StatusBadge
                    status={u.priority === 'High' ? 'warning' : 'neutral'}
                    label={`${u.priority} Priority`}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: PERFORMANCE ANALYTICS */}
      {section === 'analytics' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Division Retailer Coverage */}
          <div className="rounded-2xl bg-white border border-[#E4E7EC] p-5 space-y-4">
            <h2 className="font-display font-bold text-base text-[#111315] flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#D71920]" />
              <span>Division-Wise Retailer Coverage</span>
            </h2>
            <div className="space-y-3">
              {divisionBreakdown.map(([div, count]) => {
                const max = Math.max(...divisionBreakdown.map((d) => d[1]), 1);
                const pct = Math.round((count / max) * 100);
                return (
                  <div key={div} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-[#111315]">{div}</span>
                      <span className="font-mono tabular-nums text-[#475467]">{count} outlets</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#F2F4F7] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#D71920]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Product Category Demand */}
          <div className="rounded-2xl bg-white border border-[#E4E7EC] p-5 space-y-4">
            <h2 className="font-display font-bold text-base text-[#111315]">
              Retailer Product-Category Interest
            </h2>
            <div className="space-y-3">
              {categoryInterest.slice(0, 6).map(([cat, count]) => {
                const max = Math.max(...categoryInterest.map((c) => c[1]), 1);
                const pct = Math.round((count / max) * 100);
                return (
                  <div key={cat} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-[#111315]">{cat}</span>
                      <span className="font-mono tabular-nums text-[#475467]">
                        {count} selections
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#F2F4F7] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#111315]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Sales Rep Activity Summary */}
          <div className="md:col-span-2 rounded-2xl bg-white border border-[#E4E7EC] p-5 space-y-3">
            <h2 className="font-display font-bold text-base text-[#111315]">
              Field Sales Representative Activity
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {salesReps.map((rep) => (
                <div key={rep.id} className="p-3.5 rounded-xl bg-[#F7F8FA] border border-[#E4E7EC]">
                  <p className="text-sm font-bold text-[#111315]">{rep.name}</p>
                  <p className="text-xs text-[#475467]">{rep.division} · {rep.territory}</p>
                  <p className="text-xs font-mono tabular-nums text-[#111315] mt-2">
                    Onboarded: {rep.onboardedThisMonth}/{rep.monthlyTargetRetailers} · Today:{' '}
                    {rep.visitsToday} visits
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Application Verification & Approval Modal */}
      <BottomSheetModal
        open={!!inspectApp}
        title={inspectApp ? `Review · ${inspectApp.referenceNumber}` : 'Review Application'}
        onClose={() => setInspectApp(null)}
      >
        {inspectApp && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-[#F7F8FA] border border-[#E4E7EC] space-y-1 text-xs">
              <p className="text-sm font-bold text-[#111315]">{inspectApp.businessName}</p>
              <p className="text-[#475467]">
                Owner: {inspectApp.ownerName} · {inspectApp.mobile}
              </p>
              <p className="text-[#475467]">
                Territory: {inspectApp.upazila}, {inspectApp.district}, {inspectApp.division}
              </p>
              <p className="text-[#475467]">
                Capacity: {inspectApp.storageCapacitySqFt} · {inspectApp.deliveryVehicles}
              </p>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#344054]">
                Submitted Documents ({inspectApp.documents.length})
              </p>
              {inspectApp.documents.length === 0 ? (
                <p className="text-xs text-[#B45309]">No documents uploaded yet.</p>
              ) : (
                <div className="space-y-1.5">
                  {inspectApp.documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="px-3 py-2 rounded-lg bg-[#F7F8FA] border border-[#E4E7EC] flex items-center justify-between text-xs"
                    >
                      <span className="font-medium text-[#111315] flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-[#D71920]" />
                        {doc.docType}
                      </span>
                      <span className="font-mono text-[11px] text-[#667085]">{doc.fileName}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#344054] mb-1">
                Assign Regional Manager
              </label>
              <select
                value={assignedRsm}
                onChange={(e) => setAssignedRsm(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#D0D5DD] bg-white text-xs"
              >
                <option value="Nurul Amin (RSM Dhaka)">Nurul Amin (RSM Dhaka)</option>
                <option value="Shafiqul Islam (RSM East)">Shafiqul Islam (RSM East)</option>
                <option value="Kamruzzaman Sheikh (RSM West)">Kamruzzaman Sheikh (RSM West)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#344054] mb-1">
                Verification Remarks
              </label>
              <textarea
                rows={2}
                value={adminRemarks}
                onChange={(e) => setAdminRemarks(e.target.value)}
                className="w-full p-3 rounded-xl border border-[#D0D5DD] text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  updateDistributorStage(
                    inspectApp.id,
                    'approved',
                    adminRemarks || 'Approved by Management Console.',
                    'Management Console',
                    assignedRsm
                  );
                  notify(`Approved! Distributor ID generated for ${inspectApp.businessName}.`);
                  setInspectApp(null);
                }}
                className="min-h-[44px] rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Approve &amp; Issue ID</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  updateDistributorStage(
                    inspectApp.id,
                    'changes_requested',
                    adminRemarks || 'Please upload updated TIN or Trade Licence.',
                    'Management Console',
                    assignedRsm
                  );
                  notify(`Changes requested for ${inspectApp.referenceNumber}.`);
                  setInspectApp(null);
                }}
                className="min-h-[44px] rounded-xl border border-[#FDE68A] bg-[#FFFBEB] text-[#B45309] text-xs font-semibold"
              >
                Request Changes
              </button>
              <button
                type="button"
                onClick={() => {
                  updateDistributorStage(
                    inspectApp.id,
                    'rejected',
                    adminRemarks || 'Application declined after territory review.',
                    'Management Console',
                    assignedRsm
                  );
                  notify(`Application ${inspectApp.referenceNumber} marked rejected.`);
                  setInspectApp(null);
                }}
                className="min-h-[44px] rounded-xl border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] text-xs font-semibold inline-flex items-center justify-center gap-1"
              >
                <XCircle className="w-4 h-4" />
                <span>Reject</span>
              </button>
            </div>
          </div>
        )}
      </BottomSheetModal>
    </div>
  );
}
