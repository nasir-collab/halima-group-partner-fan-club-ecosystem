import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AuthStage,
  ChannelNotification,
  ChannelRole,
  ChannelStaffMember,
  CompanyPurchaseOrder,
  DealerOrder,
  DealerOrderBreakdown,
  FieldVisit,
  HalimaDealer,
  HalimaDistributor,
  Language,
  OrderLineItem,
  SalesOfficer,
} from '../types/ecosystem';
import {
  INITIAL_COMPANY_POS,
  INITIAL_DEALERS,
  INITIAL_DEALER_ORDERS,
  INITIAL_DISTRIBUTORS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SALES_OFFICERS,
  INITIAL_STAFF_MEMBERS,
  INITIAL_VISITS,
} from '../data/halimaData';

interface ChannelState {
  language: Language;
  authStage: AuthStage;
  role: ChannelRole;
  activeDistributorId: string;
  activeDealerCode: string;
  activeOfficerId: string;
  distributors: HalimaDistributor[];
  dealers: HalimaDealer[];
  dealerOrders: DealerOrder[];
  companyPOs: CompanyPurchaseOrder[];
  salesOfficers: SalesOfficer[];
  visits: FieldVisit[];
  notifications: ChannelNotification[];
  staffMembers: ChannelStaffMember[];
  rewardPoints: number;
  claimedPerks: string[];
}

interface ChannelContextValue extends ChannelState {
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  setAuthStage: (stage: AuthStage) => void;
  enterAsRole: (role: ChannelRole) => void;
  setActiveDistributorId: (id: string) => void;
  setActiveDealerCode: (code: string) => void;
  setActiveOfficerId: (id: string) => void;
  mergeAndSendDealerOrders: (
    distributorId: string,
    dealerOrderIds: string[],
    dateRangeLabel?: string
  ) => CompanyPurchaseOrder | null;
  placeDirectCompanyOrder: (
    distributorId: string,
    items: OrderLineItem[],
    source: 'Quick Order' | 'Quick Reorder'
  ) => CompanyPurchaseOrder | null;
  submitDealerOrder: (dealerCode: string, items: OrderLineItem[]) => DealerOrder | null;
  inviteDealer: (
    distributorId: string,
    payload: { shopName: string; ownerName: string; mobile: string; city: string }
  ) => HalimaDealer;
  updateCompanyPOStatus: (poId: string, status: CompanyPurchaseOrder['status']) => void;
  logFieldVisit: (visit: Omit<FieldVisit, 'id' | 'visitDate'>) => void;
  addStaffMember: (payload: Omit<ChannelStaffMember, 'id' | 'active'>) => void;
  toggleStaffActive: (staffId: string) => void;
  claimRewardPerk: (title: string, cost: number) => boolean;
  markAllNotificationsRead: () => void;
  resetDemoData: () => void;
}

const STORAGE_KEY = 'halima_channel_os_v1';

const DEFAULT_STATE: ChannelState = {
  language: 'en',
  authStage: 'splash',
  role: 'distributor',
  activeDistributorId: 'HL-D-78231',
  activeDealerCode: 'D-3245',
  activeOfficerId: 'REP-01',
  distributors: INITIAL_DISTRIBUTORS,
  dealers: INITIAL_DEALERS,
  dealerOrders: INITIAL_DEALER_ORDERS,
  companyPOs: INITIAL_COMPANY_POS,
  salesOfficers: INITIAL_SALES_OFFICERS,
  visits: INITIAL_VISITS,
  notifications: INITIAL_NOTIFICATIONS,
  staffMembers: INITIAL_STAFF_MEMBERS,
  rewardPoints: 860,
  claimedPerks: [],
};

const ChannelContext = createContext<ChannelContextValue | null>(null);

