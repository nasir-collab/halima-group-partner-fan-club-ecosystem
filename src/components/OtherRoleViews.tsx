import React, { useState } from 'react';
import {
  Building2,
  Calendar,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingCart,
  Store,
  UserCheck,
} from 'lucide-react';
import { useChannel } from '../context/ChannelContext';
import { HALIMA_PRODUCTS, TRADE_SCHEMES } from '../data/halimaData';
import { OrderLineItem } from '../types/ecosystem';
import { ChannelAppBar, ChannelBadge } from './ChannelUI';

function formatBDT(amount: number) {
  return `৳${amount.toLocaleString('en-IN')}`;
}

export function DealerAppView({
  onOpenMenu,
  onOpenNotifications,
}: {
  onOpenMenu: () => void;
  onOpenNotifications: () => void;
}) {
  const {
    dealers,
    distributors,
    dealerOrders,
    notifications,
    activeDealerCode,
    setActiveDealerCode,
    submitDealerOrder,
  } = useChannel();

  const dealer = dealers.find((d) => d.dealerCode === activeDealerCode) || dealers[0];
  const assignedDist = distributors.find((d) => d.distributorId === dealer.distributorId);
  const myOrders = dealerOrders.filter((o) => o.dealerCode === dealer.dealerCode);

  const [cart, setCart] = useState<Record<string, number>>({
    'HL-CHG-30W': 15,
    'HL-MOB-T1': 10,
  });
  const [placedOrderNum, setPlacedOrderNum] = useState<string | null>(null);
  const [tab, setTab] = useState<'order' | 'history' | 'schemes'>('order');

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleSubmitOrder = () => {
    const items: OrderLineItem[] = HALIMA_PRODUCTS.filter((p) => (cart[p.sku] || 0) > 0).map(
      (p) => ({
        sku: p.sku,
        name: p.name,
        unitPriceBDT: p.unitPriceBDT,
        qty: cart[p.sku],
      })
    );
    if (items.length === 0) return;
    const created = submitDealerOrder(dealer.dealerCode, items);
    if (created) setPlacedOrderNum(created.orderNumber);
  };

  return (
    <div className="min-h-full flex-1 bg-[#F8F8F9] flex flex-col">
      <ChannelAppBar
        onOpenMenu={onOpenMenu}
        unreadCount={unreadCount}
        onOpenNotifications={onOpenNotifications}
      />

      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3 pb-8">
        <div className="rounded-xl bg-white border border-[#E5E7EB] p-4 space-y-2.5 shadow-[0px_1px_3px_0px_rgba(0,0,0,0.08)]">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#87102A]">
                Dealer Portal · {dealer.dealerCode}
              </p>
              <h1 className="font-display text-lg font-semibold text-[#202124] mt-0.5">
                {dealer.shopName}
              </h1>
              <p className="text-xs text-[#6B7280]">{dealer.city}</p>
            </div>
            <select
              value={dealer.dealerCode}
              onChange={(e) => {
                setActiveDealerCode(e.target.value);
                setPlacedOrderNum(null);
              }}
              aria-label="Switch dealer"
              className="min-h-[36px] px-2 rounded-lg bg-[#F7E8ED] text-xs font-medium text-[#87102A] max-w-[140px]"
            >
              {dealers.map((d) => (
                <option key={d.id} value={d.dealerCode}>
                  {d.dealerCode} · {d.shopName}
                </option>
              ))}
            </select>
          </div>

          <div className="p-2.5 rounded-lg bg-[#F8F8F9] border border-[#E5E7EB] flex items-center gap-2 text-xs">
            <Building2 className="w-4 h-4 text-[#87102A] shrink-0" />
            <span className="text-[#6B7280] truncate">
              Distributor:{' '}
              <strong className="text-[#202124]">
                {assignedDist?.businessName || dealer.distributorId}
              </strong>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-white border border-[#E5E7EB]">
          {(
            [
              { key: 'order', label: 'New Order' },
              { key: 'history', label: `My Orders (${myOrders.length})` },
              { key: 'schemes', label: 'Schemes' },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`min-h-[38px] rounded-lg text-xs font-semibold ${
                tab === item.key ? 'bg-[#87102A] text-white' : 'text-[#6B7280]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === 'order' && (
          <div className="rounded-2xl bg-white border border-[#E5E7EB] p-4 space-y-3">
            {placedOrderNum ? (
              <div className="py-4 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-[#15803D] mx-auto" />
                <p className="text-xs font-semibold text-[#15803D]">
                  Order Sent to {assignedDist?.businessName}
                </p>
                <p className="font-mono text-lg font-bold text-[#202124]">{placedOrderNum}</p>
                <p className="text-xs text-[#6B7280]">
                  Switch to the Distributor role to review and merge this order!
                </p>
                <button
                  type="button"
                  onClick={() => setPlacedOrderNum(null)}
                  className="w-full min-h-[42px] rounded-xl bg-[#87102A] text-white text-xs font-semibold"
                >
                  Place Another Order
                </button>
              </div>
            ) : (
              <>
                <h2 className="font-display font-semibold text-sm text-[#202124]">
                  Select Halima Brands Stock
                </h2>
                <div className="divide-y divide-[#E5E7EB] border border-[#E5E7EB] rounded-xl overflow-hidden">
                  {HALIMA_PRODUCTS.map((p) => {
                    const qty = cart[p.sku] || 0;
                    return (
                      <div key={p.id} className="p-3 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#202124] truncate">{p.name}</p>
                          <p className="text-[11px] font-mono text-[#6B7280]">
                            {p.sku} · {formatBDT(p.unitPriceBDT)}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setCart((prev) => ({
                                ...prev,
                                [p.sku]: Math.max(0, (prev[p.sku] || 0) - 5),
                              }))
                            }
                            aria-label={`Decrease ${p.name}`}
                            className="w-8 h-8 rounded-lg border border-[#E5E7EB] bg-[#F8F8F9] flex items-center justify-center"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-7 text-center font-mono text-xs font-bold">{qty}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setCart((prev) => ({
                                ...prev,
                                [p.sku]: (prev[p.sku] || 0) + 5,
                              }))
                            }
                            aria-label={`Increase ${p.name}`}
                            className="w-8 h-8 rounded-lg border border-[#E5E7EB] bg-[#F8F8F9] flex items-center justify-center"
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
                  disabled={HALIMA_PRODUCTS.every((p) => (cart[p.sku] || 0) === 0)}
                  onClick={handleSubmitOrder}
                  className="w-full min-h-[46px] rounded-xl bg-[#87102A] hover:bg-[#73091F] disabled:bg-[#9CA3AF] text-white text-xs font-semibold inline-flex items-center justify-center gap-2"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>
                    Send Order to Distributor (
                    {formatBDT(
                      HALIMA_PRODUCTS.reduce(
                        (s, p) => s + (cart[p.sku] || 0) * p.unitPriceBDT,
                        0
                      )
                    )}
                    )
                  </span>
                </button>
              </>
            )}
          </div>
        )}

        {tab === 'history' && (
          <div className="space-y-2.5">
            {myOrders.map((o) => (
              <div
                key={o.id}
                className="rounded-xl bg-white border border-[#E5E7EB] p-3.5 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[#202124]">
                    {o.orderNumber}
                  </span>
                  <ChannelBadge
                    tone={o.status === 'merged' ? 'green' : 'amber'}
                    label={o.status === 'merged' ? `Merged (${o.mergedPoNumber})` : 'Pending Review'}
                  />
                </div>
                <p className="text-xs text-[#6B7280]">
                  {o.orderDate} · {o.totalQty} pcs · {formatBDT(o.totalValueBDT)}
                </p>
              </div>
            ))}
          </div>
        )}

        {tab === 'schemes' && (
          <div className="space-y-2.5">
            {TRADE_SCHEMES.map((s) => (
              <div key={s.id} className="rounded-xl bg-white border border-[#E5E7EB] p-3.5 space-y-1">
                <p className="text-xs font-semibold text-[#87102A]">{s.badge}</p>
                <p className="text-sm font-semibold text-[#202124]">{s.title}</p>
                <p className="text-xs font-medium text-[#15803D]">{s.benefit}</p>
                <p className="text-xs text-[#6B7280]">{s.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function SalesOfficerAppView({
  onOpenMenu,
  onOpenNotifications,
}: {
  onOpenMenu: () => void;
  onOpenNotifications: () => void;
}) {
  const { salesOfficers, activeOfficerId, dealers, visits, logFieldVisit, notifications } =
    useChannel();
  const officer = salesOfficers.find((s) => s.id === activeOfficerId) || salesOfficers[0];
  const officerVisits = visits.filter((v) => v.officerId === officer.id);
  const unreadCount = notifications.filter((n) => !n.read).length;

  const [dealerName, setDealerName] = useState(dealers[0]?.shopName || '');
  const [city, setCity] = useState(dealers[0]?.city || 'Dhaka');
  const [note, setNote] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dealerName.trim()) return;
    logFieldVisit({
      officerId: officer.id,
      dealerName: dealerName.trim(),
      city: city.trim() || officer.division,
      outcome: 'Order Assisted',
      note: note.trim() || 'Checked counter display and assisted stock replenishment.',
    });
    setNote('');
    setSavedMsg('Market visit logged!');
    window.setTimeout(() => setSavedMsg(''), 3000);
  };

  return (
    <div className="min-h-full flex-1 bg-[#F8F8F9] flex flex-col">
      <ChannelAppBar
        onOpenMenu={onOpenMenu}
        unreadCount={unreadCount}
        onOpenNotifications={onOpenNotifications}
      />
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3 pb-8">
        <div className="rounded-xl bg-white border border-[#E5E7EB] p-4 space-y-1 shadow-[0px_1px_3px_0px_rgba(0,0,0,0.08)]">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#87102A] flex items-center gap-1">
            <UserCheck className="w-3.5 h-3.5" />
            <span>Sales Officer</span>
          </p>
          <h1 className="font-display text-lg font-semibold text-[#202124]">{officer.name}</h1>
          <p className="text-xs text-[#6B7280]">
            {officer.title} · {officer.territory}
          </p>
        </div>

        <form
          onSubmit={handleSave}
          className="rounded-2xl bg-white border border-[#E5E7EB] p-4 space-y-3"
        >
          <h2 className="font-display font-semibold text-sm text-[#202124] flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-[#87102A]" />
            <span>Log Dealer Visit</span>
          </h2>
          <input
            type="text"
            value={dealerName}
            onChange={(e) => setDealerName(e.target.value)}
            placeholder="Dealer / Shop Name"
            className="w-full min-h-[42px] px-3 rounded-xl border border-[#E5E7EB] text-xs"
          />
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Market / City"
            className="w-full min-h-[42px] px-3 rounded-xl border border-[#E5E7EB] text-xs"
          />
          <textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Visit note..."
            className="w-full p-3 rounded-xl border border-[#E5E7EB] text-xs"
          />
          {savedMsg && <p className="text-xs font-semibold text-[#15803D]">{savedMsg}</p>}
          <button
            type="submit"
            className="w-full min-h-[44px] rounded-xl bg-[#87102A] text-white text-xs font-semibold"
          >
            Save Field Visit
          </button>
        </form>

        <div className="rounded-2xl bg-white border border-[#E5E7EB] overflow-hidden">
          <div className="p-3.5 border-b border-[#E5E7EB]">
            <h2 className="font-display font-semibold text-sm text-[#202124]">
              Recent Visits ({officerVisits.length})
            </h2>
          </div>
          <div className="divide-y divide-[#F3F4F6]">
            {officerVisits.map((v) => (
              <div key={v.id} className="p-3.5 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#202124]">{v.dealerName}</p>
                  <ChannelBadge tone="green" label={v.outcome} />
                </div>
                <p className="text-xs text-[#6B7280]">{v.note}</p>
                <p className="text-[11px] font-mono text-[#6B7280]">
                  {v.city} · {v.visitDate}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function CompanyAdminAppView({
  onOpenMenu,
  onOpenNotifications,
}: {
  onOpenMenu: () => void;
  onOpenNotifications: () => void;
}) {
  const { distributors, dealers, companyPOs, updateCompanyPOStatus, notifications } = useChannel();
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-full flex-1 bg-[#F8F8F9] flex flex-col">
      <ChannelAppBar
        onOpenMenu={onOpenMenu}
        unreadCount={unreadCount}
        onOpenNotifications={onOpenNotifications}
      />
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3 pb-8">
        <div className="rounded-xl bg-white border border-[#E5E7EB] p-4 shadow-[0px_1px_3px_0px_rgba(0,0,0,0.08)]">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#87102A]">
            Halima Brands HQ · Admin
          </p>
          <h1 className="font-display text-lg font-semibold text-[#202124] mt-0.5">
            Company POs &amp; Channel Control
          </h1>
          <div className="grid grid-cols-3 gap-2 pt-3">
            <div className="p-2.5 rounded-lg bg-[#F8F8F9]">
              <p className="text-[11px] text-[#6B7280]">Distributors</p>
              <p className="font-display text-base font-bold text-[#202124]">
                {distributors.length}
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-[#F8F8F9]">
              <p className="text-[11px] text-[#6B7280]">Dealers</p>
              <p className="font-display text-base font-bold text-[#202124]">{dealers.length}</p>
            </div>
            <div className="p-2.5 rounded-lg bg-[#F8F8F9]">
              <p className="text-[11px] text-[#6B7280]">Total POs</p>
              <p className="font-display text-base font-bold text-[#87102A]">
                {companyPOs.length}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-2.5">
          {companyPOs.map((po) => {
            const dist = distributors.find((d) => d.distributorId === po.distributorId);
            return (
              <div
                key={po.id}
                className="rounded-2xl bg-white border border-[#E5E7EB] p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs font-bold text-[#202124]">{po.poNumber}</p>
                    <p className="text-xs font-semibold text-[#202124] mt-0.5">
                      {dist?.businessName || po.distributorId}
                    </p>
                    <p className="text-[11px] text-[#6B7280]">
                      {po.source} · {po.totalQty} pcs · {formatBDT(po.totalValueBDT)}
                    </p>
                  </div>
                  <ChannelBadge
                    tone={
                      po.status === 'Delivered' || po.status === 'Confirmed by Plant'
                        ? 'green'
                        : po.status === 'Dispatched'
                        ? 'neutral'
                        : 'amber'
                    }
                    label={po.status}
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  {po.status === 'Submitted to Halima' && (
                    <button
                      type="button"
                      onClick={() => updateCompanyPOStatus(po.id, 'Confirmed by Plant')}
                      className="min-h-[38px] px-3.5 rounded-xl bg-[#87102A] text-white text-xs font-semibold"
                    >
                      Confirm by Cumilla Plant
                    </button>
                  )}
                  {po.status === 'Confirmed by Plant' && (
                    <button
                      type="button"
                      onClick={() => updateCompanyPOStatus(po.id, 'Dispatched')}
                      className="min-h-[38px] px-3.5 rounded-xl bg-[#202124] text-white text-xs font-semibold"
                    >
                      Mark Dispatched
                    </button>
                  )}
                  {po.status === 'Dispatched' && (
                    <button
                      type="button"
                      onClick={() => updateCompanyPOStatus(po.id, 'Delivered')}
                      className="min-h-[38px] px-3.5 rounded-xl bg-[#15803D] text-white text-xs font-semibold"
                    >
                      Mark Delivered
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl bg-white border border-[#E5E7EB] p-4 space-y-2">
          <p className="text-xs font-semibold text-[#202124] flex items-center gap-1.5">
            <Store className="w-4 h-4 text-[#87102A]" />
            <span>Mapped Dealer Privacy Governance</span>
          </p>
          <p className="text-xs text-[#6B7280]">
            All dealer contact numbers remain masked across distributor order merges and admin previews.
          </p>
        </div>
      </div>
    </div>
  );
}
