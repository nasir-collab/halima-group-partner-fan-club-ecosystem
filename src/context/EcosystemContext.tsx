import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AppRoute,
  DistributorApplication,
  DistributorStage,
  FanClubMember,
  Language,
  MarketVisitRecord,
  NotificationEvent,
  RetailerApplication,
  RetailerStatus,
  SalesRepProfile,
  UserRole,
  WhatsAppMessage,
} from '../types/ecosystem';
import {
  INITIAL_DISTRIBUTORS,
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
  markNotificationsRead: () => void;
  resetDemoData: () => void;
}

const STORAGE_KEY = 'halima_ecosystem_proto_v1';

const DEFAULT_STATE: EcosystemState = {
  language: 'en',
  route: 'welcome',
  role: 'guest',
  mobileFramePreview: false,
  distributors: INITIAL_DISTRIBUTORS,
  retailers: INITIAL_RETAILERS,
  fanMembers: INITIAL_FAN_MEMBERS,
  salesReps: INITIAL_SALES_REPS,
  visits: INITIAL_VISITS,
  whatsappMessages: INITIAL_WHATSAPP_MESSAGES,
  notifications: INITIAL_NOTIFICATIONS,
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

export function EcosystemProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<EcosystemState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...DEFAULT_STATE, ...parsed };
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
    setState((s) => ({ ...s, route }));
  };
  const setRole = (role: UserRole) => setState((s) => ({ ...s, role }));
  const setMobileFramePreview = (mobileFramePreview: boolean) => setState((s) => ({ ...s, mobileFramePreview }));
  const setActiveDistributorId = (activeDistributorId: string) => setState((s) => ({ ...s, activeDistributorId }));
  const setActiveRetailerId = (activeRetailerId: string) => setState((s) => ({ ...s, activeRetailerId }));
  const setActiveFanId = (activeFanId: string) => setState((s) => ({ ...s, activeFanId }));

  const submitDistributorApplication: EcosystemContextValue['submitDistributorApplication'] = (payload) => {
    const num = Math.floor(260200 + Math.random() * 700);
    const referenceNumber = `APP-HAL-${num}`;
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
    let approvedDistId: string | undefined;
    let targetName = '';

    setState((s) => {
      const updated = s.distributors.map((app) => {
        if (app.id !== appId && app.referenceNumber !== appId) return app;
        targetName = app.businessName;
        let distributorId = app.distributorId;
        if (newStage === 'approved' && !distributorId) {
          const code = Math.floor(125 + Math.random() * 850);
          distributorId = `HAL-DIST-0${code}`;
        }
        approvedDistId = distributorId;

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

        return {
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
              id: `tl-${Date.now()}-${Math.random()}`,
              timestamp: nowStr,
              title: stageLabelMap[newStage],
              actor,
              note: remarks,
            },
          ],
        };
      });

      const notif: NotificationEvent = {
        id: `not-${Date.now()}`,
        timestamp: 'Just now',
        channel: 'WhatsApp',
        audience: 'Distributor',
        title:
          newStage === 'approved'
            ? `Congratulations! Distributor ID ${approvedDistId}`
            : `Application Status Updated (${newStage.replace('_', ' ')})`,
        message: `${targetName}: ${remarks}`,
        read: false,
      };

      return {
        ...s,
        distributors: updated,
        notifications: [notif, ...s.notifications],
        activeDistributorId:
          newStage === 'approved' && approvedDistId ? approvedDistId : s.activeDistributorId,
      };
    });
  };

  const submitRetailerApplication: EcosystemContextValue['submitRetailerApplication'] = (payload) => {
    const num = Math.floor(2060 + Math.random() * 890);
    const referenceNumber = `RET-HAL-${num}`;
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
    let generatedRetId = '';
    let shopLabel = '';
    setState((s) => {
      const updated = s.retailers.map((r) => {
        if (r.id !== retailerAppId && r.referenceNumber !== retailerAppId) return r;
        shopLabel = r.shopName;
        const retailerId =
          newStatus === 'approved'
            ? r.retailerId || `HAL-RET-${Math.floor(2100 + Math.random() * 7800)}`
            : r.retailerId;
        if (retailerId) generatedRetId = retailerId;

        return {
          ...r,
          status: newStatus,
          retailerId,
          assignedDistributorId: distributorId || r.assignedDistributorId,
          distributorAssignmentRequested: distributorId ? false : r.distributorAssignmentRequested,
          verificationRemarks:
            remarks ||
            (newStatus === 'approved'
              ? `Approved & linked to distributor ${distributorId || r.assignedDistributorId || 'Regional Hub'}.`
              : r.verificationRemarks),
        };
      });

      const notif: NotificationEvent = {
        id: `not-${Date.now()}`,
        timestamp: 'Just now',
        channel: 'WhatsApp',
        audience: 'Retailer',
        title:
          newStatus === 'approved'
            ? `Retailer Approved · ${generatedRetId}`
            : `Retailer Status: ${newStatus.replace('_', ' ')}`,
        message: `${shopLabel} updated in Halima Partner Network.`,
        read: false,
      };

      return {
        ...s,
        retailers: updated,
        notifications: [notif, ...s.notifications],
        activeRetailerId:
          newStatus === 'approved' && generatedRetId ? generatedRetId : s.activeRetailerId,
      };
    });
  };

  const registerFanMember: EcosystemContextValue['registerFanMember'] = (payload) => {
    const code = Math.floor(8850 + Math.random() * 1100);
    const memberId = `HAL-FAN-${code}`;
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
      whatsappMessages: [welcomeWa, ...s.whatsappMessages],
      notifications: [notif, ...s.notifications],
    }));

    return newFan;
  };

  const awardFanPoints: EcosystemContextValue['awardFanPoints'] = (memberId, activity, points, extra) => {
    const today = formatNow().split(' ')[0];
    setState((s) => {
      const updated = s.fanMembers.map((m) => {
        if (m.memberId !== memberId) return m;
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
              id: `pt-${Date.now()}`,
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
        id: `wa-${Date.now()}`,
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
        whatsappMessages: [...s.whatsappMessages, waAlert],
      };
    });
  };

  const redeemFanReward: EcosystemContextValue['redeemFanReward'] = (memberId, rewardTitle, cost) => {
    const member = state.fanMembers.find((m) => m.memberId === memberId);
    if (!member || member.points < cost) return false;
    const today = formatNow().split(' ')[0];

    setState((s) => ({
      ...s,
      fanMembers: s.fanMembers.map((m) =>
        m.memberId === memberId
          ? {
              ...m,
              points: m.points - cost,
              redeemedRewards: [rewardTitle, ...m.redeemedRewards],
              pointsHistory: [
                {
                  id: `pt-${Date.now()}`,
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
      whatsappMessages: [
        ...s.whatsappMessages,
        {
          id: `wa-${Date.now()}`,
          direction: 'outbound',
          templateName: 'halima_reward_redemption_v1',
          category: 'Reward',
          text: `Demo Reward Claimed: "${rewardTitle}" (${cost} illustrative pts). Present Membership ID ${memberId} at participating campaign counters.`,
          timestamp: 'Just now',
          status: 'delivered',
        },
      ],
    }));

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

  const markNotificationsRead = () => {
    setState((s) => ({
      ...s,
      notifications: s.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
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
