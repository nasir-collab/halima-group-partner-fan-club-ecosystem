import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AppRoute,
  DealerOrder,
  DealerOrderBreakdown,
  DistributorApplication,
  DistributorCompanyOrder,
  DistributorStage,
  FanClubMember,
  Language,
  MarketVisitRecord,
  NotificationEvent,
  OrderLineItem,
  RetailerApplication,
  RetailerStatus,
  SalesRepProfile,
  UserRole,
  WhatsAppMessage,
} from '../types/ecosystem';
import {
  INITIAL_DEALER_ORDERS,
  INITIAL_DISTRIBUTORS,
  INITIAL_DISTRIBUTOR_POS,
  INITIAL_FAN_MEMBERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_RETAILERS,
  INITIAL_SALES_REPS,
  INITIAL_VISITS,
  INITIAL_WHATSAPP_MESSAGES,
} from '../data/seedData';

interface EcosystemState {
  language: Language;
  route: AppRoute;
  role: UserRole;
  mobileFramePreview: boolean;
  distributors: DistributorApplication[];
  retailers: RetailerApplication[];
  fanMembers: FanClubMember[];
  salesReps: SalesRepProfile[];
  visits: MarketVisitRecord[];
  whatsappMessages: WhatsAppMessage[];
  notifications: NotificationEvent[];
  dealerOrders: DealerOrder[];
  distributorPOs: DistributorCompanyOrder[];
  activeDistributorId: string;
  activeRetailerId: string;
  activeFanId: string;
  activeRepId: string;
  lastCreatedDistributorRef: string | null;
  lastCreatedRetailerRef: string | null;
}

interface EcosystemContextValue extends EcosystemState {
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  navigate: (route: AppRoute) => void;
  setRole: (role: UserRole) => void;
  setMobileFramePreview: (enabled: boolean) => void;
  setActiveDistributorId: (id: string) => void;
  setActiveRetailerId: (id: string) => void;
  setActiveFanId: (id: string) => void;
  setActiveRepId: (id: string) => void;
  submitDistributorApplication: (
    payload: Omit<
      DistributorApplication,
      | 'id'
      | 'referenceNumber'
      | 'stage'
      | 'submittedAt'
      | 'assignedRepId'
      | 'outstandingDocs'
      | 'verificationRemarks'
      | 'nextAction'
      | 'timeline'
    >
  ) => DistributorApplication;
  updateDistributorStage: (
    appId: string,
    newStage: DistributorStage,
    remarks: string,
    actor?: string,
    regionalManager?: string
  ) => void;
  submitRetailerApplication: (
    payload: Omit<
      RetailerApplication,
      'id' | 'referenceNumber' | 'status' | 'submittedAt' | 'verificationRemarks'
    >
  ) => RetailerApplication;
  updateRetailerStatus: (
    retailerAppId: string,
    newStatus: RetailerStatus,
    distributorId?: string,
    remarks?: string
  ) => void;
  registerFanMember: (
    payload: Omit<
      FanClubMember,
      | 'id'
      | 'memberId'
      | 'tier'
      | 'points'
      | 'joinedAt'
      | 'notificationsEnabled'
      | 'pointsHistory'
      | 'redeemedRewards'
      | 'scratchClaimed'
      | 'completedChallenge'
    >
  ) => FanClubMember;
  awardFanPoints: (memberId: string, activity: string, points: number, extra?: Partial<FanClubMember>) => void;
  redeemFanReward: (memberId: string, rewardTitle: string, cost: number) => boolean;
  updateFanPreferences: (
    memberId: string,
    prefs: Partial<FanClubMember['notificationsEnabled']>,
    whatsappConsent?: boolean
  ) => void;
  sendSimulatedWhatsApp: (msg: Omit<WhatsAppMessage, 'id' | 'timestamp' | 'status'>) => void;
  addMarketVisit: (visit: Omit<MarketVisitRecord, 'id' | 'visitTime'>) => void;
  mergeAndSendDealerOrders: (
    distributorId: string,
    dealerOrderIds: string[],
    dateRangeLabel?: string
  ) => DistributorCompanyOrder | null;
  placeDistributorDirectOrder: (
    distributorId: string,
    items: OrderLineItem[],
    source: 'Quick Order' | 'Quick Reorder'
  ) => DistributorCompanyOrder | null;
  submitRetailerOrderToDistributor: (
    retailerIdOrRef: string,
    items: OrderLineItem[]
  ) => DealerOrder | null;
  updateCompanyOrderStatus: (
    poId: string,
    status: DistributorCompanyOrder['status']
  ) => void;
  markNotificationsRead: () => void;
  resetDemoData: () => void;
}

