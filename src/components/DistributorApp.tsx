import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Copy,
  Gift,
  Home,
  Layers,
  Lock,
  Minus,
  MoreHorizontal,
  Package,
  Plus,
  RotateCcw,
  ShoppingCart,
  Store,
  Tag,
  UserPlus,
} from 'lucide-react';
import { useChannel } from '../context/ChannelContext';
import { HALIMA_IMAGES, HALIMA_PRODUCTS, TRADE_SCHEMES } from '../data/halimaData';
import {
  CompanyPurchaseOrder,
  DealerOrder,
  OrderLineItem,
  ReportingPeriod,
} from '../types/ecosystem';
import { ChannelAppBar, ChannelBadge, ChannelSheetModal } from './ChannelUI';
import { ChannelMoreMenu } from './ChannelMoreMenu';

type DistView =
  | 'home'
  | 'orders'
  | 'dealer_orders'
  | 'order_merge'
  | 'quick_order'
  | 'quick_reorder'
  | 'schemes'
  | 'dealers'
  | 'reports'
  | 'more';

function formatBDT(amount: number) {
  return `৳${amount.toLocaleString('en-IN')}`;
}

export function DistributorApp({
  onOpenMenu,
  onOpenNotifications,
}: {
  onOpenMenu: () => void;
  onOpenNotifications: () => void;
}) {
  const {
    distributors,
    dealers,
    dealerOrders,
    companyPOs,
    notifications,
    activeDistributorId,
    setActiveDistributorId,
    mergeAndSendDealerOrders,
    placeDirectCompanyOrder,
    inviteDealer,
  } = useChannel();

  const current =
    distributors.find((d) => d.distributorId === activeDistributorId) || distributors[0];

  const [view, setView] = useState<DistView>('home');
  const [reportingPeriod, setReportingPeriod] = useState<ReportingPeriod>('This month');

  // Incoming Dealer Orders Selection (Figma 17:3)
  const [frequencyFilter, setFrequencyFilter] = useState<'All' | 'Daily' | 'Weekly'>('All');
  const [draftStartDate, setDraftStartDate] = useState('');
  const [draftEndDate, setDraftEndDate] = useState('');
  const [appliedStartDate, setAppliedStartDate] = useState('');
  const [appliedEndDate, setAppliedEndDate] = useState('');
  const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);
  const [expandedDealerIds, setExpandedDealerIds] = useState<string[]>([]);
  const [confirmedPO, setConfirmedPO] = useState<CompanyPurchaseOrder | null>(null);

  // Quick Order state
  const [quickCart, setQuickCart] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    HALIMA_PRODUCTS.forEach((p, idx) => {
      init[p.sku] = idx === 0 ? 20 : idx === 2 ? 10 : 0;
    });
    return init;
  });
  const [quickCatFilter, setQuickCatFilter] = useState('All');

  // Invite Dealer Modal state
  const [inviteOpen, setInviteOpen] = useState(false);
  const [invShopName, setInvShopName] = useState('');
  const [invOwner, setInvOwner] = useState('');
  const [invMobile, setInvMobile] = useState('+880 17');
  const [invCity, setInvCity] = useState('');
  const [inviteCopied, setInviteCopied] = useState(false);

  const [toast, setToast] = useState('');

  const unreadCount = notifications.filter((n) => !n.read).length;

  const pendingDealerOrders = useMemo(
    () =>
      dealerOrders.filter(
        (o) => o.distributorId === current.distributorId && o.status === 'pending_review'
      ),
    [dealerOrders, current.distributorId]
  );

  useEffect(() => {
    setSelectedOrderIds(pendingDealerOrders.map((o) => o.id));
    setExpandedDealerIds([]);
    setConfirmedPO(null);
  }, [current.distributorId]);

  useEffect(() => {
    const scroller = document.querySelector('[data-channel-scroll]');
    if (scroller) scroller.scrollTo({ top: 0, behavior: 'smooth' });
  }, [view]);

  const mappedDealers = dealers.filter((d) => d.distributorId === current.distributorId);
  const distPOs = companyPOs.filter((p) => p.distributorId === current.distributorId);

  const filteredDealerOrders = pendingDealerOrders.filter((o) => {
    if (frequencyFilter !== 'All' && o.frequencyBucket !== frequencyFilter) return false;
    if (appliedStartDate && o.orderDate < appliedStartDate) return false;
    if (appliedEndDate && o.orderDate > appliedEndDate) return false;
    return true;
  });

  const sampleDates = pendingDealerOrders.map((o) => o.orderDate).sort();
  const sampleRangeText =
    sampleDates.length > 0
      ? `${sampleDates[0]} – ${sampleDates[sampleDates.length - 1]}`
      : 'No pending orders';

  const selectedOrdersForMerge: DealerOrder[] = filteredDealerOrders.filter((o) =>
    selectedOrderIds.includes(o.id)
  );

  const mergeSummary = useMemo(() => {
    const skuMap = new Map<string, OrderLineItem>();
    for (const ord of selectedOrdersForMerge) {
      for (const item of ord.items) {
        const existing = skuMap.get(item.sku);
        if (existing) {
          skuMap.set(item.sku, { ...existing, qty: existing.qty + item.qty });
        } else {
          skuMap.set(item.sku, { ...item });
        }
      }
    }
    const consolidatedItems = Array.from(skuMap.values());
    const totalQty = consolidatedItems.reduce((sum, i) => sum + i.qty, 0);
    const totalValueBDT = consolidatedItems.reduce(
      (sum, i) => sum + i.qty * i.unitPriceBDT,
      0
    );
    return { consolidatedItems, totalQty, totalValueBDT };
  }, [selectedOrdersForMerge]);

  const appliedRangeLabel =
    appliedStartDate || appliedEndDate
      ? `${appliedStartDate || 'Start'} – ${appliedEndDate || 'Latest'}`
      : sampleDates.length > 0
      ? `${sampleDates[0]} – ${sampleDates[sampleDates.length - 1]}`
      : 'All eligible dates';

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 3500);
  };

  const toggleOrderSelected = (id: string) => {
    setSelectedOrderIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    const ids = filteredDealerOrders.map((o) => o.id);
    const allSelected = ids.length > 0 && ids.every((id) => selectedOrderIds.includes(id));
    if (allSelected) {
      setSelectedOrderIds((prev) => prev.filter((id) => !ids.includes(id)));
    } else {
      setSelectedOrderIds((prev) => Array.from(new Set([...prev, ...ids])));
    }
  };

  const toggleDealerExpand = (id: string) => {
    setExpandedDealerIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleConfirmAndSend = () => {
    if (selectedOrdersForMerge.length === 0) return;
    const po = mergeAndSendDealerOrders(
      current.distributorId,
      selectedOrdersForMerge.map((o) => o.id),
      appliedRangeLabel
    );
    if (po) {
      setConfirmedPO(po);
      setSelectedOrderIds([]);
      showToast(`Merged order ${po.poNumber} sent to Halima Brands!`);
    }
  };

  const handlePlaceQuickOrder = () => {
    const items: OrderLineItem[] = HALIMA_PRODUCTS.filter((p) => (quickCart[p.sku] || 0) > 0).map(
      (p) => ({
        sku: p.sku,
        name: p.name,
        unitPriceBDT: p.unitPriceBDT,
        qty: quickCart[p.sku],
      })
    );
    if (items.length === 0) {
      showToast('Select quantity for at least one Halima SKU.');
      return;
    }
    const po = placeDirectCompanyOrder(current.distributorId, items, 'Quick Order');
    if (po) {
      showToast(`Quick Order ${po.poNumber} placed!`);
      setView('orders');
    }
  };

  const handleReorder = (po: CompanyPurchaseOrder) => {
    const created = placeDirectCompanyOrder(
      current.distributorId,
      po.consolidatedItems,
      'Quick Reorder'
    );
    if (created) {
      showToast(`Reordered as ${created.poNumber} (${created.totalQty} pcs)!`);
      setView('orders');
    }
  };

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invShopName.trim() || !invOwner.trim()) {
      showToast('Enter shop name and owner name to invite a dealer.');
      return;
    }
    const created = inviteDealer(current.distributorId, {
      shopName: invShopName.trim(),
      ownerName: invOwner.trim(),
      mobile: invMobile.trim(),
      city: invCity.trim() || current.city,
    });
    setInvShopName('');
    setInvOwner('');
    setInvCity('');
    setInviteOpen(false);
    showToast(`Dealer ${created.shopName} (${created.dealerCode}) invited!`);
  };

  const isSubFlow =
    view === 'dealer_orders' ||
    view === 'order_merge' ||
    view === 'quick_order' ||
    view === 'quick_reorder' ||
    view === 'schemes';

  const subFlowTitle =
    view === 'dealer_orders'
      ? 'Incoming Dealer Orders Selection'
      : view === 'order_merge'
      ? 'Final Merged Order Review'
      : view === 'quick_order'
      ? 'Quick Order'
      : view === 'quick_reorder'
      ? 'Quick Reorder'
      : 'Offers & Schemes';

  const activeBottomTab: 'home' | 'orders' | 'dealers' | 'reports' | 'more' =
    view === 'home'
      ? 'home'
      : view === 'dealers'
      ? 'dealers'
      : view === 'reports'
      ? 'reports'
      : view === 'more' || view === 'schemes'
      ? 'more'
      : 'orders';

  const dailyCount = pendingDealerOrders.filter((o) => o.frequencyBucket === 'Daily').length;
  const weeklyCount = pendingDealerOrders.filter((o) => o.frequencyBucket === 'Weekly').length;

  const inviteText = `Join Halima Brands Channel OS under ${current.businessName} (${current.distributorId}). Territory: ${current.territory}.`;

  return (
    <div className="min-h-full flex-1 bg-[#F8F8F9] flex flex-col">
      <ChannelAppBar
        title={isSubFlow ? subFlowTitle : undefined}
        showBack={isSubFlow}
        onBack={() => setView(view === 'order_merge' ? 'dealer_orders' : 'home')}
        onOpenMenu={onOpenMenu}
        unreadCount={unreadCount}
        onOpenNotifications={onOpenNotifications}
      />

      <div
        data-channel-scroll
        className="flex-1 overflow-y-auto px-3 py-3 space-y-3 pb-24"
      >
        {toast && (
          <div className="p-3 rounded-xl bg-[#202124] text-white text-xs font-medium flex items-center justify-between gap-2 shadow-sm">
            <span>{toast}</span>
            <button type="button" onClick={() => setToast('')} className="text-[#9CA3AF] shrink-0">
              Dismiss
            </button>
          </div>
        )}

        {/* ================================================================= */}
        {/* SCREEN 2 (17:2): DISTRIBUTOR DASHBOARD (HOME)                     */}
        {/* ================================================================= */}
        {view === 'home' && (
          <div className="space-y-3">
            {/* Welcome Card (Figma 18:2) */}
            <div className="rounded-xl bg-white border border-[#E5E7EB] p-4 shadow-[0px_1px_3px_0px_rgba(0,0,0,0.08)]">
              <div className="flex items-end justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <h1 className="font-display text-lg font-semibold text-[#202124] leading-snug">
                    Hello, {current.businessName}
                  </h1>
                  <p className="text-sm text-[#6B7280]">
                    Distributor · {current.city}
                  </p>
                  <p className="text-[13px] text-[#6B7280]">
                    Illustrative business data · December 2026
                  </p>
                </div>

                <select
                  value={reportingPeriod}
                  onChange={(e) => setReportingPeriod(e.target.value as ReportingPeriod)}
                  aria-label="Reporting period"
                  className="min-h-[44px] px-3 rounded-lg bg-[#F7E8ED] text-[13px] font-medium text-[#87102A] focus:outline-none shrink-0 cursor-pointer"
                >
                  <option value="This month">This month</option>
                  <option value="Last month">Last month</option>
                  <option value="This quarter">This quarter</option>
                  <option value="All time">All time</option>
                </select>
              </div>
            </div>

            {/* Seasonal Campaign Card (Figma 18:9) */}
            <div className="relative rounded-2xl overflow-hidden border border-[#E5E7EB] bg-[#EAE3DA] shadow-[0px_1px_3px_0px_rgba(0,0,0,0.08)]">
              <img
                src={HALIMA_IMAGES.chargersPowerbank}
                alt="Halima New Winter Collection"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-right"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#F1ECE5] via-[#F1ECE5]/95 via-60% to-[#F1ECE5]/15" />
              <div className="relative z-10 p-5 space-y-3">
                <p className="text-[11px] font-medium tracking-[0.06em] uppercase text-[#7B1430]">
                  SEASONAL CAMPAIGN
                </p>
                <div className="max-w-[220px] space-y-1.5">
                  <h2 className="font-display text-xl font-semibold text-[#342825] leading-[1.35]">
                    New Winter Collection.
                  </h2>
                  <p className="text-sm text-[#342825] leading-snug">
                    Everyday power.
                    <br />
                    Exceptional reliability.
                  </p>
                </div>
                <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setView('quick_order')}
                    className="min-h-[44px] px-4 rounded-xl bg-[#87102A] hover:bg-[#73091F] text-white text-sm font-medium transition-colors whitespace-nowrap"
                  >
                    Explore collection
                  </button>
                  <span className="px-3 py-1 rounded-full bg-white/95 text-[11px] text-[#5F5B59] whitespace-nowrap">
                    10 Dec 2026 – 31 Jan 2027
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Links (Figma 18:19) */}
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => setView('quick_order')}
                className="p-2.5 pt-2 rounded-xl bg-white border border-[#E5E7EB] shadow-[0px_1px_3px_0px_rgba(0,0,0,0.08)] hover:border-[#87102A] transition-colors flex flex-col items-center text-center gap-2.5 min-h-[112px]"
              >
                <div className="w-12 h-12 rounded-xl bg-[#F7E8ED] text-[#87102A] flex items-center justify-center">
                  <Layers className="w-5 h-5" />
                </div>
                <span className="text-[13px] font-medium text-[#202124] leading-tight">
                  Quick Order
                </span>
              </button>

              <button
                type="button"
                onClick={() => setView('quick_reorder')}
                className="p-2.5 pt-2 rounded-xl bg-white border border-[#E5E7EB] shadow-[0px_1px_3px_0px_rgba(0,0,0,0.08)] hover:border-[#87102A] transition-colors flex flex-col items-center text-center gap-2.5 min-h-[112px]"
              >
                <div className="w-12 h-12 rounded-xl bg-[#F7E8ED] text-[#87102A] flex items-center justify-center">
                  <RotateCcw className="w-5 h-5" />
                </div>
                <span className="text-[13px] font-medium text-[#202124] leading-tight">
                  Quick reorder
                </span>
              </button>

              <button
                type="button"
                onClick={() => setView('schemes')}
                className="p-2.5 pt-2 rounded-xl bg-white border border-[#E5E7EB] shadow-[0px_1px_3px_0px_rgba(0,0,0,0.08)] hover:border-[#87102A] transition-colors flex flex-col items-center text-center gap-2.5 min-h-[112px]"
              >
                <div className="w-12 h-12 rounded-xl bg-[#F7E8ED] text-[#87102A] flex items-center justify-center">
                  <Gift className="w-5 h-5" />
                </div>
                <span className="text-[13px] font-medium text-[#202124] leading-tight">
                  Offers &amp; schemes
                </span>
              </button>
            </div>

            {/* Quick Actions (Figma 18:40) */}
            <div className="space-y-3 pt-1">
              <h3 className="font-display text-lg font-semibold text-[#202124]">Quick actions</h3>
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => setView('orders')}
                  className="p-2.5 pt-2 rounded-xl bg-white border border-[#E5E7EB] shadow-[0px_1px_3px_0px_rgba(0,0,0,0.08)] hover:border-[#87102A] transition-colors flex flex-col items-center text-center gap-2.5 min-h-[108px]"
                >
                  <div className="w-12 h-12 rounded-xl bg-[#F7E8ED] text-[#87102A] flex items-center justify-center">
                    <ShoppingCart className="w-5 h-5" />
                  </div>
                  <span className="text-[13px] font-medium text-[#202124] leading-tight">
                    Order Placed
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setConfirmedPO(null);
                    setView('dealer_orders');
                  }}
                  className="relative p-2.5 pt-2 rounded-xl bg-white border border-[#E5E7EB] shadow-[0px_1px_3px_0px_rgba(0,0,0,0.08)] hover:border-[#87102A] transition-colors flex flex-col items-center text-center gap-2.5 min-h-[108px]"
                >
                  {pendingDealerOrders.length > 0 && (
                    <span className="absolute top-1.5 right-1.5 min-w-[19px] h-[19px] px-1 rounded-full bg-[#87102A] text-white text-[10px] font-mono font-bold flex items-center justify-center">
                      {pendingDealerOrders.length}
                    </span>
                  )}
                  <div className="w-12 h-12 rounded-xl bg-[#F7E8ED] text-[#87102A] flex items-center justify-center">
                    <Package className="w-5 h-5" />
                  </div>
                  <span className="text-[13px] font-medium text-[#202124] leading-tight">
                    Dealer Orders
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setInviteCopied(false);
                    setInviteOpen(true);
                  }}
                  className="p-2.5 pt-2 rounded-xl bg-white border border-[#E5E7EB] shadow-[0px_1px_3px_0px_rgba(0,0,0,0.08)] hover:border-[#87102A] transition-colors flex flex-col items-center text-center gap-2.5 min-h-[108px]"
                >
                  <div className="w-12 h-12 rounded-xl bg-[#F7E8ED] text-[#87102A] flex items-center justify-center">
                    <UserPlus className="w-5 h-5" />
                  </div>
                  <span className="text-[13px] font-medium text-[#202124] leading-tight">
                    Invite Dealers
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* SCREEN 3 (17:3): INCOMING DEALER ORDERS SELECTION                 */}
        {/* ================================================================= */}
        {view === 'dealer_orders' && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-white border border-[#E5E7EB] p-5 space-y-4">
              <div>
                <h1 className="font-display text-xl font-semibold text-[#202124]">
                  New Dealer Orders
                </h1>
                <p className="text-sm text-[#6B7280] mt-2 leading-snug">
                  Eligible mapped-retailer orders · contact details remain masked · prototype sample data.
                </p>
              </div>

              {/* Daily / Weekly Tabs (Figma 18:64-18:67) */}
              <div className="space-y-1.5">
                <div className="grid grid-cols-2 gap-2">
                  {(['Daily', 'Weekly'] as const).map((tabKey) => {
                    const active = frequencyFilter === tabKey;
                    const count = tabKey === 'Daily' ? dailyCount : weeklyCount;
                    return (
                      <button
                        key={tabKey}
                        type="button"
                        onClick={() =>
                          setFrequencyFilter((prev) => (prev === tabKey ? 'All' : tabKey))
                        }
                        className={`min-h-[44px] rounded-xl text-sm font-medium transition-colors ${
                          active
                            ? 'bg-[#87102A] text-white'
                            : 'bg-[#F8F8F9] text-[#6B7280] hover:text-[#202124]'
                        }`}
                      >
                        {tabKey} ({count})
                      </button>
                    );
                  })}
                </div>
                {frequencyFilter !== 'All' && (
                  <button
                    type="button"
                    onClick={() => setFrequencyFilter('All')}
                    className="text-xs font-medium text-[#87102A] hover:underline"
                  >
                    Showing {frequencyFilter} · Show all ({pendingDealerOrders.length})
                  </button>
                )}
              </div>

              {/* Date Filter Panel (Figma 18:68-18:91) */}
              <div className="p-3.5 rounded-xl bg-[#F8F8F9] border border-[#E5E7EB] space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#202124] mb-1.5">
                      Start Date (From)
                    </label>
                    <input
                      type="date"
                      value={draftStartDate}
                      onChange={(e) => setDraftStartDate(e.target.value)}
                      className="w-full min-h-[44px] px-2.5 rounded-xl bg-white border border-[#E5E7EB] text-xs font-mono text-[#202124] focus:outline-none focus:border-[#87102A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#202124] mb-1.5">
                      End Date (To)
                    </label>
                    <input
                      type="date"
                      value={draftEndDate}
                      onChange={(e) => setDraftEndDate(e.target.value)}
                      className="w-full min-h-[44px] px-2.5 rounded-xl bg-white border border-[#E5E7EB] text-xs font-mono text-[#202124] focus:outline-none focus:border-[#87102A]"
                    />
                  </div>
                </div>

                <p className="text-[13px] text-[#6B7280]">
                  Sample orders: {sampleRangeText}.
                </p>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedStartDate(draftStartDate);
                      setAppliedEndDate(draftEndDate);
                    }}
                    className="min-h-[46px] px-5 rounded-xl bg-[#87102A] hover:bg-[#73091F] text-white text-sm font-medium transition-colors"
                  >
                    Apply Filter
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftStartDate('');
                      setDraftEndDate('');
                      setAppliedStartDate('');
                      setAppliedEndDate('');
                      setFrequencyFilter('All');
                    }}
                    className="min-h-[46px] px-5 rounded-xl bg-white border border-[#E5E7EB] text-[#87102A] text-sm font-medium hover:bg-[#F7E8ED]/40 transition-colors"
                  >
                    Reset Dates
                  </button>
                </div>
              </div>

              {/* Selectable Mapped-Retailer Orders */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#202124]">
                    Eligible Orders ({filteredDealerOrders.length})
                  </span>
                  {filteredDealerOrders.length > 0 && (
                    <button
                      type="button"
                      onClick={toggleSelectAll}
                      className="text-xs font-semibold text-[#87102A] hover:underline"
                    >
                      {filteredDealerOrders.every((o) => selectedOrderIds.includes(o.id))
                        ? 'Deselect All'
                        : 'Select All'}
                    </button>
                  )}
                </div>

                {filteredDealerOrders.length === 0 ? (
                  <div className="p-5 rounded-xl bg-[#F8F8F9] border border-[#E5E7EB] text-center space-y-1.5">
                    <p className="text-xs font-semibold text-[#202124]">
                      No pending orders in this filter.
                    </p>
                    <p className="text-[11px] text-[#6B7280]">
                      Tap Reset Dates or switch to the Dealer role to submit a new order.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {filteredDealerOrders.map((ord) => {
                      const checked = selectedOrderIds.includes(ord.id);
                      return (
                        <label
                          key={ord.id}
                          className={`block p-3 rounded-xl border cursor-pointer transition-colors ${
                            checked
                              ? 'bg-[#F7E8ED]/45 border-[#87102A]'
                              : 'bg-white border-[#E5E7EB] hover:bg-[#F8F8F9]'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleOrderSelected(ord.id)}
                              className="mt-1 w-4 h-4 accent-[#87102A] shrink-0"
                            />
                            <div className="flex-1 min-w-0 space-y-0.5">
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-[13px] font-semibold text-[#202124] truncate">
                                  {ord.dealerName} – {ord.dealerCode}
                                </p>
                                <span className="font-mono text-xs font-bold text-[#87102A] tabular-nums shrink-0">
                                  {formatBDT(ord.totalValueBDT)}
                                </span>
                              </div>
                              <p className="text-[11px] font-mono text-[#6B7280] flex items-center gap-1">
                                <Lock className="w-3 h-3 shrink-0" />
                                <span className="truncate">
                                  {ord.maskedContact} · {ord.orderDate} · {ord.frequencyBucket}
                                </span>
                              </p>
                              <p className="text-[11px] text-[#6B7280]">
                                {ord.items.length} items · {ord.totalQty} pcs · {ord.city}
                              </p>
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                )}

                {filteredDealerOrders.length > 0 && (
                  <button
                    type="button"
                    disabled={selectedOrdersForMerge.length === 0}
                    onClick={() => {
                      setConfirmedPO(null);
                      setView('order_merge');
                    }}
                    className="w-full min-h-[46px] px-5 rounded-xl bg-[#87102A] hover:bg-[#73091F] disabled:bg-[#9CA3AF] text-white text-sm font-medium transition-colors"
                  >
                    Merge &amp; Review ({selectedOrdersForMerge.length})
                  </button>
                )}
              </div>
            </div>

            {/* Distributor Footer (Figma 18:92) */}
            <div className="pt-4 border-t border-[#E5E7EB] text-[13px] text-[#6B7280] space-y-1.5 px-1">
              <p>Halima Brands · Distributor App</p>
              <p>
                {current.businessName} · {current.distributorId}
              </p>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* SCREEN 4 (17:4): ORDER MERGE / FINAL REVIEW                       */}
        {/* ================================================================= */}
        {view === 'order_merge' && (
          <div className="rounded-2xl bg-white border border-[#E5E7EB] p-5 space-y-5">
            {confirmedPO ? (
              <div className="py-5 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-[#F0FDF4] text-[#15803D] mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[#15803D]">
                    Merged Order Sent to Halima Brands
                  </p>
                  <h2 className="font-display text-xl font-bold text-[#202124]">
                    {confirmedPO.poNumber}
                  </h2>
                  <p className="text-xs text-[#6B7280]">
                    {confirmedPO.dealerBreakdown.length} dealer order(s) · {confirmedPO.totalQty}{' '}
                    pcs · {formatBDT(confirmedPO.totalValueBDT)}
                  </p>
                </div>
                <div className="flex flex-col gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmedPO(null);
                      setView('orders');
                    }}
                    className="w-full min-h-[46px] rounded-xl bg-[#87102A] hover:bg-[#73091F] text-white text-xs font-semibold"
                  >
                    View in Order Placed
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmedPO(null);
                      setView('home');
                    }}
                    className="w-full min-h-[46px] rounded-xl border border-[#E5E7EB] bg-white text-[#87102A] text-xs font-semibold"
                  >
                    Back to Home
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div>
                  <h1 className="font-display text-xl font-semibold text-[#202124]">
                    Final Merged Order Review
                  </h1>
                  <p className="text-sm text-[#6B7280] mt-2 leading-snug">
                    Eligible mapped-retailer orders · contact details remain masked · prototype sample data.
                  </p>
                </div>

                {/* 4 Summary Rows (Figma 18:99-18:109) */}
                <div className="divide-y divide-[#E5E7EB] border-b border-[#E5E7EB]">
                  <div className="py-3.5 flex items-center justify-between gap-3">
                    <span className="text-sm text-[#6B7280]">Total Dealer Orders Included</span>
                    <span className="text-base font-medium text-[#202124] tabular-nums">
                      {selectedOrdersForMerge.length}
                    </span>
                  </div>
                  <div className="py-3.5 flex items-center justify-between gap-3">
                    <span className="text-sm text-[#6B7280]">Total products / items</span>
                    <span className="text-base font-medium text-[#202124] tabular-nums">
                      {mergeSummary.consolidatedItems.length}
                    </span>
                  </div>
                  <div className="py-3.5 flex items-center justify-between gap-3">
                    <span className="text-sm text-[#6B7280]">Total quantity</span>
                    <span className="text-base font-medium text-[#202124] tabular-nums">
                      {mergeSummary.totalQty} pcs
                    </span>
                  </div>
                  <div className="py-3.5 flex items-center justify-between gap-3">
                    <span className="text-sm text-[#6B7280]">Total Order Value</span>
                    <span className="text-base font-medium text-[#202124] tabular-nums">
                      {formatBDT(mergeSummary.totalValueBDT)}
                    </span>
                  </div>
                </div>

                {/* Selected Date Range (Figma 18:110-18:111) */}
                <div className="space-y-1.5">
                  <p className="text-sm text-[#6B7280]">Selected Date Range</p>
                  <p className="text-base font-medium text-[#202124]">{appliedRangeLabel}</p>
                </div>

                {/* Dealer-wise breakdown accordions (Figma 18:112-18:121) */}
                <div className="space-y-2.5">
                  <h2 className="font-display text-base font-semibold text-[#202124]">
                    Dealer-wise breakdown
                  </h2>
                  {selectedOrdersForMerge.map((ord) => {
                    const expanded = expandedDealerIds.includes(ord.id);
                    return (
                      <div
                        key={ord.id}
                        className="rounded-xl border border-[#E5E7EB] bg-white overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() => toggleDealerExpand(ord.id)}
                          className="w-full min-h-[46px] px-3 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#F8F8F9]"
                        >
                          <span className="flex items-center gap-1.5 text-sm font-semibold text-[#202124] min-w-0">
                            {expanded ? (
                              <ChevronDown className="w-4 h-4 text-[#87102A] shrink-0" />
                            ) : (
                              <ChevronRight className="w-4 h-4 text-[#202124] shrink-0" />
                            )}
                            <span className="truncate">
                              {ord.dealerName} – {ord.dealerCode}
                            </span>
                          </span>
                          <span className="text-xs font-mono text-[#6B7280] shrink-0">
                            {ord.totalQty} pcs
                          </span>
                        </button>

                        {expanded && (
                          <div className="px-3.5 pb-3 pt-2 border-t border-[#F3F4F6] bg-[#F8F8F9] space-y-1.5 text-xs">
                            <p className="text-[11px] font-mono text-[#6B7280]">
                              {ord.orderNumber} · {ord.orderDate} · {ord.maskedContact} (Masked)
                            </p>
                            {ord.items.map((item) => (
                              <div
                                key={item.sku}
                                className="flex items-center justify-between gap-2 py-0.5"
                              >
                                <span className="text-[#202124] truncate">{item.name}</span>
                                <span className="font-mono text-[#202124] shrink-0">
                                  {item.qty} × {formatBDT(item.unitPriceBDT)}
                                </span>
                              </div>
                            ))}
                            <div className="pt-1 flex items-center justify-between border-t border-[#E5E7EB]">
                              <span className="font-semibold text-[#202124]">
                                {formatBDT(ord.totalValueBDT)}
                              </span>
                              <button
                                type="button"
                                onClick={() => toggleOrderSelected(ord.id)}
                                className="text-[11px] font-semibold text-[#87102A] hover:underline"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Exact 3 Action Buttons (Figma 18:122-18:127) */}
                <div className="flex flex-col items-start gap-3 pt-1">
                  <button
                    type="button"
                    disabled={selectedOrdersForMerge.length === 0}
                    onClick={handleConfirmAndSend}
                    className="min-h-[44px] px-6 rounded-xl bg-[#87102A] hover:bg-[#73091F] disabled:bg-[#9CA3AF] text-white text-[13px] font-medium transition-colors"
                  >
                    Confirm &amp; Send to Company
                  </button>
                  <button
                    type="button"
                    onClick={() => setView('dealer_orders')}
                    className="min-h-[46px] px-5 rounded-xl bg-white border border-[#E5E7EB] text-[#87102A] text-sm font-medium hover:bg-[#F7E8ED]/40"
                  >
                    Edit Orders
                  </button>
                  <button
                    type="button"
                    onClick={() => setView('dealer_orders')}
                    className="min-h-[46px] px-5 rounded-xl bg-white border border-[#E5E7EB] text-[#87102A] text-sm font-medium hover:bg-[#F7E8ED]/40"
                  >
                    Back to Dealer Orders
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* ================================================================= */}
        {/* QUICK ORDER                                                       */}
        {/* ================================================================= */}
        {view === 'quick_order' && (
          <div className="rounded-2xl bg-white border border-[#E5E7EB] p-4 space-y-3.5">
            <div>
              <h1 className="font-display text-lg font-semibold text-[#202124]">
                Quick Order · Halima Brands
              </h1>
              <p className="text-xs text-[#6B7280]">
                Direct factory replenishment from Cumilla plant.
              </p>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {['All', ...Array.from(new Set(HALIMA_PRODUCTS.map((p) => p.category)))].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setQuickCatFilter(cat)}
                  className={`min-h-[34px] px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 ${
                    quickCatFilter === cat
                      ? 'bg-[#87102A] text-white'
                      : 'bg-[#F8F8F9] border border-[#E5E7EB] text-[#6B7280]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="divide-y divide-[#E5E7EB] border border-[#E5E7EB] rounded-xl overflow-hidden">
              {HALIMA_PRODUCTS.filter(
                (p) => quickCatFilter === 'All' || p.category === quickCatFilter
              ).map((p) => {
                const qty = quickCart[p.sku] || 0;
                return (
                  <div key={p.id} className="p-3 bg-white flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={p.image}
                        alt={p.name}
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 rounded-lg object-cover shrink-0 bg-[#F8F8F9]"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#202124] truncate">{p.name}</p>
                        <p className="text-[11px] font-mono text-[#6B7280]">
                          {p.sku} · {formatBDT(p.unitPriceBDT)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setQuickCart((prev) => ({
                            ...prev,
                            [p.sku]: Math.max(0, (prev[p.sku] || 0) - 5),
                          }))
                        }
                        aria-label={`Decrease ${p.name}`}
                        className="w-8 h-8 rounded-lg border border-[#E5E7EB] bg-[#F8F8F9] flex items-center justify-center"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-7 text-center font-mono text-xs font-bold tabular-nums">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setQuickCart((prev) => ({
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

            <div className="p-3.5 rounded-xl bg-[#F8F8F9] border border-[#E5E7EB] flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] text-[#6B7280]">Total Order Value</p>
                <p className="font-display text-base font-bold text-[#202124] tabular-nums">
                  {HALIMA_PRODUCTS.reduce((s, p) => s + (quickCart[p.sku] || 0), 0)} pcs ·{' '}
                  {formatBDT(
                    HALIMA_PRODUCTS.reduce(
                      (s, p) => s + (quickCart[p.sku] || 0) * p.unitPriceBDT,
                      0
                    )
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={handlePlaceQuickOrder}
                className="min-h-[44px] px-4 rounded-xl bg-[#87102A] hover:bg-[#73091F] text-white text-xs font-semibold shrink-0"
              >
                Place Order
              </button>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* QUICK REORDER                                                     */}
        {/* ================================================================= */}
        {view === 'quick_reorder' && (
          <div className="rounded-2xl bg-white border border-[#E5E7EB] p-4 space-y-3">
            <div>
              <h1 className="font-display text-lg font-semibold text-[#202124]">Quick Reorder</h1>
              <p className="text-xs text-[#6B7280]">Repeat a previous company order in 1 tap.</p>
            </div>
            {distPOs.length === 0 ? (
              <p className="text-xs text-[#6B7280]">No past orders yet.</p>
            ) : (
              distPOs.map((po) => (
                <div
                  key={po.id}
                  className="p-3.5 rounded-xl bg-[#F8F8F9] border border-[#E5E7EB] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#202124]">
                      {po.poNumber}
                    </span>
                    <span className="font-mono text-xs font-bold text-[#87102A]">
                      {formatBDT(po.totalValueBDT)}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#6B7280]">
                    {po.consolidatedItems.map((i) => `${i.sku} (${i.qty})`).join(' · ')}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleReorder(po)}
                    className="min-h-[40px] px-4 rounded-xl bg-[#87102A] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reorder ({po.totalQty} pcs)</span>
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {/* ================================================================= */}
        {/* OFFERS & SCHEMES                                                  */}
        {/* ================================================================= */}
        {view === 'schemes' && (
          <div className="rounded-2xl bg-white border border-[#E5E7EB] p-4 space-y-3">
            <div>
              <h1 className="font-display text-lg font-semibold text-[#202124]">
                Offers &amp; Schemes
              </h1>
              <p className="text-xs text-[#6B7280]">
                Halima Brands distributor volume incentives &amp; launch slabs.
              </p>
            </div>
            {TRADE_SCHEMES.map((sch) => (
              <div
                key={sch.id}
                className="p-3.5 rounded-xl bg-[#F8F8F9] border border-[#E5E7EB] space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#87102A]">
                    <Tag className="w-3 h-3" />
                    {sch.badge}
                  </span>
                  <span className="text-[11px] font-mono text-[#6B7280]">MOQ {sch.minQty}</span>
                </div>
                <p className="font-display font-semibold text-sm text-[#202124]">{sch.title}</p>
                <p className="text-xs font-semibold text-[#15803D]">{sch.benefit}</p>
                <p className="text-xs text-[#6B7280]">{sch.description}</p>
                <button
                  type="button"
                  onClick={() => {
                    setQuickCart((prev) => ({
                      ...prev,
                      [sch.featuredSku]: Math.max(prev[sch.featuredSku] || 0, sch.minQty),
                    }));
                    setView('quick_order');
                  }}
                  className="min-h-[38px] px-3.5 rounded-lg bg-[#87102A] text-white text-xs font-semibold"
                >
                  Apply to Quick Order
                </button>
              </div>
            ))}
          </div>
        )}

        {/* ================================================================= */}
        {/* ORDERS TAB                                                        */}
        {/* ================================================================= */}
        {view === 'orders' && (
          <div className="space-y-3">
            <div className="rounded-2xl bg-white border border-[#E5E7EB] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h1 className="font-display text-lg font-semibold text-[#202124]">
                    Orders ({distPOs.length})
                  </h1>
                  <p className="text-xs text-[#6B7280]">
                    Merged dealer POs &amp; direct orders sent to Halima Brands
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setView('dealer_orders')}
                  className="min-h-[42px] px-3 rounded-xl bg-[#87102A] text-white text-xs font-semibold"
                >
                  Dealer Orders ({pendingDealerOrders.length})
                </button>
                <button
                  type="button"
                  onClick={() => setView('quick_order')}
                  className="min-h-[42px] px-3 rounded-xl border border-[#E5E7EB] bg-white text-[#87102A] text-xs font-semibold"
                >
                  + Quick Order
                </button>
              </div>
            </div>

            {distPOs.map((po) => (
              <div
                key={po.id}
                className="rounded-2xl bg-white border border-[#E5E7EB] p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs font-bold text-[#202124]">{po.poNumber}</p>
                    <p className="text-[11px] text-[#6B7280]">
                      {po.source} · {po.createdAt}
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
                <div className="grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-[#F8F8F9] text-xs">
                  <div>
                    <p className="text-[#6B7280]">SKUs</p>
                    <p className="font-bold text-[#202124]">{po.totalItemsCount}</p>
                  </div>
                  <div>
                    <p className="text-[#6B7280]">Qty</p>
                    <p className="font-bold text-[#202124]">{po.totalQty} pcs</p>
                  </div>
                  <div>
                    <p className="text-[#6B7280]">Value</p>
                    <p className="font-bold text-[#87102A]">{formatBDT(po.totalValueBDT)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ================================================================= */}
        {/* DEALERS TAB                                                       */}
        {/* ================================================================= */}
        {view === 'dealers' && (
          <div className="rounded-2xl bg-white border border-[#E5E7EB] overflow-hidden">
            <div className="p-4 border-b border-[#E5E7EB] flex items-center justify-between gap-2">
              <div>
                <h1 className="font-display font-semibold text-base text-[#202124]">
                  Mapped Dealers ({mappedDealers.length})
                </h1>
                <p className="text-xs text-[#6B7280]">Contact numbers masked by Channel OS</p>
              </div>
              <button
                type="button"
                onClick={() => setInviteOpen(true)}
                className="min-h-[38px] px-3 rounded-xl bg-[#87102A] text-white text-xs font-semibold"
              >
                + Invite
              </button>
            </div>
            <div className="divide-y divide-[#F3F4F6]">
              {mappedDealers.map((dl) => (
                <div key={dl.id} className="p-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#202124] truncate">
                      {dl.shopName} · {dl.dealerCode}
                    </p>
                    <p className="text-[11px] font-mono text-[#6B7280]">
                      {dl.maskedContact} · {dl.city}
                    </p>
                  </div>
                  <ChannelBadge
                    tone={dl.status === 'Active' ? 'green' : 'crimson'}
                    label={dl.status}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* REPORTS TAB                                                       */}
        {/* ================================================================= */}
        {view === 'reports' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3.5 rounded-xl bg-white border border-[#E5E7EB]">
                <p className="text-xs text-[#6B7280]">Company POs</p>
                <p className="font-display text-xl font-bold text-[#202124] tabular-nums mt-0.5">
                  {distPOs.length}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-white border border-[#E5E7EB]">
                <p className="text-xs text-[#6B7280]">Total Value</p>
                <p className="font-display text-xl font-bold text-[#87102A] tabular-nums mt-0.5">
                  {formatBDT(distPOs.reduce((s, p) => s + p.totalValueBDT, 0))}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-[#E5E7EB] p-4 space-y-3">
              <h2 className="font-display font-semibold text-sm text-[#202124]">
                Halima SKU Movement
              </h2>
              {HALIMA_PRODUCTS.map((prod) => {
                const qty = distPOs.reduce(
                  (acc, po) =>
                    acc +
                    po.consolidatedItems
                      .filter((i) => i.sku === prod.sku)
                      .reduce((s, i) => s + i.qty, 0),
                  0
                );
                const pct = Math.min(100, Math.round((qty / 120) * 100));
                return (
                  <div key={prod.id} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-[#202124] truncate">{prod.name}</span>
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

        {/* ================================================================= */}
        {/* MORE TAB (MATCHING UPLOADED REFERENCE SCREENSHOT)                  */}
        {/* ================================================================= */}
        {view === 'more' && (
          <ChannelMoreMenu
            role="distributor"
            scopeId={current.distributorId}
            subtitle="Business tools and help"
            profileTitle="Business profile"
            reportsTitle="Purchase reports"
            staffTitle="Staff management"
            profileDetails={{
              heading: current.businessName,
              subheading: `${current.distributorId} · ${current.city}, ${current.division}`,
              rows: [
                { label: 'Proprietor', value: current.ownerName },
                { label: 'Mobile', value: current.mobile },
                { label: 'Territory', value: current.territory },
                { label: 'Warehouse', value: current.warehouseSqFt },
                { label: 'Delivery Fleet', value: current.fleet },
              ],
              switcher: (
                <select
                  value={current.distributorId}
                  onChange={(e) => {
                    setActiveDistributorId(e.target.value);
                    setView('home');
                  }}
                  aria-label="Switch distributor"
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#E5E7EB] bg-[#F8F8F9] text-xs font-medium text-[#202124]"
                >
                  {distributors.map((d) => (
                    <option key={d.id} value={d.distributorId}>
                      {d.distributorId} · {d.businessName}
                    </option>
                  ))}
                </select>
              ),
            }}
            onOpenReports={() => setView('reports')}
            onOpenNotifications={onOpenNotifications}
          />
        )}
      </div>

      {/* Figma 5-Tab Bottom Navigation (17:22 / 17:68 / 17:114) */}
      <nav
        aria-label="Distributor navigation"
        className="sticky bottom-0 z-20 h-[72px] bg-white border-t border-[#E5E7EB] shadow-[0px_-3px_6px_0px_rgba(0,0,0,0.08)] grid grid-cols-5 items-center shrink-0"
      >
        {(
          [
            { key: 'home', label: 'Home', icon: Home, target: 'home' as DistView },
            { key: 'orders', label: 'Orders', icon: Package, target: 'orders' as DistView },
            { key: 'dealers', label: 'Dealers', icon: Store, target: 'dealers' as DistView },
            { key: 'reports', label: 'Reports', icon: BarChart3, target: 'reports' as DistView },
            { key: 'more', label: 'More', icon: MoreHorizontal, target: 'more' as DistView },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = activeBottomTab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setConfirmedPO(null);
                setView(item.target);
              }}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-1 transition-colors ${
                active ? 'text-[#87102A]' : 'text-[#6B7280] hover:text-[#202124]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[13px] font-medium leading-none">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Invite Dealer Modal */}
      <ChannelSheetModal
        open={inviteOpen}
        title="Invite Dealer to Network"
        onClose={() => setInviteOpen(false)}
      >
        <form onSubmit={handleInviteSubmit} className="space-y-3">
          <div className="p-3 rounded-xl bg-[#F8F8F9] border border-[#E5E7EB] space-y-2 text-xs">
            <p className="text-[#6B7280]">{inviteText}</p>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(inviteText).catch(() => {});
                setInviteCopied(true);
              }}
              className="min-h-[36px] px-3 rounded-lg bg-white border border-[#E5E7EB] text-[#202124] font-semibold inline-flex items-center gap-1.5"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{inviteCopied ? 'Invite Copied!' : 'Copy Invite Link'}</span>
            </button>
          </div>
          <input
            type="text"
            value={invShopName}
            onChange={(e) => setInvShopName(e.target.value)}
            placeholder="Dealer Shop Name *"
            className="w-full min-h-[42px] px-3 rounded-xl border border-[#E5E7EB] text-xs"
          />
          <input
            type="text"
            value={invOwner}
            onChange={(e) => setInvOwner(e.target.value)}
            placeholder="Proprietor Name *"
            className="w-full min-h-[42px] px-3 rounded-xl border border-[#E5E7EB] text-xs"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="tel"
              value={invMobile}
              onChange={(e) => setInvMobile(e.target.value)}
              placeholder="+880 17..."
              className="min-h-[42px] px-3 rounded-xl border border-[#E5E7EB] text-xs font-mono"
            />
            <input
              type="text"
              value={invCity}
              onChange={(e) => setInvCity(e.target.value)}
              placeholder={`City (${current.city})`}
              className="min-h-[42px] px-3 rounded-xl border border-[#E5E7EB] text-xs"
            />
          </div>
          <button
            type="submit"
            className="w-full min-h-[44px] rounded-xl bg-[#87102A] text-white text-xs font-semibold"
          >
            Send Dealer Invite
          </button>
        </form>
      </ChannelSheetModal>
    </div>
  );
}
