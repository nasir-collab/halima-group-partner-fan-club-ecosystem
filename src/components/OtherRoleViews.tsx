import React, { useState } from 'react';
import {
  BarChart3,
  Building2,
  Calendar,
  CheckCircle2,
  Gift,
  Minus,
  MoreHorizontal,
  Package,
  Plus,
  Shield,
  ShoppingCart,
  Store,
  UserCheck,
} from 'lucide-react';
import { useChannel } from '../context/ChannelContext';
import { HALIMA_PRODUCTS, TRADE_SCHEMES } from '../data/halimaData';
import { TRANSLATIONS } from '../data/translations';
import { OrderLineItem } from '../types/ecosystem';
import { ChannelMoreMenu } from './ChannelMoreMenu';
import { ChannelAppBar, ChannelBadge } from './ChannelUI';

function formatBDT(amount: number) {
  return `৳${amount.toLocaleString('en-IN')}`;
}

// ===========================================================================
// ROLE 2: DEALER / RETAILER APP
// ===========================================================================
export function DealerAppView({
  onOpenMenu,
  onOpenNotifications,
}: {
  onOpenMenu: () => void;
  onOpenNotifications: () => void;
}) {
  const {
    language,
    dealers,
    distributors,
    dealerOrders,
    notifications,
    activeDealerCode,
    setActiveDealerCode,
    submitDealerOrder,
  } = useChannel();
  const t = TRANSLATIONS[language];

  const dealer = dealers.find((d) => d.dealerCode === activeDealerCode) || dealers[0];
  const assignedDist = distributors.find((d) => d.distributorId === dealer.distributorId);
  const myOrders = dealerOrders.filter((o) => o.dealerCode === dealer.dealerCode);

  const [cart, setCart] = useState<Record<string, number>>({
    'HL-CHG-30W': 15,
    'HL-MOB-T1': 10,
  });
  const [placedOrderNum, setPlacedOrderNum] = useState<string | null>(null);
  const [tab, setTab] = useState<'order' | 'history' | 'schemes' | 'reports' | 'more'>('order');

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

  const totalSpentBDT = myOrders.reduce((s, o) => s + o.totalValueBDT, 0);

  return (
    <div className="min-h-full flex-1 bg-[#F8F8F9] flex flex-col">
      <ChannelAppBar
        onOpenMenu={onOpenMenu}
        unreadCount={unreadCount}
        onOpenNotifications={onOpenNotifications}
      />

      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3 pb-24">
        {tab !== 'more' && (
          <div className="rounded-xl bg-white border border-[#E5E7EB] p-4 space-y-2.5 shadow-[0px_1px_3px_0px_rgba(0,0,0,0.08)]">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#87102A]">
                  {t.dealerPortal} · {dealer.dealerCode}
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
        )}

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
                  {t.selectHalimaStock}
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
                    {t.sendOrderToDist} (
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
            {myOrders.length === 0 ? (
              <div className="rounded-xl bg-white border border-[#E5E7EB] p-5 text-center text-xs text-[#6B7280]">
                No orders sent yet for {dealer.shopName}.
              </div>
            ) : (
              myOrders.map((o) => (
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
                      label={
                        o.status === 'merged' ? `Merged (${o.mergedPoNumber})` : 'Pending Review'
                      }
                    />
                  </div>
                  <p className="text-xs text-[#6B7280]">
                    {o.orderDate} · {o.totalQty} pcs · {formatBDT(o.totalValueBDT)}
                  </p>
                </div>
              ))
            )}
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

        {tab === 'reports' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3.5 rounded-xl bg-white border border-[#E5E7EB]">
                <p className="text-xs text-[#6B7280]">Total Orders</p>
                <p className="font-display text-xl font-bold text-[#202124] mt-0.5">
                  {myOrders.length}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-white border border-[#E5E7EB]">
                <p className="text-xs text-[#6B7280]">Purchase Value</p>
                <p className="font-display text-xl font-bold text-[#87102A] mt-0.5">
                  {formatBDT(totalSpentBDT)}
                </p>
              </div>
            </div>
            <div className="rounded-2xl bg-white border border-[#E5E7EB] p-4 space-y-2.5">
              <h2 className="font-display text-sm font-semibold text-[#202124]">
                Ordered Halima SKUs
              </h2>
              {HALIMA_PRODUCTS.map((p) => {
                const qty = myOrders.reduce(
                  (sum, ord) =>
                    sum +
                    ord.items.filter((i) => i.sku === p.sku).reduce((x, i) => x + i.qty, 0),
                  0
                );
                return (
                  <div key={p.id} className="flex justify-between text-xs">
                    <span className="text-[#202124] truncate">{p.name}</span>
                    <span className="font-mono text-[#6B7280] shrink-0">{qty} pcs</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'more' && (
          <ChannelMoreMenu
            role="dealer"
            scopeId={dealer.dealerCode}
            subtitle={t.moreShopSub}
            profileTitle={t.shopProfile}
            reportsTitle={t.purchaseReports}
            staffTitle={t.counterStaff}
            profileDetails={{
              heading: dealer.shopName,
              subheading: `${dealer.dealerCode} · ${dealer.city}`,
              rows: [
                { label: 'Proprietor', value: dealer.ownerName },
                { label: 'Masked Contact', value: dealer.maskedContact },
                {
                  label: 'Assigned Distributor',
                  value: assignedDist?.businessName || dealer.distributorId,
                },
                { label: 'Focus Categories', value: dealer.categoryFocus },
              ],
            }}
            onOpenReports={() => setTab('reports')}
            onOpenNotifications={onOpenNotifications}
          />
        )}
      </div>

      {/* 5-Tab Dealer Bottom Navigation */}
      <nav
        aria-label="Dealer navigation"
        className="sticky bottom-0 z-20 h-[72px] bg-white border-t border-[#E5E7EB] shadow-[0px_-3px_6px_0px_rgba(0,0,0,0.08)] grid grid-cols-5 items-center shrink-0"
      >
        {(
          [
            { key: 'order', label: t.navOrder, icon: ShoppingCart },
            { key: 'history', label: t.navHistory, icon: Package },
            { key: 'schemes', label: t.navSchemes, icon: Gift },
            { key: 'reports', label: t.navReports, icon: BarChart3 },
            { key: 'more', label: t.navMore, icon: MoreHorizontal },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-1 ${
                active ? 'text-[#87102A]' : 'text-[#6B7280] hover:text-[#202124]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[12px] font-medium leading-none">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

// ===========================================================================
// ROLE 3: TERRITORY SALES OFFICER APP
// ===========================================================================
export function SalesOfficerAppView({
  onOpenMenu,
  onOpenNotifications,
}: {
  onOpenMenu: () => void;
  onOpenNotifications: () => void;
}) {
  const {
    language,
    salesOfficers,
    activeOfficerId,
    setActiveOfficerId,
    dealers,
    visits,
    logFieldVisit,
    notifications,
  } = useChannel();
  const t = TRANSLATIONS[language];

  const officer = salesOfficers.find((s) => s.id === activeOfficerId) || salesOfficers[0];
  const officerVisits = visits.filter((v) => v.officerId === officer.id);
  const unreadCount = notifications.filter((n) => !n.read).length;

  const [tab, setTab] = useState<'visits' | 'dealers' | 'reports' | 'more'>('visits');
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

      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3 pb-24">
        {tab !== 'more' && (
          <div className="rounded-xl bg-white border border-[#E5E7EB] p-4 space-y-1 shadow-[0px_1px_3px_0px_rgba(0,0,0,0.08)]">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#87102A] flex items-center gap-1">
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>{t.salesOfficer}</span>
                </p>
                <h1 className="font-display text-lg font-semibold text-[#202124] mt-0.5">
                  {officer.name}
                </h1>
                <p className="text-xs text-[#6B7280]">{officer.territory}</p>
              </div>
              <select
                value={officer.id}
                onChange={(e) => setActiveOfficerId(e.target.value)}
                aria-label="Switch sales officer"
                className="min-h-[36px] px-2 rounded-lg bg-[#F7E8ED] text-xs font-medium text-[#87102A]"
              >
                {salesOfficers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.id} · {s.division}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {tab === 'visits' && (
          <>
            <form
              onSubmit={handleSave}
              className="rounded-2xl bg-white border border-[#E5E7EB] p-4 space-y-3"
            >
              <h2 className="font-display font-semibold text-sm text-[#202124] flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#87102A]" />
                <span>{t.logDealerVisit}</span>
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
                {t.saveFieldVisit}
              </button>
            </form>

            <div className="rounded-2xl bg-white border border-[#E5E7EB] overflow-hidden">
              <div className="p-3.5 border-b border-[#E5E7EB]">
                <h2 className="font-display font-semibold text-sm text-[#202124]">
                  {t.recentVisits} ({officerVisits.length})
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
          </>
        )}

        {tab === 'dealers' && (
          <div className="rounded-2xl bg-white border border-[#E5E7EB] divide-y divide-[#F3F4F6] overflow-hidden">
            {dealers.map((dl) => (
              <div key={dl.id} className="p-3.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#202124] truncate">
                    {dl.shopName} · {dl.dealerCode}
                  </p>
                  <p className="text-[11px] font-mono text-[#6B7280]">
                    {dl.maskedContact} · {dl.city}
                  </p>
                </div>
                <ChannelBadge tone="crimson" label={dl.distributorId} />
              </div>
            ))}
          </div>
        )}

        {tab === 'reports' && (
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-4 rounded-xl bg-white border border-[#E5E7EB]">
              <p className="text-xs text-[#6B7280]">Logged Visits</p>
              <p className="font-display text-xl font-bold text-[#202124] mt-0.5">
                {officerVisits.length}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white border border-[#E5E7EB]">
              <p className="text-xs text-[#6B7280]">Territory Dealers</p>
              <p className="font-display text-xl font-bold text-[#87102A] mt-0.5">
                {dealers.length}
              </p>
            </div>
          </div>
        )}

        {tab === 'more' && (
          <ChannelMoreMenu
            role="sales_officer"
            scopeId={officer.id}
            subtitle={t.moreFieldSub}
            profileTitle={t.officerProfile}
            reportsTitle={t.territoryReports}
            staffTitle={t.beatFieldTeam}
            profileDetails={{
              heading: officer.name,
              subheading: `${officer.id} · ${officer.title}`,
              rows: [
                { label: 'Division', value: officer.division },
                { label: 'Assigned Beat', value: officer.territory },
                { label: 'Phone', value: officer.phone },
                { label: 'Logged Visits', value: `${officerVisits.length}` },
              ],
            }}
            onOpenReports={() => setTab('reports')}
            onOpenNotifications={onOpenNotifications}
          />
        )}
      </div>

      {/* Bottom Navigation */}
      <nav
        aria-label="Sales Officer navigation"
        className="sticky bottom-0 z-20 h-[72px] bg-white border-t border-[#E5E7EB] shadow-[0px_-3px_6px_0px_rgba(0,0,0,0.08)] grid grid-cols-4 items-center shrink-0"
      >
        {(
          [
            { key: 'visits', label: t.navVisits, icon: Calendar },
            { key: 'dealers', label: t.navDealers, icon: Store },
            { key: 'reports', label: t.navReports, icon: BarChart3 },
            { key: 'more', label: t.navMore, icon: MoreHorizontal },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-1 ${
                active ? 'text-[#87102A]' : 'text-[#6B7280] hover:text-[#202124]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[12px] font-medium leading-none">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

// ===========================================================================
// ROLE 4: HALIMA BRANDS HQ ADMIN
// ===========================================================================
export function CompanyAdminAppView({
  onOpenMenu,
  onOpenNotifications,
}: {
  onOpenMenu: () => void;
  onOpenNotifications: () => void;
}) {
  const { language, distributors, dealers, companyPOs, updateCompanyPOStatus, notifications } =
    useChannel();
  const t = TRANSLATIONS[language];
  const unreadCount = notifications.filter((n) => !n.read).length;
  const [tab, setTab] = useState<'pos' | 'network' | 'reports' | 'more'>('pos');

  const totalPOValue = companyPOs.reduce((s, p) => s + p.totalValueBDT, 0);

  return (
    <div className="min-h-full flex-1 bg-[#F8F8F9] flex flex-col">
      <ChannelAppBar
        onOpenMenu={onOpenMenu}
        unreadCount={unreadCount}
        onOpenNotifications={onOpenNotifications}
      />

      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3 pb-24">
        {tab !== 'more' && (
          <div className="rounded-xl bg-white border border-[#E5E7EB] p-4 shadow-[0px_1px_3px_0px_rgba(0,0,0,0.08)]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#87102A] flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5" />
              <span>{t.hqAdminTitle}</span>
            </p>
            <h1 className="font-display text-lg font-semibold text-[#202124] mt-0.5">
              {t.hqControlHeading}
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
        )}

        {tab === 'pos' && (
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
        )}

        {tab === 'network' && (
          <div className="space-y-2.5">
            {distributors.map((d) => {
              const cnt = dealers.filter((dl) => dl.distributorId === d.distributorId).length;
              return (
                <div
                  key={d.id}
                  className="rounded-xl bg-white border border-[#E5E7EB] p-3.5 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#202124] truncate">
                      {d.businessName}
                    </p>
                    <p className="text-[11px] text-[#6B7280] truncate">
                      {d.distributorId} · {d.territory}
                    </p>
                  </div>
                  <ChannelBadge tone="crimson" label={`${cnt} Dealers`} />
                </div>
              );
            })}
          </div>
        )}

        {tab === 'reports' && (
          <div className="space-y-3">
            <div className="rounded-xl bg-white border border-[#E5E7EB] p-4">
              <p className="text-xs text-[#6B7280]">Consolidated Channel Volume</p>
              <p className="font-display text-2xl font-bold text-[#87102A] mt-0.5">
                {formatBDT(totalPOValue)}
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#E5E7EB] p-4 space-y-2.5">
              <h2 className="font-display text-sm font-semibold text-[#202124]">
                National SKU Demand
              </h2>
              {HALIMA_PRODUCTS.map((p) => {
                const qty = companyPOs.reduce(
                  (sum, po) =>
                    sum +
                    po.consolidatedItems
                      .filter((i) => i.sku === p.sku)
                      .reduce((x, i) => x + i.qty, 0),
                  0
                );
                const pct = Math.min(100, Math.round((qty / 150) * 100));
                return (
                  <div key={p.id} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-[#202124] truncate">{p.name}</span>
                      <span className="font-mono text-[#6B7280] shrink-0">{qty} pcs</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#F3F4F6] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#87102A]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'more' && (
          <ChannelMoreMenu
            role="company_admin"
            scopeId="HQ"
            subtitle={t.moreHqSub}
            profileTitle={t.companyProfile}
            reportsTitle={t.channelReports}
            staffTitle={t.hqRegionalTeam}
            profileDetails={{
              heading: 'Halima Brands HQ',
              subheading: 'Cumilla Manufacturing Plant & Dhaka Corporate Office',
              rows: [
                {
                  label: 'Business Units',
                  value: 'Telecom · Mobile · Electronics · Gadgets',
                },
                { label: 'Active Distributors', value: `${distributors.length} Regional Hubs` },
                { label: 'Mapped Dealers', value: `${dealers.length} Outlets` },
                { label: 'Privacy Governance', value: 'Dealer Phone Masking Enabled' },
              ],
            }}
            onOpenReports={() => setTab('reports')}
            onOpenNotifications={onOpenNotifications}
          />
        )}
      </div>

      {/* Bottom Navigation */}
      <nav
        aria-label="Halima Brands HQ navigation"
        className="sticky bottom-0 z-20 h-[72px] bg-white border-t border-[#E5E7EB] shadow-[0px_-3px_6px_0px_rgba(0,0,0,0.08)] grid grid-cols-4 items-center shrink-0"
      >
        {(
          [
            { key: 'pos', label: t.navCompanyPOs, icon: Package },
            { key: 'network', label: t.navNetwork, icon: Store },
            { key: 'reports', label: t.navReports, icon: BarChart3 },
            { key: 'more', label: t.navMore, icon: MoreHorizontal },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-1 ${
                active ? 'text-[#87102A]' : 'text-[#6B7280] hover:text-[#202124]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[12px] font-medium leading-none">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