const STORAGE_KEY = 'halima_ecosystem_proto_v2';

const DEFAULT_STATE: EcosystemState = {
  language: 'en',
  route: 'channel_splash',
  role: 'distributor',
  mobileFramePreview: false,
  distributors: INITIAL_DISTRIBUTORS,
  retailers: INITIAL_RETAILERS,
  fanMembers: INITIAL_FAN_MEMBERS,
  salesReps: INITIAL_SALES_REPS,
  visits: INITIAL_VISITS,
  whatsappMessages: INITIAL_WHATSAPP_MESSAGES,
  notifications: INITIAL_NOTIFICATIONS,
  dealerOrders: INITIAL_DEALER_ORDERS,
  distributorPOs: INITIAL_DISTRIBUTOR_POS,
  activeDistributorId: 'HAL-DIST-0104',
  activeRetailerId: 'HAL-RET-2041',
  activeFanId: 'HAL-FAN-8821',
  activeRepId: 'REP-01',
  lastCreatedDistributorRef: 'APP-HAL-260127',
  lastCreatedRetailerRef: 'RET-HAL-2041',
};

const EcosystemContext = createContext<EcosystemContextValue | null>(null);

function formatNow() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(
    now.getHours()
  ).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

function safeUniqueNumber(existing: Set<string>, prefix: string, min: number, span: number) {
  for (let i = 0; i < 50; i++) {
    const code = Math.floor(min + Math.random() * span);
    const candidate = `${prefix}${code}`;
    if (!existing.has(candidate)) return candidate;
  }
  return `${prefix}${Date.now().toString().slice(-6)}`;
}

