import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Bell,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Copy,
  Gift,
  Globe,
  Home,
  Layers,
  Lock,
  Menu,
  MessageCircle,
  Minus,
  MoreHorizontal,
  Package,
  Plus,
  RotateCcw,
  Shield,
  ShoppingCart,
  Sparkles,
  Store,
  Tag,
  Truck,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import { HALIMA_IMAGES, HALIMA_PRODUCTS, TRADE_SCHEMES } from '../../data/seedData';
import {
  DealerOrder,
  DistributorCompanyOrder,
  OrderLineItem,
} from '../../types/ecosystem';
import { BottomSheetModal, StatusBadge } from '../ui/SharedUI';

type DistSubView =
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

type ReportingPeriod = 'This month' | 'Last month' | 'This quarter' | 'All time';

function formatBDT(amount: number) {
  return `৳${amount.toLocaleString('en-IN')}`;
}

export function DistributorPortal() {
  const {
    language,
    toggleLanguage,
    distributors,
    retailers,
    dealerOrders,
    distributorPOs,
    notifications,
    activeDistributorId,
    setActiveDistributorId,
    mergeAndSendDealerOrders,
    placeDistributorDirectOrder,
    setRole,
    navigate,
    mobileFramePreview,
  } = useEcosystem();

  const approvedList = distributors.filter((d) => d.stage === 'approved');
  const current =
    approvedList.find((d) => d.distributorId === activeDistributorId) || approvedList[0];

  const [subView, setSubView] = useState<DistSubView>('home');
  const [reportingPeriod, setReportingPeriod] = useState<ReportingPeriod>('This month');

  // Incoming Dealer Orders Selection state (Figma 17:3)
  const [frequencyFilter, setFrequencyFilter] = useState<'All' | 'Daily' | 'Weekly'>('All');
  const [draftStartDate, setDraftStartDate] = useState('');
  const [draftEndDate, setDraftEndDate] = useState('');
  const [appliedStartDate, setAppliedStartDate] = useState('');
  const [appliedEndDate, setAppliedEndDate] = useState('');
  const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);
  const [expandedDealerIds, setExpandedDealerIds] = useState<string[]>([]);
  const [confirmedPO, setConfirmedPO] = useState<DistributorCompanyOrder | null>(null);

  // Quick Order state
  const [quickCart, setQuickCart] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    HALIMA_PRODUCTS.forEach((p, idx) => {
      init[p.sku] = idx === 0 ? 20 : idx === 2 ? 10 : 0;
    });
    return init;
  });
  const [quickCatFilter, setQuickCatFilter] = useState<string>('All');
  const [menuOpen, setMenuOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteCopied, setInviteCopied] = useState(false);
  const [toast, setToast] = useState('');

  const unreadNotifs = notifications.filter((n) => !n.read).length;

  const pendingDealerOrders = useMemo(
    () =>
      current
        ? dealerOrders.filter(
            (o) => o.distributorId === current.distributorId && o.status === 'pending_review'
          )
        : [],
    [dealerOrders, current]
  );

  useEffect(() => {
    setSelectedOrderIds(pendingDealerOrders.map((o) => o.id));
    setExpandedDealerIds([]);
    setConfirmedPO(null);
  }, [current?.distributorId]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const inner = document.querySelector('[data-scroll-container]');
    if (inner) inner.scrollTo({ top: 0, behavior: 'smooth' });
  }, [subView]);

  if (!current) {
    return (
      <div className="p-8 rounded-2xl bg-white border border-[#E5E7EB] text-center space-y-3 m-4">
        <p className="text-sm font-semibold text-[#202124]">No Approved Distributor Active</p>
        <button
          type="button"
          onClick={() => navigate('distributor_apply')}
          className="min-h-[44px] px-5 rounded-xl bg-[#87102A] text-white text-xs font-semibold"
        >
          Apply as Distributor
        </button>
      </div>
    );
  }

  const mappedRetailers = retailers.filter(
    (r) => r.assignedDistributorId === current.distributorId
  );

  const distPOs = distributorPOs.filter((po) => po.distributorId === current.distributorId);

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
    const totalValueBDT = consolidatedItems.reduce((sum, i) => sum + i.qty * i.unitPriceBDT, 0);
    return { consolidatedItems, totalQty, totalValueBDT };
  }, [selectedOrdersForMerge]);

  const appliedRangeLabel =
    appliedStartDate || appliedEndDate
      ? `${appliedStartDate || 'Start'} – ${appliedEndDate || 'Latest'}`
      : sampleDates.length > 0
      ? `${sampleDates[0]} – ${sampleDates[sampleDates.length - 1]}`
      : 'All eligible dates';

  const showToastMsg = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const toggleOrderSelected = (id: string) => {
    setSelectedOrderIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAllFiltered = () => {
    const filteredIds = filteredDealerOrders.map((o) => o.id);
    const allSelected =
      filteredIds.length > 0 && filteredIds.every((id) => selectedOrderIds.includes(id));
    if (allSelected) {
      setSelectedOrderIds((prev) => prev.filter((id) => !filteredIds.includes(id)));
    } else {
      setSelectedOrderIds((prev) => Array.from(new Set([...prev, ...filteredIds])));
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
      current.distributorId!,
      selectedOrdersForMerge.map((o) => o.id),
      appliedRangeLabel
    );
    if (po) {
      setConfirmedPO(po);
      setSelectedOrderIds([]);
      showToastMsg(`Consolidated order ${po.poNumber} sent to Halima Group!`);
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
      showToastMsg('Add quantity to at least one Halima SKU first.');
      return;
    }
    const po = placeDistributorDirectOrder(current.distributorId!, items, 'Quick Order');
    if (po) {
      showToastMsg(`Quick Order ${po.poNumber} submitted to Halima Group!`);
      setSubView('orders');
    }
  };

  const handleReorder = (po: DistributorCompanyOrder) => {
    const created = placeDistributorDirectOrder(
      current.distributorId!,
      po.consolidatedItems,
      'Quick Reorder'
    );
    if (created) {
      showToastMsg(`Reordered as ${created.poNumber} (${created.totalQty} pcs)!`);
      setSubView('orders');
    }
  };

  const periodFilteredPOs = distPOs.filter((po) => {
    if (reportingPeriod === 'This month') return po.createdAt.startsWith('2026-12');
    if (reportingPeriod === 'Last month') return po.createdAt.startsWith('2026-11');
    return true;
  });
  const periodOrderValue = periodFilteredPOs.reduce((s, p) => s + p.totalValueBDT, 0);

  const isSubFlow =
    subView === 'dealer_orders' ||
    subView === 'order_merge' ||
    subView === 'quick_order' ||
    subView === 'quick_reorder' ||
    subView === 'schemes';

  const subFlowTitle =
    subView === 'dealer_orders'
      ? 'Incoming Dealer Orders Selection'
      : subView === 'order_merge'
      ? 'Final Merged Order Review'
      : subView === 'quick_order'
      ? 'Quick Order'
      : subView === 'quick_reorder'
      ? 'Quick Reorder'
      : 'Offers & Schemes';

  const activeNavTab: 'home' | 'orders' | 'dealers' | 'reports' | 'more' =
    subView === 'home'
      ? 'home'
      : subView === 'dealers'
      ? 'dealers'
      : subView === 'reports'
      ? 'reports'
      : subView === 'more' || subView === 'schemes'
      ? 'more'
      : 'orders';

  const inviteCode = `HAL-INV-${current.distributorId}`;
  const inviteMessage = `Join Halima Group's authorised retailer network under ${current.businessName} (${current.distributorId}). Use territory referral code ${inviteCode} during registration.`;

  const dailyCount = pendingDealerOrders.filter((o) => o.frequencyBucket === 'Daily').length;
  const weeklyCount = pendingDealerOrders.filter((o) => o.frequencyBucket === 'Weekly').length;

  return (
    <div className="min-h-full bg-[#F8F8F9] flex flex-col">
      {/* Figma Channel OS Crimson App Bar (17:5 / 17:51 / 17:97) */}
      <header
        className="sticky top-0 lg:static z-20 text-white px-4 sm:px-5 h-16 flex items-center justify-between gap-3 lg:rounded-2xl shadow-xs shrink-0"
        style={{
          backgroundImage:
            'linear-gradient(166deg, rgb(135, 16, 42) 0%, rgb(164, 0, 45) 41%, rgb(115, 9, 31) 71%)',
        }}
      >
        {isSubFlow ? (
          <button
            type="button"
            onClick={() =>
              setSubView(subView === 'order_merge' ? 'dealer_orders' : 'home')
            }
            aria-label="Go back"
            className="min-h-[44px] min-w-[44px] -ml-2 rounded-xl hover:bg-white/10 flex items-center justify-center shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open more menu"
            className="min-h-[44px] min-w-[44px] -ml-2 rounded-xl hover:bg-white/10 flex items-center justify-center shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <div className="flex-1 text-center min-w-0">
          {isSubFlow ? (
            <p className="font-display font-semibold text-[15px] text-white truncate">
              {subFlowTitle}
            </p>
          ) : (
            <button
              type="button"
              onClick={() => setSubView('home')}
              className="inline-flex flex-col items-center justify-center focus:outline-none"
            >
              <span className="font-display font-extrabold italic text-2xl tracking-tight leading-none text-white">
                HALIMA
              </span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => navigate('notifications')}
          aria-label="Notifications"
          className="relative min-h-[44px] min-w-[44px] -mr-2 rounded-xl hover:bg-white/10 flex items-center justify-center shrink-0"
        >
          <Bell className="w-5 h-5" />
          {unreadNotifs > 0 && (
            <span className="absolute top-2 right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-white text-[#87102A] text-[10px] font-mono font-bold flex items-center justify-center">
              {unreadNotifs}
            </span>
          )}
        </button>
      </header>

      {/* Main Content Container */}
      <div className="flex-1 px-3 sm:px-0 py-3 sm:py-4 pb-24 lg:pb-6 space-y-3.5">
        {toast && (
          <div className="p-3.5 rounded-xl bg-[#202124] text-white text-xs font-semibold flex items-center justify-between gap-2 shadow-sm">
            <span>{toast}</span>
            <button type="button" onClick={() => setToast('')} className="text-[#9CA3AF] shrink-0">
              Dismiss
            </button>
          </div>
        )}

        {/* Desktop Sub-Nav Bar (visible >= lg outside phone preview) */}
        {!mobileFramePreview && (
          <div className="hidden lg:grid grid-cols-5 gap-1.5 p-1.5 rounded-2xl bg-white border border-[#E5E7EB]">
            {(
              [
                { key: 'home', label: 'Home', icon: Home, target: 'home' as DistSubView },
                { key: 'orders', label: 'Orders', icon: Package, target: 'orders' as DistSubView },
                { key: 'dealers', label: 'Dealers', icon: Store, target: 'dealers' as DistSubView },
                { key: 'reports', label: 'Reports', icon: BarChart3, target: 'reports' as DistSubView },
                { key: 'more', label: 'More', icon: MoreHorizontal, target: 'more' as DistSubView },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = activeNavTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setConfirmedPO(null);
                    setSubView(item.target);
                  }}
                  className={`min-h-[42px] px-3 rounded-xl flex items-center justify-center gap-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#F7E8ED] text-[#87102A]'
                      : 'text-[#6B7280] hover:text-[#202124] hover:bg-[#F8F8F9]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* =================================================================== */}
        {/* SCREEN 2 (17:2): DISTRIBUTOR DASHBOARD (HOME)                       */}
        {/* =================================================================== */}
        {subView === 'home' && (
          <div className="space-y-3.5">
            {/* Welcome Card (Figma 18:2) */}
            <div className="rounded-xl bg-white border border-[#E5E7EB] p-4 shadow-[0px_1px_3px_0px_rgba(0,0,0,0.08)] space-y-3">
              <div className="flex items-end justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <h1 className="font-display text-lg sm:text-xl font-semibold text-[#202124] leading-snug">
                    Hello, {current.businessName}
                  </h1>
                  <p className="text-sm text-[#6B7280]">
                    Distributor · {current.district}, {current.division}
                  </p>
                  <p className="text-[13px] text-[#6B7280]">
                    Illustrative business data · December 2026
                  </p>
                </div>

                <div className="shrink-0">
                  <select
                    value={reportingPeriod}
                    onChange={(e) => setReportingPeriod(e.target.value as ReportingPeriod)}
                    aria-label="Reporting period"
                    className="min-h-[44px] px-3 rounded-lg bg-[#F7E8ED] text-[13px] font-medium text-[#87102A] focus:outline-none cursor-pointer"
                  >
                    <option value="This month">This month</option>
                    <option value="Last month">Last month</option>
                    <option value="This quarter">This quarter</option>
                    <option value="All time">All time</option>
                  </select>
                </div>
              </div>

              <div
                className={`grid grid-cols-2 ${
                  mobileFramePreview ? '' : 'sm:grid-cols-4'
                } gap-2 pt-3 border-t border-[#F2F4F7]`}
              >
                <div className="p-2.5 rounded-lg bg-[#F8F8F9]">
                  <p className="text-[11px] text-[#6B7280]">Orders Placed</p>
                  <p className="font-display text-base font-bold text-[#202124] tabular-nums">
                    {periodFilteredPOs.length}
                  </p>
                </div>
                <div className="p-2.5 rounded-lg bg-[#F8F8F9]">
                  <p className="text-[11px] text-[#6B7280]">Pending Dealer Orders</p>
                  <p className="font-display text-base font-bold text-[#87102A] tabular-nums">
                    {pendingDealerOrders.length}
                  </p>
                </div>
                <div className="p-2.5 rounded-lg bg-[#F8F8F9]">
                  <p className="text-[11px] text-[#6B7280]">Period Value</p>
                  <p className="font-display text-base font-bold text-[#202124] tabular-nums">
                    {formatBDT(periodOrderValue)}
                  </p>
                </div>
                <div className="p-2.5 rounded-lg bg-[#F8F8F9]">
                  <p className="text-[11px] text-[#6B7280]">Mapped Retailers</p>
                  <p className="font-display text-base font-bold text-[#202124] tabular-nums">
                    {mappedRetailers.length}
                  </p>
                </div>
              </div>
            </div>

            {/* Seasonal Campaign Card (Figma 18:9) */}
            <div className="relative rounded-2xl overflow-hidden border border-[#E5E7EB] bg-[#EAE3DA] shadow-[0px_1px_3px_0px_rgba(0,0,0,0.08)]">
              <img
                src={HALIMA_IMAGES.chargersPowerbank}
                alt="Halima Winter Power Collection"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-right"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#F1ECE5] via-[#F1ECE5]/95 via-60% to-[#F1ECE5]/15" />
              <div className="relative z-10 p-5 space-y-3">
                <p className="text-[11px] font-semibold tracking-wider uppercase text-[#7B1430]">
                  SEASONAL CAMPAIGN
                </p>
                <div className="max-w-[240px] space-y-1.5">
                  <h2 className="font-display text-xl font-semibold text-[#342825] leading-snug">
                    Winter Power Collection.
                  </h2>
                  <p className="text-sm text-[#342825] leading-snug">
                    Everyday reliability.
                    <br />
                    Exceptional performance.
                  </p>
                </div>
                <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSubView('quick_order')}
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
                onClick={() => setSubView('quick_order')}
                className="p-3 rounded-xl bg-white border border-[#E5E7EB] shadow-[0px_1px_3px_0px_rgba(0,0,0,0.08)] hover:border-[#87102A] transition-colors flex flex-col items-center text-center gap-2.5"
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
                onClick={() => setSubView('quick_reorder')}
                className="p-3 rounded-xl bg-white border border-[#E5E7EB] shadow-[0px_1px_3px_0px_rgba(0,0,0,0.08)] hover:border-[#87102A] transition-colors flex flex-col items-center text-center gap-2.5"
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
                onClick={() => setSubView('schemes')}
                className="p-3 rounded-xl bg-white border border-[#E5E7EB] shadow-[0px_1px_3px_0px_rgba(0,0,0,0.08)] hover:border-[#87102A] transition-colors flex flex-col items-center text-center gap-2.5"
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
            <div className="space-y-2.5 pt-1">
              <h3 className="font-display text-lg font-semibold text-[#202124]">Quick actions</h3>
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => setSubView('orders')}
                  className="p-3 rounded-xl bg-white border border-[#E5E7EB] shadow-[0px_1px_3px_0px_rgba(0,0,0,0.08)] hover:border-[#87102A] transition-colors flex flex-col items-center text-center gap-2.5"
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
                    setSubView('dealer_orders');
                  }}
                  className="relative p-3 rounded-xl bg-white border border-[#E5E7EB] shadow-[0px_1px_3px_0px_rgba(0,0,0,0.08)] hover:border-[#87102A] transition-colors flex flex-col items-center text-center gap-2.5"
                >
                  {pendingDealerOrders.length > 0 && (
                    <span className="absolute top-2 right-2 min-w-[20px] h-[20px] px-1 rounded-full bg-[#87102A] text-white text-[10px] font-mono font-bold flex items-center justify-center">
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
                  className="p-3 rounded-xl bg-white border border-[#E5E7EB] shadow-[0px_1px_3px_0px_rgba(0,0,0,0.08)] hover:border-[#87102A] transition-colors flex flex-col items-center text-center gap-2.5"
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

        {/* =================================================================== */}
        {/* SCREEN 3 (17:3): INCOMING DEALER ORDERS SELECTION                   */}
        {/* =================================================================== */}
        {subView === 'dealer_orders' && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-white border border-[#E5E7EB] p-4 sm:p-5 space-y-4">
              <div>
                <h1 className="font-display text-xl font-semibold text-[#202124]">
                  New Dealer Orders
                </h1>
                <p className="text-sm text-[#6B7280] mt-1.5 flex items-start gap-1.5">
                  <Lock className="w-4 h-4 text-[#87102A] shrink-0 mt-0.5" />
                  <span>
                    Eligible mapped-retailer orders · contact details remain masked · prototype sample data.
                  </span>
                </p>
              </div>

              {/* Daily / Weekly Tabs matching Figma 18:64-18:67 (+ toggle back to All) */}
              <div className="space-y-2">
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
                    Showing {frequencyFilter} orders · Tap to show all eligible ({pendingDealerOrders.length})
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

              {/* Eligible Mapped-Retailer Orders List */}
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#202124]">
                    Eligible Orders ({filteredDealerOrders.length})
                  </p>
                  {filteredDealerOrders.length > 0 && (
                    <button
                      type="button"
                      onClick={toggleSelectAllFiltered}
                      className="text-xs font-semibold text-[#87102A] hover:underline"
                    >
                      {filteredDealerOrders.every((o) => selectedOrderIds.includes(o.id))
                        ? 'Deselect All'
                        : 'Select All'}
                    </button>
                  )}
                </div>

                {filteredDealerOrders.length === 0 ? (
                  <div className="p-6 rounded-xl bg-[#F8F8F9] border border-[#E5E7EB] text-center space-y-2">
                    <p className="text-xs font-semibold text-[#202124]">
                      No pending mapped-retailer orders match this filter.
                    </p>
                    <p className="text-[11px] text-[#6B7280]">
                      Reset dates or submit a stock order from the Retailer Portal to {current.distributorId}.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {filteredDealerOrders.map((ord) => {
                      const checked = selectedOrderIds.includes(ord.id);
                      return (
                        <label
                          key={ord.id}
                          className={`block p-3.5 rounded-xl border cursor-pointer transition-colors ${
                            checked
                              ? 'bg-[#F7E8ED]/45 border-[#87102A]'
                              : 'bg-white border-[#E5E7EB] hover:bg-[#F8F8F9]'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleOrderSelected(ord.id)}
                              className="mt-1 w-4 h-4 accent-[#87102A] shrink-0"
                            />
                            <div className="flex-1 min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="text-sm font-semibold text-[#202124] truncate">
                                  {ord.retailerName} – {ord.retailerId}
                                </p>
                                <span className="font-mono text-xs font-bold text-[#87102A] tabular-nums">
                                  {formatBDT(ord.totalValueBDT)}
                                </span>
                              </div>
                              <p className="text-[11px] font-mono text-[#6B7280]">
                                {ord.orderNumber} · {ord.orderDate} · {ord.frequencyBucket} ·{' '}
                                {ord.maskedContact}
                              </p>
                              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-xs text-[#6B7280]">
                                <span>
                                  {ord.items.length} items · {ord.totalQty} pcs
                                </span>
                                <span>{ord.territoryLabel}</span>
                              </div>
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
                      setSubView('order_merge');
                    }}
                    className="w-full min-h-[48px] px-5 rounded-xl bg-[#87102A] hover:bg-[#73091F] disabled:bg-[#9CA3AF] text-white text-sm font-medium transition-colors mt-2"
                  >
                    Merge &amp; Review Selected ({selectedOrdersForMerge.length})
                  </button>
                )}
              </div>
            </div>

            {/* Distributor Footer (Figma 18:92) */}
            <div className="pt-3 border-t border-[#E5E7EB] text-[13px] text-[#6B7280] space-y-1 px-1">
              <p>Halima Group · Distributor App</p>
              <p>
                {current.businessName} · {current.distributorId}
              </p>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* SCREEN 4 (17:4): FINAL MERGED ORDER REVIEW                          */}
        {/* =================================================================== */}
        {subView === 'order_merge' && (
          <div className="rounded-2xl bg-white border border-[#E5E7EB] p-5 space-y-5">
            {confirmedPO ? (
              <div className="py-5 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-[#F0FDF4] text-[#15803D] mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[#15803D]">
                    Consolidated Order Sent to Halima Group
                  </p>
                  <h2 className="font-display text-xl font-bold text-[#202124]">
                    {confirmedPO.poNumber}
                  </h2>
                  <p className="text-xs text-[#6B7280]">
                    {confirmedPO.dealerBreakdown.length} dealer order(s) merged ·{' '}
                    {confirmedPO.totalQty} pcs · {formatBDT(confirmedPO.totalValueBDT)}
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmedPO(null);
                      setSubView('orders');
                    }}
                    className="flex-1 min-h-[46px] px-5 rounded-xl bg-[#87102A] hover:bg-[#73091F] text-white text-xs font-semibold"
                  >
                    View in Order Placed
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmedPO(null);
                      setSubView('home');
                    }}
                    className="flex-1 min-h-[46px] px-5 rounded-xl border border-[#E5E7EB] bg-white text-[#87102A] text-xs font-semibold"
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
                  <p className="text-sm text-[#6B7280] mt-1.5">
                    Eligible mapped-retailer orders · contact details remain masked · prototype sample data.
                  </p>
                </div>

                {/* 4 Consolidated Summary Rows (Figma 18:99-18:109) */}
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
                    <span className="text-base font-semibold text-[#202124] tabular-nums">
                      {formatBDT(mergeSummary.totalValueBDT)}
                    </span>
                  </div>
                </div>

                {/* Selected Date Range (Figma 18:110-18:111) */}
                <div className="space-y-1">
                  <p className="text-sm text-[#6B7280]">Selected Date Range</p>
                  <p className="text-base font-medium text-[#202124]">{appliedRangeLabel}</p>
                </div>

                {/* Consolidated SKU Breakdown */}
                {mergeSummary.consolidatedItems.length > 0 && (
                  <div className="p-3.5 rounded-xl bg-[#F8F8F9] border border-[#E5E7EB] space-y-2">
                    <p className="text-xs font-semibold text-[#202124]">
                      Consolidated SKU Breakdown
                    </p>
                    <div className="divide-y divide-[#E5E7EB]">
                      {mergeSummary.consolidatedItems.map((item) => (
                        <div
                          key={item.sku}
                          className="py-2 flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-medium text-[#202124] truncate">{item.name}</p>
                            <p className="font-mono text-[11px] text-[#6B7280]">{item.sku}</p>
                          </div>
                          <div className="text-right shrink-0 font-mono tabular-nums">
                            <p className="font-semibold text-[#202124]">{item.qty} pcs</p>
                            <p className="text-[11px] text-[#6B7280]">
                              {formatBDT(item.qty * item.unitPriceBDT)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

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
                          className="w-full min-h-[46px] px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#F8F8F9]"
                        >
                          <span className="flex items-center gap-2 text-sm font-semibold text-[#202124] min-w-0">
                            {expanded ? (
                              <ChevronDown className="w-4 h-4 text-[#87102A] shrink-0" />
                            ) : (
                              <ChevronRight className="w-4 h-4 text-[#202124] shrink-0" />
                            )}
                            <span className="truncate">
                              {ord.retailerName} – {ord.retailerId}
                            </span>
                          </span>
                          <span className="text-xs font-mono text-[#6B7280] shrink-0 tabular-nums">
                            {ord.totalQty} pcs
                          </span>
                        </button>

                        {expanded && (
                          <div className="px-4 pb-3.5 pt-2 border-t border-[#F2F4F7] bg-[#F8F8F9] space-y-2 text-xs">
                            <div className="flex flex-wrap justify-between gap-2 text-[11px] font-mono text-[#6B7280]">
                              <span>
                                {ord.orderNumber} · {ord.orderDate}
                              </span>
                              <span>Contact: {ord.maskedContact} (Masked)</span>
                            </div>
                            <div className="divide-y divide-[#E5E7EB]">
                              {ord.items.map((item) => (
                                <div
                                  key={item.sku}
                                  className="py-1.5 flex items-center justify-between gap-2"
                                >
                                  <span className="text-[#202124] truncate">{item.name}</span>
                                  <span className="font-mono text-[#202124] shrink-0 tabular-nums">
                                    {item.qty} × {formatBDT(item.unitPriceBDT)}
                                  </span>
                                </div>
                              ))}
                            </div>
                            <div className="flex items-center justify-between pt-1">
                              <span className="font-semibold text-[#202124]">
                                Subtotal: {formatBDT(ord.totalValueBDT)}
                              </span>
                              <button
                                type="button"
                                onClick={() => toggleOrderSelected(ord.id)}
                                className="text-[11px] font-semibold text-[#87102A] hover:underline"
                              >
                                Remove from merge
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Exact 3 Action Buttons (Figma 18:122-18:127) */}
                <div className="flex flex-col items-start gap-2.5 pt-2">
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
                    onClick={() => setSubView('dealer_orders')}
                    className="min-h-[46px] px-5 rounded-xl bg-white border border-[#E5E7EB] text-[#87102A] text-sm font-medium hover:bg-[#F7E8ED]/40"
                  >
                    Edit Orders
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubView('dealer_orders')}
                    className="min-h-[46px] px-5 rounded-xl bg-white border border-[#E5E7EB] text-[#87102A] text-sm font-medium hover:bg-[#F7E8ED]/40"
                  >
                    Back to Dealer Orders
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* =================================================================== */}
        {/* QUICK ORDER                                                         */}
        {/* =================================================================== */}
        {subView === 'quick_order' && (
          <div className="rounded-2xl bg-white border border-[#E5E7EB] p-4 sm:p-5 space-y-4">
            <div>
              <h1 className="font-display text-lg font-bold text-[#202124]">
                Quick Order · Halima Factory Direct
              </h1>
              <p className="text-xs text-[#6B7280]">
                Select SKU quantities to place a direct purchase order to Halima Group Cumilla Plant.
              </p>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {['All', ...Array.from(new Set(HALIMA_PRODUCTS.map((p) => p.category)))].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setQuickCatFilter(cat)}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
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
                  <div
                    key={p.id}
                    className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={p.image}
                        alt={p.name}
                        referrerPolicy="no-referrer"
                        className="w-14 h-14 rounded-lg object-cover shrink-0 bg-[#F8F8F9]"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#202124] truncate">{p.name}</p>
                        <p className="text-xs font-mono text-[#6B7280]">
                          {p.sku} · {formatBDT(p.unitPriceBDT)} / pc · MOQ {p.minOrderQty}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                      <div className="flex items-center border border-[#E5E7EB] rounded-xl overflow-hidden bg-[#F8F8F9]">
                        <button
                          type="button"
                          onClick={() =>
                            setQuickCart((prev) => ({
                              ...prev,
                              [p.sku]: Math.max(0, (prev[p.sku] || 0) - 5),
                            }))
                          }
                          aria-label={`Decrease ${p.name}`}
                          className="min-h-[38px] min-w-[38px] flex items-center justify-center hover:bg-[#E5E7EB]"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="min-w-[44px] text-center font-mono text-xs font-bold tabular-nums">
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
                          className="min-h-[38px] min-w-[38px] flex items-center justify-center hover:bg-[#E5E7EB]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="font-mono text-xs font-bold text-[#202124] min-w-[78px] text-right tabular-nums">
                        {formatBDT(qty * p.unitPriceBDT)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-4 rounded-xl bg-[#F8F8F9] border border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs">
                <p className="text-[#6B7280]">Estimated Direct Order Total</p>
                <p className="font-display text-lg font-bold text-[#202124] tabular-nums">
                  {HALIMA_PRODUCTS.reduce((sum, p) => sum + (quickCart[p.sku] || 0), 0)} pcs ·{' '}
                  {formatBDT(
                    HALIMA_PRODUCTS.reduce(
                      (sum, p) => sum + (quickCart[p.sku] || 0) * p.unitPriceBDT,
                      0
                    )
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={handlePlaceQuickOrder}
                className="min-h-[46px] px-6 rounded-xl bg-[#87102A] hover:bg-[#73091F] text-white text-xs sm:text-sm font-semibold"
              >
                Submit Order to Halima
              </button>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* QUICK REORDER                                                       */}
        {/* =================================================================== */}
        {subView === 'quick_reorder' && (
          <div className="rounded-2xl bg-white border border-[#E5E7EB] p-4 sm:p-5 space-y-4">
            <div>
              <h1 className="font-display text-lg font-bold text-[#202124]">Quick Reorder</h1>
              <p className="text-xs text-[#6B7280]">
                Repeat any past company purchase order in one tap.
              </p>
            </div>

            {distPOs.length === 0 ? (
              <p className="text-xs text-[#6B7280] py-4">
                No previous purchase orders for {current.businessName} yet.
              </p>
            ) : (
              <div className="space-y-3">
                {distPOs.map((po) => (
                  <div
                    key={po.id}
                    className="p-4 rounded-xl bg-[#F8F8F9] border border-[#E5E7EB] space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="font-mono text-xs font-bold text-[#202124]">{po.poNumber}</p>
                        <p className="text-[11px] text-[#6B7280]">
                          {po.createdAt} · {po.source}
                        </p>
                      </div>
                      <span className="font-mono text-sm font-bold text-[#87102A] tabular-nums">
                        {formatBDT(po.totalValueBDT)}
                      </span>
                    </div>
                    <p className="text-xs text-[#6B7280]">
                      {po.consolidatedItems.map((i) => `${i.sku} (${i.qty})`).join(' · ')}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleReorder(po)}
                      className="min-h-[42px] px-4 rounded-xl bg-[#87102A] hover:bg-[#73091F] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reorder ({po.totalQty} pcs)</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* =================================================================== */}
        {/* OFFERS & SCHEMES                                                    */}
        {/* =================================================================== */}
        {subView === 'schemes' && (
          <div className="rounded-2xl bg-white border border-[#E5E7EB] p-4 sm:p-5 space-y-4">
            <div>
              <h1 className="font-display text-lg font-bold text-[#202124]">
                Offers &amp; Trade Schemes
              </h1>
              <p className="text-xs text-[#6B7280]">
                Illustrative distributor volume slabs &amp; launch schemes (configurable in ERP).
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {TRADE_SCHEMES.map((sch) => (
                <div
                  key={sch.id}
                  className="p-4 rounded-xl bg-[#F8F8F9] border border-[#E5E7EB] flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#F7E8ED] text-[#87102A] text-[11px] font-semibold">
                      <Tag className="w-3 h-3" />
                      {sch.badge}
                    </span>
                    <h3 className="font-display font-bold text-sm text-[#202124]">{sch.title}</h3>
                    <p className="text-xs font-semibold text-[#15803D]">{sch.benefit}</p>
                    <p className="text-xs text-[#6B7280]">{sch.description}</p>
                  </div>
                  <div className="pt-2 border-t border-[#E5E7EB] flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono text-[#6B7280]">
                      MOQ {sch.minQty} pcs
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setQuickCart((prev) => ({
                          ...prev,
                          [sch.featuredSku]: Math.max(prev[sch.featuredSku] || 0, sch.minQty),
                        }));
                        setSubView('quick_order');
                      }}
                      className="min-h-[36px] px-3 rounded-lg bg-[#87102A] text-white text-xs font-semibold"
                    >
                      Apply to Order
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* ORDERS TAB (ORDER PLACED LIST)                                      */}
        {/* =================================================================== */}
        {subView === 'orders' && (
          <div className="space-y-3.5">
            <div className="rounded-2xl bg-white border border-[#E5E7EB] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="font-display text-lg font-bold text-[#202124]">
                  Orders Placed to Halima Group ({distPOs.length})
                </h1>
                <p className="text-xs text-[#6B7280]">
                  Includes merged dealer orders and direct Quick Orders.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSubView('dealer_orders')}
                  className="min-h-[42px] px-4 rounded-xl bg-[#87102A] text-white text-xs font-semibold"
                >
                  Merge Dealer Orders ({pendingDealerOrders.length})
                </button>
                <button
                  type="button"
                  onClick={() => setSubView('quick_order')}
                  className="min-h-[42px] px-4 rounded-xl border border-[#E5E7EB] bg-white text-xs font-semibold text-[#87102A]"
                >
                  + Quick Order
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {distPOs.map((po) => (
                <div
                  key={po.id}
                  className="rounded-2xl bg-white border border-[#E5E7EB] p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-bold text-[#202124]">
                          {po.poNumber}
                        </span>
                        <span className="text-[11px] px-2 py-0.5 rounded bg-[#F7E8ED] text-[#87102A] font-medium">
                          {po.source}
                        </span>
                      </div>
                      <p className="text-xs text-[#6B7280] mt-0.5">
                        {po.createdAt}
                        {po.dateRangeLabel ? ` · Range: ${po.dateRangeLabel}` : ''}
                      </p>
                    </div>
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
                  </div>

                  <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-[#F8F8F9] text-xs">
                    <div>
                      <p className="text-[#6B7280]">SKUs</p>
                      <p className="font-bold text-[#202124] tabular-nums">{po.totalItemsCount}</p>
                    </div>
                    <div>
                      <p className="text-[#6B7280]">Total Qty</p>
                      <p className="font-bold text-[#202124] tabular-nums">{po.totalQty} pcs</p>
                    </div>
                    <div>
                      <p className="text-[#6B7280]">Total Value</p>
                      <p className="font-bold text-[#87102A] tabular-nums">
                        {formatBDT(po.totalValueBDT)}
                      </p>
                    </div>
                  </div>

                  {po.dealerBreakdown.length > 0 && (
                    <p className="text-[11px] text-[#6B7280]">
                      Merged from {po.dealerBreakdown.length} dealer order(s):{' '}
                      {po.dealerBreakdown.map((d) => d.retailerName).join(', ')}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* DEALERS TAB (MAPPED RETAILERS)                                      */}
        {/* =================================================================== */}
        {subView === 'dealers' && (
          <div className="rounded-2xl bg-white border border-[#E5E7EB] overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="font-display font-bold text-base text-[#202124]">
                  Assigned Retailer Network ({mappedRetailers.length})
                </h1>
                <p className="text-xs text-[#6B7280]">
                  Retail outlets automatically routed to your territory
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setInviteCopied(false);
                    setInviteOpen(true);
                  }}
                  className="min-h-[40px] px-3.5 rounded-lg border border-[#E5E7EB] bg-white text-xs font-semibold text-[#87102A]"
                >
                  Invite Dealers
                </button>
                <button
                  type="button"
                  onClick={() => navigate('retailer_apply')}
                  className="min-h-[40px] px-3.5 rounded-lg bg-[#87102A] text-white text-xs font-semibold whitespace-nowrap"
                >
                  + Onboard Retailer
                </button>
              </div>
            </div>

            {mappedRetailers.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#6B7280]">
                No retailers mapped yet to this distributor ID.
              </div>
            ) : (
              <div className="divide-y divide-[#F2F4F7]">
                {mappedRetailers.map((ret) => (
                  <div
                    key={ret.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-lg bg-[#F7E8ED] flex items-center justify-center shrink-0">
                        <Store className="w-4 h-4 text-[#87102A]" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#202124]">{ret.shopName}</p>
                        <p className="text-xs text-[#6B7280]">
                          {ret.ownerName} · {ret.mobile} · {ret.territoryLabel}
                        </p>
                        <p className="text-[11px] text-[#6B7280] mt-0.5">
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
        )}

        {/* =================================================================== */}
        {/* REPORTS TAB                                                         */}
        {/* =================================================================== */}
        {subView === 'reports' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-4 rounded-xl bg-white border border-[#E5E7EB]">
                <p className="text-xs text-[#6B7280]">Total PO Value</p>
                <p className="font-display text-xl font-bold text-[#202124] tabular-nums mt-1">
                  {formatBDT(distPOs.reduce((s, p) => s + p.totalValueBDT, 0))}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-white border border-[#E5E7EB]">
                <p className="text-xs text-[#6B7280]">Merged Orders</p>
                <p className="font-display text-xl font-bold text-[#15803D] tabular-nums mt-1">
                  {
                    dealerOrders.filter(
                      (o) => o.distributorId === current.distributorId && o.status === 'merged'
                    ).length
                  }
                </p>
              </div>
              <div className="p-4 rounded-xl bg-white border border-[#E5E7EB]">
                <p className="text-xs text-[#6B7280]">Sales Team</p>
                <p className="font-display text-xl font-bold text-[#202124] tabular-nums mt-1">
                  {current.salesTeamStrength}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-white border border-[#E5E7EB]">
                <p className="text-xs text-[#6B7280]">Warehouse</p>
                <p className="font-display text-base font-bold text-[#202124] mt-1.5">
                  {current.storageCapacitySqFt}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-[#E5E7EB] p-5 space-y-3">
              <h2 className="font-display font-bold text-base text-[#202124]">
                SKU Volume Mix Across Company Orders
              </h2>
              {HALIMA_PRODUCTS.map((prod) => {
                const totalSkuQty = distPOs.reduce(
                  (acc, po) =>
                    acc +
                    po.consolidatedItems
                      .filter((i) => i.sku === prod.sku)
                      .reduce((s, i) => s + i.qty, 0),
                  0
                );
                const pct = Math.min(100, Math.round((totalSkuQty / 120) * 100));
                return (
                  <div key={prod.id} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-[#202124] truncate">{prod.name}</span>
                      <span className="font-mono tabular-nums text-[#6B7280] shrink-0">
                        {totalSkuQty} pcs
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#F2F4F7] overflow-hidden">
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

        {/* =================================================================== */}
        {/* MORE TAB (HUB PROFILE, CATALOG & ECOSYSTEM LINKS)                   */}
        {/* =================================================================== */}
        {subView === 'more' && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-white border border-[#E5E7EB] p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h1 className="font-display font-bold text-base text-[#202124]">
                  Distributor Hub Profile
                </h1>
                <select
                  value={current.distributorId}
                  onChange={(e) => {
                    setActiveDistributorId(e.target.value);
                    setSubView('home');
                  }}
                  aria-label="Switch demo distributor"
                  className="min-h-[36px] px-2.5 rounded-lg border border-[#E5E7EB] bg-[#F8F8F9] text-xs font-medium text-[#202124]"
                >
                  {approvedList.map((d) => (
                    <option key={d.id} value={d.distributorId}>
                      {d.distributorId} · {d.businessName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#F8F8F9]">
                  <p className="text-[#6B7280]">Territory &amp; Division</p>
                  <p className="font-semibold text-[#202124] mt-0.5">
                    {current.preferredTerritory} ({current.division})
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#F8F8F9]">
                  <p className="text-[#6B7280]">Delivery Fleet</p>
                  <p className="font-semibold text-[#202124] mt-0.5 flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-[#87102A]" />
                    {current.deliveryVehicles}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                className="w-full min-h-[44px] rounded-xl bg-[#87102A] text-white text-xs font-semibold"
              >
                Open Full Halima Group Ecosystem Switcher
              </button>
            </div>

            <div className="rounded-2xl bg-white border border-[#E5E7EB] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-base text-[#202124]">
                  Authorised Product Lineup
                </h2>
                <button
                  type="button"
                  onClick={() => setSubView('quick_order')}
                  className="text-xs font-semibold text-[#87102A]"
                >
                  Open Quick Order →
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {HALIMA_PRODUCTS.slice(0, 3).map((p) => (
                  <div
                    key={p.id}
                    className="p-3 rounded-xl bg-[#F8F8F9] border border-[#E5E7EB] flex items-center gap-3"
                  >
                    <img
                      src={p.image}
                      alt={p.name}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#202124] truncate">{p.name}</p>
                      <p className="text-[11px] text-[#6B7280] font-mono">
                        {p.sku} · {formatBDT(p.unitPriceBDT)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Figma 5-Tab Sticky Bottom Navigation (17:22 / 17:68 / 17:114) */}
      <nav
        aria-label="Distributor Channel OS navigation"
        className={`${
          mobileFramePreview
            ? 'sticky bottom-0 z-20'
            : 'lg:hidden fixed bottom-0 left-0 right-0 z-30'
        } h-[72px] bg-white border-t border-[#E5E7EB] shadow-[0px_-3px_6px_0px_rgba(0,0,0,0.08)] grid grid-cols-5 items-center`}
      >
        {(
          [
            { key: 'home', label: 'Home', icon: Home, target: 'home' as DistSubView },
            { key: 'orders', label: 'Orders', icon: Package, target: 'orders' as DistSubView },
            { key: 'dealers', label: 'Dealers', icon: Store, target: 'dealers' as DistSubView },
            { key: 'reports', label: 'Reports', icon: BarChart3, target: 'reports' as DistSubView },
            { key: 'more', label: 'More', icon: MoreHorizontal, target: 'more' as DistSubView },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = activeNavTab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setConfirmedPO(null);
                setSubView(item.target);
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

      {/* Open More Menu / Halima Ecosystem Drawer */}
      <BottomSheetModal
        open={menuOpen}
        title="Halima Group · Channel OS Menu"
        onClose={() => setMenuOpen(false)}
      >
        <div className="space-y-4">
          <div className="p-3 rounded-xl bg-[#F8F8F9] border border-[#E5E7EB] flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-[#202124]">{current.businessName}</p>
              <p className="text-[11px] font-mono text-[#6B7280]">{current.distributorId}</p>
            </div>
            <button
              type="button"
              onClick={toggleLanguage}
              className="min-h-[36px] px-3 rounded-lg bg-white border border-[#E5E7EB] text-xs font-semibold text-[#202124] inline-flex items-center gap-1.5"
            >
              <Globe className="w-3.5 h-3.5 text-[#87102A]" />
              <span>{language === 'en' ? 'বাংলা' : 'EN'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                navigate('channel_splash');
              }}
              className="min-h-[44px] px-3.5 rounded-xl bg-[#F7E8ED] text-[#87102A] text-xs font-semibold flex items-center gap-2.5"
            >
              <Sparkles className="w-4 h-4" />
              <span>Replay 1st Page (Channel OS Splash)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                navigate('welcome');
              }}
              className="min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#F8F8F9] text-[#202124] text-xs font-semibold flex items-center gap-2.5"
            >
              <Building2 className="w-4 h-4 text-[#87102A]" />
              <span>Halima Ecosystem Overview (All Portals)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setRole('retailer');
                navigate('retailer_portal');
              }}
              className="min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#F8F8F9] text-[#202124] text-xs font-semibold flex items-center gap-2.5"
            >
              <Store className="w-4 h-4 text-[#87102A]" />
              <span>Retailer Portal (Send Stock Orders)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                navigate('distributor_track');
              }}
              className="min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#F8F8F9] text-[#202124] text-xs font-semibold flex items-center gap-2.5"
            >
              <ClipboardList className="w-4 h-4 text-[#87102A]" />
              <span>Distributor Onboarding &amp; Tracking</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setRole('fan');
                navigate('fanclub_portal');
              }}
              className="min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#F8F8F9] text-[#202124] text-xs font-semibold flex items-center gap-2.5"
            >
              <MessageCircle className="w-4 h-4 text-[#15803D]" />
              <span>Halima Fan Club (WhatsApp)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setRole('sales_rep');
                navigate('sales_portal');
              }}
              className="min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#F8F8F9] text-[#202124] text-xs font-semibold flex items-center gap-2.5"
            >
              <UserCheck className="w-4 h-4 text-[#87102A]" />
              <span>Field Sales Representative App</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setRole('super_admin');
                navigate('admin_portal');
              }}
              className="min-h-[44px] px-3.5 rounded-xl bg-[#202124] text-white text-xs font-semibold flex items-center gap-2.5"
            >
              <Shield className="w-4 h-4 text-[#F87171]" />
              <span>Halima Management Console (Approve POs)</span>
            </button>
          </div>
        </div>
      </BottomSheetModal>

      {/* Invite Dealers Modal */}
      <BottomSheetModal
        open={inviteOpen}
        title="Invite Dealers to Your Network"
        onClose={() => setInviteOpen(false)}
      >
        <div className="space-y-4">
          <div className="p-3.5 rounded-xl bg-[#F8F8F9] border border-[#E5E7EB] space-y-1">
            <p className="text-xs text-[#6B7280]">Distributor Referral Code</p>
            <p className="font-mono text-base font-bold text-[#87102A]">{inviteCode}</p>
            <p className="text-xs text-[#6B7280] leading-relaxed pt-1">{inviteMessage}</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(inviteMessage).catch(() => {});
                setInviteCopied(true);
              }}
              className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#202124] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <Copy className="w-4 h-4" />
              <span>{inviteCopied ? 'Invite Copied!' : 'Copy WhatsApp Invite'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setInviteOpen(false);
                navigate('retailer_apply');
              }}
              className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#87102A] text-white text-xs font-semibold"
            >
              Onboard Dealer Now
            </button>
          </div>
        </div>
      </BottomSheetModal>
    </div>
  );
}
