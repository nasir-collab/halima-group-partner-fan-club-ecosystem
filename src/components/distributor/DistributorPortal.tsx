import { Store } from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import { HALIMA_PRODUCTS } from '../../data/seedData';
import { StatusBadge } from '../ui/SharedUI';

export function DistributorPortal() {
  const { distributors, retailers, activeDistributorId, setActiveDistributorId, navigate } =
    useEcosystem();

  const approvedList = distributors.filter((d) => d.stage === 'approved');
  const current =
    approvedList.find((d) => d.distributorId === activeDistributorId) || approvedList[0];

  if (!current) {
    return (
      <div className="p-8 rounded-2xl bg-white border border-[#E4E7EC] text-center space-y-3">
        <p className="text-sm font-semibold text-[#111315]">No Approved Distributor Active</p>
        <button
          type="button"
          onClick={() => navigate('distributor_apply')}
          className="min-h-[44px] px-5 rounded-xl bg-[#D71920] text-white text-xs font-semibold"
        >
          Apply as Distributor
        </button>
      </div>
    );
  }

  const mappedRetailers = retailers.filter(
    (r) => r.assignedDistributorId === current.distributorId
  );

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-[#111315] text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#D1D5DB]">
            <span className="font-mono font-semibold text-white">{current.distributorId}</span>
            <span aria-hidden="true">·</span>
            <span>Authorised Halima Distributor</span>
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-bold">{current.businessName}</h1>
          <p className="text-xs text-[#D1D5DB]">
            {current.preferredTerritory} · {current.division} Division
          </p>
        </div>

        <div className="flex flex-col sm:items-end gap-2">
          <select
            value={current.distributorId}
            onChange={(e) => setActiveDistributorId(e.target.value)}
            aria-label="Switch demo distributor account"
            className="min-h-[40px] px-3 rounded-xl bg-white/10 border border-white/20 text-xs text-white"
          >
            {approvedList.map((d) => (
              <option key={d.id} value={d.distributorId} className="text-[#111315]">
                {d.distributorId} · {d.businessName}
              </option>
            ))}
          </select>
          <span className="text-[11px] text-[#9CA3AF]">
            ERP / DMS Sync: Ready for API Integration
          </span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-white border border-[#E4E7EC]">
          <p className="text-xs text-[#667085]">Mapped Retailers</p>
          <p className="font-display text-2xl font-bold text-[#111315] tabular-nums mt-1">
            {mappedRetailers.length}
          </p>
        </div>
        <div className="p-4 rounded-xl bg-white border border-[#E4E7EC]">
          <p className="text-xs text-[#667085]">Sales Team</p>
          <p className="font-display text-2xl font-bold text-[#111315] tabular-nums mt-1">
            {current.salesTeamStrength}
          </p>
        </div>
        <div className="p-4 rounded-xl bg-white border border-[#E4E7EC]">
          <p className="text-xs text-[#667085]">Warehouse</p>
          <p className="font-display text-lg font-bold text-[#111315] mt-1">
            {current.storageCapacitySqFt}
          </p>
        </div>
        <div className="p-4 rounded-xl bg-white border border-[#E4E7EC]">
          <p className="text-xs text-[#667085]">Fleet</p>
          <p className="text-xs font-semibold text-[#111315] mt-2">{current.deliveryVehicles}</p>
        </div>
      </div>

      {/* Mapped Retailers Table / List */}
      <div className="rounded-2xl bg-white border border-[#E4E7EC] overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#E4E7EC] flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-base text-[#111315]">
              Assigned Retailer Network ({mappedRetailers.length})
            </h2>
            <p className="text-xs text-[#475467]">
              Retail outlets automatically routed to your territory
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('retailer_apply')}
            className="min-h-[40px] px-3.5 rounded-lg bg-[#D71920] text-white text-xs font-semibold whitespace-nowrap"
          >
            + Onboard Retailer
          </button>
        </div>

        {mappedRetailers.length === 0 ? (
          <div className="p-6 text-center text-xs text-[#667085]">
            No retailers mapped yet to this distributor ID. Register a retailer and map them to {current.distributorId}.
          </div>
        ) : (
          <div className="divide-y divide-[#F2F4F7]">
            {mappedRetailers.map((ret) => (
              <div
                key={ret.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#F7F8FA] border border-[#E4E7EC] flex items-center justify-center shrink-0">
                    <Store className="w-4 h-4 text-[#D71920]" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#111315]">{ret.shopName}</p>
                    <p className="text-xs text-[#475467]">
                      {ret.ownerName} · {ret.mobile} · {ret.territoryLabel}
                    </p>
                    <p className="text-[11px] text-[#667085] mt-0.5">
                      {ret.interestedCategories.join(' · ')}
                    </p>
                  </div>
                </div>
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
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Authorised Product Portfolio */}
      <div className="rounded-2xl bg-white border border-[#E4E7EC] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-base text-[#111315]">
            Authorised Product Lineup
          </h2>
          <span className="text-xs text-[#667085]">Trade terms configurable in ERP</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {HALIMA_PRODUCTS.slice(0, 3).map((p) => (
            <div key={p.id} className="p-3 rounded-xl bg-[#F7F8FA] border border-[#E4E7EC] flex items-center gap-3">
              <img
                src={p.image}
                alt={p.name}
                referrerPolicy="no-referrer"
                className="w-14 h-14 rounded-lg object-cover shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#111315] truncate">{p.name}</p>
                <p className="text-[11px] text-[#667085] font-mono">{p.sku}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