export function EcosystemProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<EcosystemState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return {
            ...DEFAULT_STATE,
            ...parsed,
            distributors: Array.isArray(parsed.distributors) ? parsed.distributors : DEFAULT_STATE.distributors,
            retailers: Array.isArray(parsed.retailers) ? parsed.retailers : DEFAULT_STATE.retailers,
            fanMembers: Array.isArray(parsed.fanMembers) ? parsed.fanMembers : DEFAULT_STATE.fanMembers,
            salesReps: Array.isArray(parsed.salesReps) ? parsed.salesReps : DEFAULT_STATE.salesReps,
            visits: Array.isArray(parsed.visits) ? parsed.visits : DEFAULT_STATE.visits,
            whatsappMessages: Array.isArray(parsed.whatsappMessages)
              ? parsed.whatsappMessages
              : DEFAULT_STATE.whatsappMessages,
            notifications: Array.isArray(parsed.notifications)
              ? parsed.notifications
              : DEFAULT_STATE.notifications,
            dealerOrders: Array.isArray(parsed.dealerOrders)
              ? parsed.dealerOrders
              : DEFAULT_STATE.dealerOrders,
            distributorPOs: Array.isArray(parsed.distributorPOs)
              ? parsed.distributorPOs
              : DEFAULT_STATE.distributorPOs,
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
  const toggleLanguage = () => setState((s) => ({ ...s, language: s.language === 'en' ? 'bn' : 'en' }));
  const navigate = (route: AppRoute) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const innerScroll = document.querySelector('[data-scroll-container]');
    if (innerScroll) {
      innerScroll.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setState((s) => ({ ...s, route }));
  };
  const setRole = (role: UserRole) => setState((s) => ({ ...s, role }));
  const setMobileFramePreview = (mobileFramePreview: boolean) => setState((s) => ({ ...s, mobileFramePreview }));
  const setActiveDistributorId = (activeDistributorId: string) => setState((s) => ({ ...s, activeDistributorId }));
  const setActiveRetailerId = (activeRetailerId: string) => setState((s) => ({ ...s, activeRetailerId }));
  const setActiveFanId = (activeFanId: string) => setState((s) => ({ ...s, activeFanId }));
  const setActiveRepId = (activeRepId: string) => setState((s) => ({ ...s, activeRepId }));

  const submitDistributorApplication: EcosystemContextValue['submitDistributorApplication'] = (payload) => {
    const existingRefs = new Set(state.distributors.map((d) => d.referenceNumber));
    const referenceNumber = safeUniqueNumber(existingRefs, 'APP-HAL-', 260200, 700);
    const matchingRep =
      state.salesReps.find((r) => r.division === payload.division) || state.salesReps[0];
    const nowStr = formatNow();
    const docTypes = payload.documents.map((d) => d.docType);
    const requiredDocs = ['Trade Licence', 'National ID (NID)', 'Owner Photograph'] as const;
    const outstandingDocs = requiredDocs.filter((req) => !docTypes.includes(req));

    const newApp: DistributorApplication = {
      ...payload,
      id: `dist-${Date.now()}`,
      referenceNumber,
      stage: 'submitted',
      submittedAt: nowStr,
      assignedRepId: matchingRep.id,
      assignedRegionalManager: 'Nurul Amin (Regional Sales Manager)',
      outstandingDocs,
      verificationRemarks:
        outstandingDocs.length > 0
          ? `Application received. Pending ${outstandingDocs.join(', ')} verification.`
          : 'All primary documents received. Queued for compliance screening.',
      nextAction: 'Compliance review & initial verification call within 24 working hours',
      timeline: [
        {
          id: `tl-${Date.now()}`,
          timestamp: nowStr,
          title: 'Application Submitted',
          actor: payload.ownerName,
          note: `Reference ${referenceNumber} generated`,
        },
      ],
    };

    const newNotif: NotificationEvent = {
      id: `not-${Date.now()}`,
      timestamp: 'Just now',
      channel: 'WhatsApp',
      audience: 'Distributor',
      title: `Application Received · ${referenceNumber}`,
      message: `${payload.businessName} (${payload.district}) submitted for Halima Group distributorship.`,
      read: false,
    };

    setState((s) => ({
      ...s,
      distributors: [newApp, ...s.distributors],
      notifications: [newNotif, ...s.notifications],
      lastCreatedDistributorRef: referenceNumber,
    }));

    return newApp;
  };

  const updateDistributorStage: EcosystemContextValue['updateDistributorStage'] = (
    appId,
    newStage,
    remarks,
    actor = 'Management Console',
    regionalManager
  ) => {
    const nowStr = formatNow();

    setState((s) => {
      const existingDistIds = new Set(
        s.distributors.map((d) => d.distributorId).filter((id): id is string => Boolean(id))
      );
      let matchedApp: DistributorApplication | undefined;

      const updated = s.distributors.map((app) => {
        if (app.id !== appId && app.referenceNumber !== appId) return app;
        let distributorId = app.distributorId;
        if (newStage === 'approved' && !distributorId) {
          distributorId = safeUniqueNumber(existingDistIds, 'HAL-DIST-0', 125, 850);
          existingDistIds.add(distributorId);
        }

        const stageLabelMap: Record<DistributorStage, string> = {
          submitted: 'Application Submitted',
          under_verification: 'Moved to Under Verification',
          field_visit: 'Field Visit / Assessment Scheduled',
          management_approval: 'Forwarded for Management Approval',
          approved: `Approved · Distributor ID ${distributorId} Generated`,
          rejected: 'Application Rejected',
          changes_requested: 'Changes / Documents Requested',
        };

        const nextActionMap: Record<DistributorStage, string> = {
          submitted: 'Compliance screening',
          under_verification: 'Document & trade licence verification',
          field_visit: 'On-site warehouse & vehicle inspection by Territory Rep',
          management_approval: 'Final Sales Head sign-off',
          approved: 'Active Partner · Ready for Retailer Mapping',
          rejected: 'Review rejection remarks with Regional Manager',
          changes_requested: 'Upload requested clarification documents',
        };

        const updatedApp: DistributorApplication = {
          ...app,
          stage: newStage,
          distributorId,
          assignedRegionalManager: regionalManager || app.assignedRegionalManager,
          verificationRemarks: remarks,
          nextAction: nextActionMap[newStage],
          outstandingDocs: newStage === 'approved' ? [] : app.outstandingDocs,
          timeline: [
            ...app.timeline,
            {
              id: `tl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              timestamp: nowStr,
              title: stageLabelMap[newStage],
              actor,
              note: remarks,
            },
          ],
        };
        matchedApp = updatedApp;
        return updatedApp;
      });

      if (!matchedApp) return s;

      const notif: NotificationEvent = {
        id: `not-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: 'Just now',
        channel: 'WhatsApp',
        audience: 'Distributor',
        title:
          newStage === 'approved'
            ? `Congratulations! Distributor ID ${matchedApp.distributorId}`
            : `Application Status Updated (${newStage.replace(/_/g, ' ')})`,
        message: `${matchedApp.businessName}: ${remarks}`,
        read: false,
      };

      return {
        ...s,
        distributors: updated,
        notifications: [notif, ...s.notifications],
        activeDistributorId:
          newStage === 'approved' && matchedApp.distributorId
            ? matchedApp.distributorId
            : s.activeDistributorId,
      };
    });
  };

  const submitRetailerApplication: EcosystemContextValue['submitRetailerApplication'] = (payload) => {
    const existingRefs = new Set(state.retailers.map((r) => r.referenceNumber));
    const referenceNumber = safeUniqueNumber(existingRefs, 'RET-HAL-', 2060, 7800);
    const newRetailer: RetailerApplication = {
      ...payload,
      id: `ret-${Date.now()}`,
      referenceNumber,
      status: 'submitted',
      submittedAt: formatNow().split(' ')[0],
      verificationRemarks: payload.assignedDistributorId
        ? `Mapped request sent to distributor ${payload.assignedDistributorId} & Territory Rep.`
        : 'Territory distributor assignment requested from Halima Sales Office.',
    };

    const notif: NotificationEvent = {
      id: `not-${Date.now()}`,
      timestamp: 'Just now',
      channel: 'SMS',
      audience: 'Retailer',
      title: `Retailer Registered · ${referenceNumber}`,
      message: `${payload.shopName} (${payload.upazila}, ${payload.district}) submitted for verification.`,
      read: false,
    };

    setState((s) => ({
      ...s,
      retailers: [newRetailer, ...s.retailers],
      notifications: [notif, ...s.notifications],
      lastCreatedRetailerRef: referenceNumber,
    }));

    return newRetailer;
  };

  const updateRetailerStatus: EcosystemContextValue['updateRetailerStatus'] = (
    retailerAppId,
    newStatus,
    distributorId,
    remarks
  ) => {
    setState((s) => {
      const existingRetIds = new Set(
        s.retailers.map((r) => r.retailerId).filter((id): id is string => Boolean(id))
      );
      let matchedRetailer: RetailerApplication | undefined;

      const updated = s.retailers.map((r) => {
        if (r.id !== retailerAppId && r.referenceNumber !== retailerAppId) return r;
        let retailerId = r.retailerId;
        if (newStatus === 'approved' && !retailerId) {
          retailerId = safeUniqueNumber(existingRetIds, 'HAL-RET-', 2100, 7800);
          existingRetIds.add(retailerId);
        }

        const nextRetailer: RetailerApplication = {
          ...r,
          status: newStatus,
          retailerId,
          assignedDistributorId: distributorId || r.assignedDistributorId,
          distributorAssignmentRequested: distributorId ? false : r.distributorAssignmentRequested,
          verificationRemarks:
            remarks ||
            (newStatus === 'approved'
              ? `Approved & linked to distributor ${distributorId || r.assignedDistributorId || 'Regional Hub'}.`
              : newStatus === 'rejected'
              ? 'Application declined during verification.'
              : r.verificationRemarks),
        };
        matchedRetailer = nextRetailer;
        return nextRetailer;
      });

      if (!matchedRetailer) return s;

      const notif: NotificationEvent = {
        id: `not-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: 'Just now',
        channel: 'WhatsApp',
        audience: 'Retailer',
        title:
          newStatus === 'approved'
            ? `Retailer Approved · ${matchedRetailer.retailerId}`
            : `Retailer Status: ${newStatus.replace(/_/g, ' ')}`,
        message: `${matchedRetailer.shopName} updated in Halima Partner Network.`,
        read: false,
      };

      return {
        ...s,
        retailers: updated,
        notifications: [notif, ...s.notifications],
        activeRetailerId:
          newStatus === 'approved' && matchedRetailer.retailerId
            ? matchedRetailer.retailerId
            : s.activeRetailerId,
      };
    });
  };

  const registerFanMember: EcosystemContextValue['registerFanMember'] = (payload) => {
    const existingMemberIds = new Set(state.fanMembers.map((f) => f.memberId));
    const memberId = safeUniqueNumber(existingMemberIds, 'HAL-FAN-', 8850, 1100);
    const today = formatNow().split(' ')[0];
    const newFan: FanClubMember = {
      ...payload,
      id: `fan-${Date.now()}`,
      memberId,
      tier: 'Silver',
      points: 200,
      joinedAt: today,
      notificationsEnabled: { launches: true, promotions: true, rewards: true, support: true },
      pointsHistory: [
        {
          id: `pt-${Date.now()}`,
          date: today,
          activity: 'Welcome Bonus (Meta WhatsApp Opt-In)',
          points: 200,
          type: 'earned',
        },
      ],
      redeemedRewards: [],
      scratchClaimed: false,
      completedChallenge: false,
    };

    const welcomeWa: WhatsAppMessage = {
      id: `wa-${Date.now()}`,
      direction: 'outbound',
      templateName: 'halima_fanclub_welcome_v1',
      category: 'Welcome',
      text: `Assalamu Alaikum ${payload.fullName}! Welcome to the Halima Fan Club. Your Membership ID is ${memberId}. You earned 200 illustrative welcome points. Reply STOP anytime to unsubscribe.`,
      timestamp: 'Just now',
      status: 'delivered',
    };

    const notif: NotificationEvent = {
      id: `not-${Date.now()}`,
      timestamp: 'Just now',
      channel: 'WhatsApp',
      audience: 'Fan Club',
      title: `Welcome Template Sent · ${memberId}`,
      message: `${payload.fullName} opted in via official Meta WhatsApp Business Platform simulation.`,
      read: false,
    };

    setState((s) => ({
      ...s,
      fanMembers: [newFan, ...s.fanMembers],
      activeFanId: memberId,
      whatsappMessages: [...s.whatsappMessages, welcomeWa],
      notifications: [notif, ...s.notifications],
    }));

    return newFan;
  };

  const awardFanPoints: EcosystemContextValue['awardFanPoints'] = (memberId, activity, points, extra) => {
    const today = formatNow().split(' ')[0];
    setState((s) => {
      let targetOptedIn = false;
      const updated = s.fanMembers.map((m) => {
        if (m.memberId !== memberId) return m;
        targetOptedIn = m.whatsappConsent && m.notificationsEnabled.rewards;
        const newPts = m.points + points;
        const newTier: FanClubMember['tier'] =
          newPts >= 1000 ? 'Platinum' : newPts >= 500 ? 'Gold' : 'Silver';
        return {
          ...m,
          ...extra,
          points: newPts,
          tier: newTier,
          pointsHistory: [
            {
              id: `pt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              date: today,
              activity,
              points,
              type: 'earned' as const,
            },
            ...m.pointsHistory,
          ],
        };
      });

      const waAlert: WhatsAppMessage = {
        id: `wa-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        direction: 'outbound',
        templateName: 'halima_reward_credit_alert',
        category: 'Reward',
        text: `Halima Fan Club Update: +${points} illustrative points credited for "${activity}".`,
        timestamp: 'Just now',
        status: 'delivered',
      };

      return {
        ...s,
        fanMembers: updated,
        whatsappMessages: targetOptedIn ? [...s.whatsappMessages, waAlert] : s.whatsappMessages,
      };
    });
  };

  const redeemFanReward: EcosystemContextValue['redeemFanReward'] = (memberId, rewardTitle, cost) => {
    const member = state.fanMembers.find((m) => m.memberId === memberId);
    if (!member || cost <= 0 || member.points < cost) return false;
    const today = formatNow().split(' ')[0];

    setState((s) => {
      const currentMember = s.fanMembers.find((m) => m.memberId === memberId);
      if (!currentMember || currentMember.points < cost) return s;

      const sendWa = currentMember.whatsappConsent && currentMember.notificationsEnabled.rewards;
      return {
        ...s,
        fanMembers: s.fanMembers.map((m) =>
          m.memberId === memberId
            ? {
                ...m,
                points: m.points - cost,
                redeemedRewards: [rewardTitle, ...m.redeemedRewards],
                pointsHistory: [
                  {
                    id: `pt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                    date: today,
                    activity: `Redeemed: ${rewardTitle} (Illustrative)`,
                    points: cost,
                    type: 'redeemed',
                  },
                  ...m.pointsHistory,
                ],
              }
            : m
        ),
        whatsappMessages: sendWa
          ? [
              ...s.whatsappMessages,
              {
                id: `wa-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                direction: 'outbound',
                templateName: 'halima_reward_redemption_v1',
                category: 'Reward',
                text: `Demo Reward Claimed: "${rewardTitle}" (${cost} illustrative pts). Present Membership ID ${memberId} at participating campaign counters.`,
                timestamp: 'Just now',
                status: 'delivered',
              },
            ]
          : s.whatsappMessages,
      };
    });

    return true;
  };

  const updateFanPreferences: EcosystemContextValue['updateFanPreferences'] = (
    memberId,
    prefs,
    whatsappConsent
  ) => {
    setState((s) => ({
      ...s,
      fanMembers: s.fanMembers.map((m) =>
        m.memberId === memberId
          ? {
              ...m,
              whatsappConsent: whatsappConsent !== undefined ? whatsappConsent : m.whatsappConsent,
              notificationsEnabled: { ...m.notificationsEnabled, ...prefs },
            }
          : m
      ),
    }));
  };

  const sendSimulatedWhatsApp: EcosystemContextValue['sendSimulatedWhatsApp'] = (msg) => {
    setState((s) => ({
      ...s,
      whatsappMessages: [
        ...s.whatsappMessages,
        {
          ...msg,
          id: `wa-${Date.now()}`,
          timestamp: 'Just now',
          status: 'delivered',
        },
      ],
    }));
  };

  const addMarketVisit: EcosystemContextValue['addMarketVisit'] = (visit) => {
    const newVisit: MarketVisitRecord = {
      ...visit,
      id: `vis-${Date.now()}`,
      visitTime: formatNow(),
    };
    const notif: NotificationEvent = {
      id: `not-${Date.now()}`,
      timestamp: 'Just now',
      channel: 'App',
      audience: 'Management',
      title: `Market Visit Logged · ${visit.outletName}`,
      message: `${visit.outcome} in ${visit.upazila}, ${visit.district}.`,
      read: false,
    };
    setState((s) => ({
      ...s,
      visits: [newVisit, ...s.visits],
      notifications: [notif, ...s.notifications],
    }));
  };

  const mergeAndSendDealerOrders: EcosystemContextValue['mergeAndSendDealerOrders'] = (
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

    const consolidatedMap = new Map<string, OrderLineItem>();
    const dealerBreakdown: DealerOrderBreakdown[] = [];

    for (const order of selected) {
      dealerBreakdown.push({
        dealerOrderId: order.id,
        orderNumber: order.orderNumber,
        retailerId: order.retailerId,
        retailerName: order.retailerName,
        maskedContact: order.maskedContact,
        orderDate: order.orderDate,
        items: order.items,
        totalQty: order.totalQty,
        totalValueBDT: order.totalValueBDT,
      });

      for (const item of order.items) {
        const existing = consolidatedMap.get(item.sku);
        if (existing) {
          consolidatedMap.set(item.sku, { ...existing, qty: existing.qty + item.qty });
        } else {
          consolidatedMap.set(item.sku, { ...item });
        }
      }
    }

    const consolidatedItems = Array.from(consolidatedMap.values());
    const totalQty = consolidatedItems.reduce((sum, i) => sum + i.qty, 0);
    const totalValueBDT = consolidatedItems.reduce((sum, i) => sum + i.qty * i.unitPriceBDT, 0);
    const existingPOs = new Set(state.distributorPOs.map((p) => p.poNumber));
    const poNumber = safeUniqueNumber(existingPOs, 'PO-HAL-2612-', 110, 880);
    const newPO: DistributorCompanyOrder = {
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

    const distObj = state.distributors.find((d) => d.distributorId === distributorId);
    const notif: NotificationEvent = {
      id: `not-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: 'Just now',
      channel: 'App',
      audience: 'Management',
      title: `Merged Order Submitted · ${poNumber}`,
      message: `${distObj?.businessName || distributorId} consolidated ${selected.length} dealer order(s) (${totalQty} pcs · ৳${totalValueBDT.toLocaleString('en-IN')}) to Halima Group.`,
      read: false,
    };

    setState((s) => ({
      ...s,
      dealerOrders: s.dealerOrders.map((o) =>
        selected.some((sel) => sel.id === o.id)
          ? { ...o, status: 'merged' as const, mergedOrderId: poNumber }
          : o
      ),
      distributorPOs: [newPO, ...s.distributorPOs],
      notifications: [notif, ...s.notifications],
    }));

    return newPO;
  };

  const placeDistributorDirectOrder: EcosystemContextValue['placeDistributorDirectOrder'] = (
    distributorId,
    items,
    source
  ) => {
    const validItems = items.filter((i) => i.qty > 0);
    if (validItems.length === 0) return null;

    const totalQty = validItems.reduce((sum, i) => sum + i.qty, 0);
    const totalValueBDT = validItems.reduce((sum, i) => sum + i.qty * i.unitPriceBDT, 0);
    const existingPOs = new Set(state.distributorPOs.map((p) => p.poNumber));
    const poNumber = safeUniqueNumber(existingPOs, 'PO-HAL-2612-', 110, 880);

    const newPO: DistributorCompanyOrder = {
      id: `po-${Date.now()}`,
      poNumber,
      distributorId,
      source,
      createdAt: formatNow(),
      includedDealerOrderIds: [],
      dealerBreakdown: [],
      consolidatedItems: validItems,
      totalItemsCount: validItems.length,
      totalQty,
      totalValueBDT,
      status: 'Submitted to Halima',
    };

    const distObj = state.distributors.find((d) => d.distributorId === distributorId);
    const notif: NotificationEvent = {
      id: `not-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: 'Just now',
      channel: 'App',
      audience: 'Management',
      title: `${source} Placed · ${poNumber}`,
      message: `${distObj?.businessName || distributorId} placed ${totalQty} pcs (৳${totalValueBDT.toLocaleString('en-IN')}).`,
      read: false,
    };

    setState((s) => ({
      ...s,
      distributorPOs: [newPO, ...s.distributorPOs],
      notifications: [notif, ...s.notifications],
    }));

    return newPO;
  };

  const submitRetailerOrderToDistributor: EcosystemContextValue['submitRetailerOrderToDistributor'] = (
    retailerIdOrRef,
    items
  ) => {
    const validItems = items.filter((i) => i.qty > 0);
    if (validItems.length === 0) return null;

    const retailer = state.retailers.find(
      (r) => r.retailerId === retailerIdOrRef || r.referenceNumber === retailerIdOrRef
    );
    if (!retailer || !retailer.assignedDistributorId) return null;

    const digits = retailer.mobile.replace(/\D/g, '');
    const lastTwo = digits.slice(-2) || '00';
    const prefix = digits.startsWith('880') ? digits.slice(3, 5) : digits.slice(1, 3) || '17';
    const maskedContact = `+880 ${prefix}XX-XXXX${lastTwo}`;

    const totalQty = validItems.reduce((sum, i) => sum + i.qty, 0);
    const totalValueBDT = validItems.reduce((sum, i) => sum + i.qty * i.unitPriceBDT, 0);
    const existingNums = new Set(state.dealerOrders.map((o) => o.orderNumber));
    const orderNumber = safeUniqueNumber(existingNums, 'DORD-261218-', 10, 89);

    const newOrder: DealerOrder = {
      id: `dord-${Date.now()}`,
      orderNumber,
      distributorId: retailer.assignedDistributorId,
      retailerId: retailer.retailerId || retailer.referenceNumber,
      retailerName: retailer.shopName,
      maskedContact,
      territoryLabel: retailer.territoryLabel,
      orderDate: formatNow().split(' ')[0],
      frequencyBucket: 'Daily',
      items: validItems,
      totalQty,
      totalValueBDT,
      status: 'pending_review',
    };

    const notif: NotificationEvent = {
      id: `not-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: 'Just now',
      channel: 'App',
      audience: 'Distributor',
      title: `New Dealer Order · ${orderNumber}`,
      message: `${retailer.shopName} submitted ${totalQty} pcs (৳${totalValueBDT.toLocaleString('en-IN')}) for distributor review.`,
      read: false,
    };

    setState((s) => ({
      ...s,
      dealerOrders: [newOrder, ...s.dealerOrders],
      notifications: [notif, ...s.notifications],
    }));

    return newOrder;
  };

  const updateCompanyOrderStatus: EcosystemContextValue['updateCompanyOrderStatus'] = (
    poId,
    status
  ) => {
    setState((s) => ({
      ...s,
      distributorPOs: s.distributorPOs.map((po) =>
        po.id === poId || po.poNumber === poId ? { ...po, status } : po
      ),
    }));
  };

  const markNotificationsRead = () => {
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
    <EcosystemContext.Provider
      value={{
        ...state,
        setLanguage,
        toggleLanguage,
        navigate,
        setRole,
        setMobileFramePreview,
        setActiveDistributorId,
        setActiveRetailerId,
        setActiveFanId,
        setActiveRepId,
        submitDistributorApplication,
        updateDistributorStage,
        submitRetailerApplication,
        updateRetailerStatus,
        registerFanMember,
        awardFanPoints,
        redeemFanReward,
        updateFanPreferences,
        sendSimulatedWhatsApp,
        addMarketVisit,
        mergeAndSendDealerOrders,
        placeDistributorDirectOrder,
        submitRetailerOrderToDistributor,
        updateCompanyOrderStatus,
        markNotificationsRead,
        resetDemoData,
      }}
    >
      {children}
    </EcosystemContext.Provider>
  );
}

export function useEcosystem() {
  const ctx = useContext(EcosystemContext);
  if (!ctx) throw new Error('useEcosystem must be used inside EcosystemProvider');
  return ctx;
}