function formatNow() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}`;
}

function maskBdPhone(raw: string) {
  const digits = raw.replace(/\D/g, '');
  const lastTwo = digits.slice(-2) || '00';
  const prefix = digits.startsWith('880') ? digits.slice(3, 5) : digits.slice(1, 3) || '17';
  return `+880 ${prefix}XX-XXXX${lastTwo}`;
}

function uniqueCode(existing: Set<string>, prefix: string, min: number, span: number) {
  for (let i = 0; i < 40; i++) {
    const candidate = `${prefix}${Math.floor(min + Math.random() * span)}`;
    if (!existing.has(candidate)) return candidate;
  }
  return `${prefix}${Date.now().toString().slice(-4)}`;
}

export function ChannelProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ChannelState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return {
            ...DEFAULT_STATE,
            ...parsed,
            distributors: Array.isArray(parsed.distributors)
              ? parsed.distributors
              : DEFAULT_STATE.distributors,
            dealers: Array.isArray(parsed.dealers) ? parsed.dealers : DEFAULT_STATE.dealers,
            dealerOrders: Array.isArray(parsed.dealerOrders)
              ? parsed.dealerOrders
              : DEFAULT_STATE.dealerOrders,
            companyPOs: Array.isArray(parsed.companyPOs)
              ? parsed.companyPOs
              : DEFAULT_STATE.companyPOs,
            visits: Array.isArray(parsed.visits) ? parsed.visits : DEFAULT_STATE.visits,
            notifications: Array.isArray(parsed.notifications)
              ? parsed.notifications
              : DEFAULT_STATE.notifications,
            staffMembers: Array.isArray(parsed.staffMembers)
              ? parsed.staffMembers
              : DEFAULT_STATE.staffMembers,
            rewardPoints:
              typeof parsed.rewardPoints === 'number'
                ? parsed.rewardPoints
                : DEFAULT_STATE.rewardPoints,
            claimedPerks: Array.isArray(parsed.claimedPerks)
              ? parsed.claimedPerks
              : DEFAULT_STATE.claimedPerks,
          };
        }
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_STATE;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const setLanguage = (language: Language) => setState((s) => ({ ...s, language }));
  const toggleLanguage = () =>
    setState((s) => ({ ...s, language: s.language === 'en' ? 'bn' : 'en' }));
  const setAuthStage = (authStage: AuthStage) => setState((s) => ({ ...s, authStage }));

  const enterAsRole = (role: ChannelRole) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setState((s) => ({ ...s, role, authStage: 'authenticated' }));
  };

  const setActiveDistributorId = (activeDistributorId: string) =>
    setState((s) => ({ ...s, activeDistributorId }));
  const setActiveDealerCode = (activeDealerCode: string) =>
    setState((s) => ({ ...s, activeDealerCode }));
  const setActiveOfficerId = (activeOfficerId: string) =>
    setState((s) => ({ ...s, activeOfficerId }));

  const mergeAndSendDealerOrders: ChannelContextValue['mergeAndSendDealerOrders'] = (
    distributorId,
    dealerOrderIds,
    dateRangeLabel
  ) => {
    const selected = state.dealerOrders.filter(
      (o) =>
        o.distributorId === distributorId &&
        dealerOrderIds.includes(o.id) &&
        o.status === 'pending_review'
    );
    if (selected.length === 0) return null;

    const skuMap = new Map<string, OrderLineItem>();
    const dealerBreakdown: DealerOrderBreakdown[] = [];

    for (const order of selected) {
      dealerBreakdown.push({
        dealerOrderId: order.id,
        orderNumber: order.orderNumber,
        dealerCode: order.dealerCode,
        dealerName: order.dealerName,
        maskedContact: order.maskedContact,
        orderDate: order.orderDate,
        items: order.items,
        totalQty: order.totalQty,
        totalValueBDT: order.totalValueBDT,
      });

      for (const item of order.items) {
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
    const existingPOs = new Set(state.companyPOs.map((p) => p.poNumber));
    const poNumber = uniqueCode(existingPOs, 'PO-HAL-2612-', 10, 89);

    const newPO: CompanyPurchaseOrder = {
      id: `po-${Date.now()}`,
      poNumber,
      distributorId,
      source: 'Merged Dealer Orders',
      createdAt: formatNow(),
      dateRangeLabel: dateRangeLabel || 'All eligible dates',
      includedDealerOrderIds: selected.map((o) => o.id),
      dealerBreakdown,
      consolidatedItems,
      totalItemsCount: consolidatedItems.length,
      totalQty,
      totalValueBDT,
      status: 'Submitted to Halima',
    };

    const dist = state.distributors.find((d) => d.distributorId === distributorId);
    const notif: ChannelNotification = {
      id: `not-${Date.now()}`,
      timestamp: 'Just now',
      title: `Merged Order Sent · ${poNumber}`,
      message: `${dist?.businessName || distributorId} consolidated ${selected.length} dealer order(s) (${totalQty} pcs · ৳${totalValueBDT.toLocaleString('en-IN')}) to Halima Brands.`,
      read: false,
    };

    setState((s) => ({
      ...s,
      dealerOrders: s.dealerOrders.map((o) =>
        selected.some((sel) => sel.id === o.id)
          ? { ...o, status: 'merged' as const, mergedPoNumber: poNumber }
          : o
      ),
      companyPOs: [newPO, ...s.companyPOs],
      notifications: [notif, ...s.notifications],
    }));

    return newPO;
  };

  const placeDirectCompanyOrder: ChannelContextValue['placeDirectCompanyOrder'] = (
    distributorId,
    items,
    source
  ) => {
    const valid = items.filter((i) => i.qty > 0);
    if (valid.length === 0) return null;

    const totalQty = valid.reduce((sum, i) => sum + i.qty, 0);
    const totalValueBDT = valid.reduce((sum, i) => sum + i.qty * i.unitPriceBDT, 0);
    const existingPOs = new Set(state.companyPOs.map((p) => p.poNumber));
    const poNumber = uniqueCode(existingPOs, 'PO-HAL-2612-', 10, 89);

    const newPO: CompanyPurchaseOrder = {
      id: `po-${Date.now()}`,
      poNumber,
      distributorId,
      source,
      createdAt: formatNow(),
      includedDealerOrderIds: [],
      dealerBreakdown: [],
      consolidatedItems: valid,
      totalItemsCount: valid.length,
      totalQty,
      totalValueBDT,
      status: 'Submitted to Halima',
    };

    const dist = state.distributors.find((d) => d.distributorId === distributorId);
    const notif: ChannelNotification = {
      id: `not-${Date.now()}`,
      timestamp: 'Just now',
      title: `${source} Placed · ${poNumber}`,
      message: `${dist?.businessName || distributorId} submitted ${totalQty} pcs (৳${totalValueBDT.toLocaleString('en-IN')}) to Halima Brands.`,
      read: false,
    };

    setState((s) => ({
      ...s,
      companyPOs: [newPO, ...s.companyPOs],
      notifications: [notif, ...s.notifications],
    }));

    return newPO;
  };

  const submitDealerOrder: ChannelContextValue['submitDealerOrder'] = (dealerCode, items) => {
    const valid = items.filter((i) => i.qty > 0);
    const dealer = state.dealers.find((d) => d.dealerCode === dealerCode);
    if (!dealer || valid.length === 0) return null;

    const totalQty = valid.reduce((sum, i) => sum + i.qty, 0);
    const totalValueBDT = valid.reduce((sum, i) => sum + i.qty * i.unitPriceBDT, 0);
    const existingNums = new Set(state.dealerOrders.map((o) => o.orderNumber));
    const orderNumber = uniqueCode(existingNums, 'DORD-261218-', 10, 89);

    const newOrder: DealerOrder = {
      id: `dord-${Date.now()}`,
      orderNumber,
      distributorId: dealer.distributorId,
      dealerCode: dealer.dealerCode,
      dealerName: dealer.shopName,
      maskedContact: dealer.maskedContact,
      city: dealer.city,
      orderDate: formatNow().split(' ')[0],
      frequencyBucket: 'Daily',
      items: valid,
      totalQty,
      totalValueBDT,
      status: 'pending_review',
    };

    const notif: ChannelNotification = {
      id: `not-${Date.now()}`,
      timestamp: 'Just now',
      title: `New Dealer Order · ${orderNumber}`,
      message: `${dealer.shopName} (${dealer.dealerCode}) submitted ${totalQty} pcs for distributor review.`,
      read: false,
    };

    setState((s) => ({
      ...s,
      dealerOrders: [newOrder, ...s.dealerOrders],
      notifications: [notif, ...s.notifications],
    }));

    return newOrder;
  };

  const inviteDealer: ChannelContextValue['inviteDealer'] = (distributorId, payload) => {
    const existingCodes = new Set(state.dealers.map((d) => d.dealerCode));
    const dealerCode = uniqueCode(existingCodes, 'D-', 3500, 490);
    const created: HalimaDealer = {
      id: `dlr-${Date.now()}`,
      dealerCode,
      shopName: payload.shopName,
      ownerName: payload.ownerName,
      mobile: payload.mobile,
      maskedContact: maskBdPhone(payload.mobile),
      city: payload.city,
      distributorId,
      categoryFocus: 'Halima Brands Full Lineup',
      status: 'Invited',
    };
    const notif: ChannelNotification = {
      id: `not-${Date.now()}`,
      timestamp: 'Just now',
      title: `Dealer Invited · ${dealerCode}`,
      message: `${payload.shopName} (${payload.city}) added to your dealer network.`,
      read: false,
    };
    setState((s) => ({
      ...s,
      dealers: [created, ...s.dealers],
      notifications: [notif, ...s.notifications],
    }));
    return created;
  };

  const updateCompanyPOStatus: ChannelContextValue['updateCompanyPOStatus'] = (poId, status) => {
    setState((s) => ({
      ...s,
      companyPOs: s.companyPOs.map((po) =>
        po.id === poId || po.poNumber === poId ? { ...po, status } : po
      ),
    }));
  };

  const logFieldVisit: ChannelContextValue['logFieldVisit'] = (visit) => {
    const created: FieldVisit = {
      ...visit,
      id: `vis-${Date.now()}`,
      visitDate: formatNow(),
    };
    setState((s) => ({
      ...s,
      visits: [created, ...s.visits],
    }));
  };

  const addStaffMember: ChannelContextValue['addStaffMember'] = (payload) => {
    const created: ChannelStaffMember = {
      ...payload,
      id: `stf-${Date.now()}`,
      active: true,
    };
    setState((s) => ({
      ...s,
      staffMembers: [created, ...s.staffMembers],
    }));
  };

  const toggleStaffActive: ChannelContextValue['toggleStaffActive'] = (staffId) => {
    setState((s) => ({
      ...s,
      staffMembers: s.staffMembers.map((st) =>
        st.id === staffId ? { ...st, active: !st.active } : st
      ),
    }));
  };

  const claimRewardPerk: ChannelContextValue['claimRewardPerk'] = (title, cost) => {
    if (cost <= 0 || state.rewardPoints < cost) return false;
    setState((s) => {
      if (s.rewardPoints < cost) return s;
      return {
        ...s,
        rewardPoints: s.rewardPoints - cost,
        claimedPerks: [title, ...s.claimedPerks],
        notifications: [
          {
            id: `not-${Date.now()}`,
            timestamp: 'Just now',
            title: `Reward Claimed · ${title}`,
            message: `${cost} Channel OS points redeemed (illustrative demo).`,
            read: false,
          },
          ...s.notifications,
        ],
      };
    });
    return true;
  };

  const markAllNotificationsRead = () => {
    setState((s) => ({
      ...s,
      notifications: s.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const resetDemoData = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    setState(DEFAULT_STATE);
  };

  return (
    <ChannelContext.Provider
      value={{
        ...state,
        setLanguage,
        toggleLanguage,
        setAuthStage,
        enterAsRole,
        setActiveDistributorId,
        setActiveDealerCode,
        setActiveOfficerId,
        mergeAndSendDealerOrders,
        placeDirectCompanyOrder,
        submitDealerOrder,
        inviteDealer,
        updateCompanyPOStatus,
        logFieldVisit,
        addStaffMember,
        toggleStaffActive,
        claimRewardPerk,
        markAllNotificationsRead,
        resetDemoData,
      }}
    >
      {children}
    </ChannelContext.Provider>
  );
}

export function useChannel() {
  const ctx = useContext(ChannelContext);
  if (!ctx) throw new Error('useChannel must be used inside ChannelProvider');
  return ctx;
}
