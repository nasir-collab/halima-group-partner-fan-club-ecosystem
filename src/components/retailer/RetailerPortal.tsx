import { useState } from 'react';
import {
  Building2,
  HeadphonesIcon,
  Megaphone,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  Send,
  ShoppingCart,
  UserCheck,
} from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import { COPY } from '../../data/i18n';
import { HALIMA_PRODUCTS, INITIAL_CAMPAIGNS } from '../../data/seedData';
import { OrderLineItem } from '../../types/ecosystem';
import { BottomSheetModal, StatusBadge } from '../ui/SharedUI';

export function RetailerPortal() {
  const {
    language,
    retailers,
    distributors,
    salesReps,
    activeRetailerId,
    setActiveRetailerId,
    sendSimulatedWhatsApp,
    submitRetailerOrderToDistributor,
    navigate,
  } = useEcosystem();

  const t = COPY[language];
  const [catFilter, setCatFilter] = useState<string>('All');
  const [connectModalOpen, setConnectModalOpen] = useState(false);
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [orderCart, setOrderCart] = useState<Record<string, number>>({
    'HL-CHG-30W': 15,
    'HL-MOB-T1': 10,
  });
  const [placedOrderNum, setPlacedOrderNum] = useState<string | null>(null);
  const [inquiryNote, setInquiryNote] = useState(
    'Assalamu Alaikum, we need restock information for Halima 30W Chargers and T-1 Pro handsets.'
  );
  const [inquirySent, setInquirySent] = useState(false);

  const approvedRetailers = retailers.filter((r) => r.status === 'approved');
  const current =
    retailers.find((r) => r.retailerId === activeRetailerId || r.referenceNumber === activeRetailerId) ||
    approvedRetailers[0] ||
    retailers[0];

  if (!current) return null;

  const assignedDist = distributors.find(
    (d) => d.distributorId === current.assignedDistributorId
  );
  const assignedRep =
    salesReps.find((s) => s.id === current.assignedRepId) || salesReps[0];

  const categories = ['All', ...Array.from(new Set(HALIMA_PRODUCTS.map((p) => p.category)))];
  const filteredProducts =
    catFilter === 'All'
      ? HALIMA_PRODUCTS
      : HALIMA_PRODUCTS.filter((p) => p.category === catFilter);

  const handleSendDistributorInquiry = () => {
    if (!inquiryNote.trim()) return;
    sendSimulatedWhatsApp({
      direction: 'inbound',
      category: 'Support',
      text: `Retailer Inquiry (${current.shopName} · ${current.retailerId || current.referenceNumber}) to ${
        assignedDist?.businessName || 'Territory Hub'
      }: ${inquiryNote.trim()}`,
    });
    setInquirySent(true);
  };

  const handleSubmitRetailerOrder = () => {
    const items: OrderLineItem[] = HALIMA_PRODUCTS.filter((p) => (orderCart[p.sku] || 0) > 0).map(
      (p) => ({
        sku: p.sku,
        name: p.name,
        unitPriceBDT: p.unitPriceBDT,
        qty: orderCart[p.sku],
      })
    );
    if (items.length === 0) return;
    const created = submitRetailerOrderToDistributor(
      current.retailerId || current.referenceNumber,
      items
    );
    if (created) {
      setPlacedOrderNum(created.orderNumber);
    }
  };

  return (
    <div className="space-y-5">
      {/* Retailer Profile Header */}
      <div className="rounded-2xl bg-[#111315] text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#D1D5DB]">
            <span className="font-mono font-semibold text-white">
              {current.retailerId || current.referenceNumber}
            </span>
            <span aria-hidden="true">·</span>
            <span>{current.shopType}</span>
            <span aria-hidden="true">·</span>
            <span>{current.territoryLabel}</span>
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-bold">{current.shopName}</h1>
          <p className="text-xs text-[#D1D5DB]">
            Proprietor: {current.ownerName} · {current.mobile}
          </p>
        </div>

        <div className="flex flex-col sm:items-end gap-2">
          <select
            value={current.retailerId || current.referenceNumber}
            onChange={(e) => setActiveRetailerId(e.target.value)}
            aria-label="Switch demo retailer"
            className="min-h-[40px] px-3 rounded-xl bg-white/10 border border-white/20 text-xs text-white"
          >
            {retailers.map((r) => (
              <option key={r.id} value={r.retailerId || r.referenceNumber} className="text-[#111315]">
                {r.retailerId || r.referenceNumber} · {r.shopName}
              </option>
            ))}
          </select>
          <StatusBadge
            status={
              current.status === 'approved'
                ? 'approved'
                : current.status === 'rejected'
                ? 'rejected'
                : 'pending'
            }
            label={
              current.status === 'approved'
                ? 'Verified Partner'
                : current.status === 'rejected'
                ? 'Declined'
                : 'Pending Verification'
            }
          />
        </div>
      </div>

      {/* Prominent Assigned Distributor Card + CTA */}
      <div className="rounded-2xl bg-white border border-[#E4E7EC] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#D71920]/10 text-[#D71920] flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#667085]">Your Assigned Authorised Distributor</p>
            <h2 className="font-display font-bold text-base text-[#111315] mt-0.5">
              {assignedDist ? assignedDist.businessName : 'Distributor Assignment Pending'}
            </h2>
            {assignedDist ? (
              <p className="text-xs text-[#475467] mt-0.5">
                {assignedDist.distributorId} · {assignedDist.ownerName} · {assignedDist.mobile}
              </p>
            ) : (
              <p className="text-xs text-[#475467] mt-0.5">
                Territory Rep {assignedRep.name} is assigning your nearest hub.
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {assignedDist && (
            <button
              type="button"
              onClick={() => {
                setPlacedOrderNum(null);
                setOrderModalOpen(true);
              }}
              className="min-h-[48px] px-4 rounded-xl bg-[#111315] hover:bg-[#272A2E] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Place Stock Order</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setInquirySent(false);
              setConnectModalOpen(true);
            }}
            className="min-h-[48px] px-5 rounded-xl bg-[#D71920] hover:bg-[#B01117] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
          >
            <Phone className="w-4 h-4" />
            <span>{t.connectDistributor}</span>
          </button>
        </div>
      </div>

      {/* Promotions & New Launches */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {INITIAL_CAMPAIGNS.map((camp) => (
          <div key={camp.id} className="p-4 rounded-2xl bg-white border border-[#E4E7EC] space-y-2">
            <div className="flex items-center justify-between text-xs text-[#667085]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#D71920]">
                <Megaphone className="w-3.5 h-3.5" />
                <span>{camp.category}</span>
              </span>
              <span>Valid until {camp.validUntil}</span>
            </div>
            <h3 className="font-display font-bold text-base text-[#111315]">{camp.title}</h3>
            <p className="text-xs text-[#475467] leading-relaxed">{camp.description}</p>
          </div>
        ))}
      </div>

      {/* Product Catalogue */}
      <div className="rounded-2xl bg-white border border-[#E4E7EC] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-base text-[#111315]">
              Halima Product Catalogue
            </h2>
            <p className="text-xs text-[#475467]">
              Official portfolio · Trade terms &amp; wholesale pricing shared by your distributor
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCatFilter(cat)}
              className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                catFilter === cat
                  ? 'bg-[#111315] text-white'
                  : 'bg-[#F2F4F7] text-[#475467] hover:text-[#111315]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="rounded-xl border border-[#E4E7EC] overflow-hidden flex flex-col bg-[#F9FAFB]"
            >
              <div className="aspect-[4/3] bg-white overflow-hidden">
                <img
                  src={product.image}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3.5 space-y-1.5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#667085]">
                    <span>{product.category}</span>
                    {product.isNewLaunch && (
                      <span className="font-semibold text-[#D71920]">New Launch</span>
                    )}
                  </div>
                  <h3 className="font-display font-bold text-sm text-[#111315] mt-1">
                    {product.name}
                  </h3>
                  <p className="text-xs text-[#475467] mt-1">{product.highlights[0]}</p>
                </div>
                <p className="text-[11px] text-[#667085] pt-2 border-t border-[#E4E7EC]">
                  SKU: <span className="font-mono">{product.sku}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Support, Field Rep & Fan Club */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <div className="p-4 rounded-2xl bg-white border border-[#E4E7EC] space-y-1.5">
          <p className="text-xs font-semibold text-[#667085] flex items-center gap-1.5">
            <UserCheck className="w-4 h-4 text-[#D71920]" />
            <span>Territory Sales Rep</span>
          </p>
          <p className="text-sm font-bold text-[#111315]">{assignedRep.name}</p>
          <p className="text-xs text-[#475467] font-mono">{assignedRep.phone}</p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#E4E7EC] space-y-1.5">
          <p className="text-xs font-semibold text-[#667085] flex items-center gap-1.5">
            <HeadphonesIcon className="w-4 h-4 text-[#D71920]" />
            <span>Retailer Support Desk</span>
          </p>
          <p className="text-sm font-bold text-[#111315]">Halima Partner Care</p>
          <p className="text-xs text-[#475467]">Sun–Thu · 9:00 AM – 6:00 PM BST</p>
        </div>

        <button
          type="button"
          onClick={() => navigate('fanclub_portal')}
          className="text-left p-4 rounded-2xl bg-[#F0FDF4] border border-[#BBF7D0] space-y-1.5 hover:border-[#16A34A] transition-colors"
        >
          <p className="text-xs font-semibold text-[#15803D] flex items-center gap-1.5">
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp Fan Club</span>
          </p>
          <p className="text-sm font-bold text-[#111315]">Join Retailer Loyalty &amp; Updates</p>
          <p className="text-xs text-[#475467]">Open Fan Club Dashboard →</p>
        </button>
      </div>

      {/* Connect with Distributor Modal */}
      <BottomSheetModal
        open={connectModalOpen}
        title="Connect with Your Distributor"
        onClose={() => setConnectModalOpen(false)}
      >
        <div className="space-y-4">
          <div className="p-3.5 rounded-xl bg-[#F7F8FA] border border-[#E4E7EC] space-y-1">
            <p className="text-sm font-bold text-[#111315]">
              {assignedDist?.businessName || 'Halima Regional Distribution Desk'}
            </p>
            <p className="text-xs text-[#475467]">
              Contact: {assignedDist?.ownerName || assignedRep.name} ·{' '}
              <span className="font-mono">{assignedDist?.mobile || assignedRep.phone}</span>
            </p>
          </div>

          {inquirySent ? (
            <div className="p-4 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] text-xs text-[#15803D] font-medium">
              Simulated WhatsApp stock inquiry logged! Your distributor will respond directly on WhatsApp ({current.whatsapp}).
            </div>
          ) : (
            <div className="space-y-3">
              <label className="block text-xs font-medium text-[#344054]">
                Send Quick Stock / Visit Request via WhatsApp Simulation
              </label>
              <textarea
                rows={3}
                value={inquiryNote}
                onChange={(e) => setInquiryNote(e.target.value)}
                className="w-full p-3 rounded-xl border border-[#D0D5DD] text-sm focus:outline-none focus:border-[#D71920]"
              />
              <button
                type="button"
                disabled={!inquiryNote.trim()}
                onClick={handleSendDistributorInquiry}
                className="w-full min-h-[48px] rounded-xl bg-[#16A34A] hover:bg-[#15803D] disabled:bg-[#9CA3AF] text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>Send WhatsApp Message to Distributor</span>
              </button>
            </div>
          )}
        </div>
      </BottomSheetModal>

      {/* Place Stock Order to Distributor Modal */}
      <BottomSheetModal
        open={orderModalOpen}
        title="Send Stock Order to Distributor"
        onClose={() => setOrderModalOpen(false)}
      >
        {placedOrderNum ? (
          <div className="py-3 text-center space-y-3">
            <p className="text-xs font-semibold text-[#15803D]">
              Order Queued for Distributor Review
            </p>
            <p className="font-mono text-lg font-bold text-[#111315]">{placedOrderNum}</p>
            <p className="text-xs text-[#475467]">
              Submitted to {assignedDist?.businessName}. It is now visible in the Distributor&apos;s Incoming Dealer Orders Selection queue.
            </p>
            <button
              type="button"
              onClick={() => setOrderModalOpen(false)}
              className="w-full min-h-[44px] rounded-xl bg-[#111315] text-white text-xs font-semibold"
            >
              Done
            </button>
          </div>
        ) : (
          <div className="space-y-3.5">
            <p className="text-xs text-[#475467]">
              Routing to: <strong>{assignedDist?.businessName}</strong> ({assignedDist?.distributorId})
            </p>
            <div className="divide-y divide-[#E4E7EC] border border-[#E4E7EC] rounded-xl overflow-hidden">
              {HALIMA_PRODUCTS.slice(0, 4).map((p) => {
                const qty = orderCart[p.sku] || 0;
                return (
                  <div key={p.id} className="p-3 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold text-[#111315] truncate">{p.name}</p>
                      <p className="font-mono text-[11px] text-[#667085]">
                        ৳{p.unitPriceBDT.toLocaleString('en-IN')} / pc
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setOrderCart((prev) => ({
                            ...prev,
                            [p.sku]: Math.max(0, (prev[p.sku] || 0) - 5),
                          }))
                        }
                        aria-label={`Decrease ${p.name}`}
                        className="w-8 h-8 rounded-lg border border-[#D0D5DD] flex items-center justify-center"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center font-mono font-bold tabular-nums">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setOrderCart((prev) => ({
                            ...prev,
                            [p.sku]: (prev[p.sku] || 0) + 5,
                          }))
                        }
                        aria-label={`Increase ${p.name}`}
                        className="w-8 h-8 rounded-lg border border-[#D0D5DD] flex items-center justify-center"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              disabled={HALIMA_PRODUCTS.slice(0, 4).every((p) => (orderCart[p.sku] || 0) === 0)}
              onClick={handleSubmitRetailerOrder}
              className="w-full min-h-[46px] rounded-xl bg-[#D71920] hover:bg-[#B01117] disabled:bg-[#9CA3AF] text-white text-xs sm:text-sm font-semibold"
            >
              Submit Order (৳
              {HALIMA_PRODUCTS.slice(0, 4)
                .reduce((s, p) => s + (orderCart[p.sku] || 0) * p.unitPriceBDT, 0)
                .toLocaleString('en-IN')}
              )
            </button>
          </div>
        )}
      </BottomSheetModal>
    </div>
  );
}
