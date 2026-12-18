export type Language = 'en' | 'bn';

export type UserRole =
  | 'guest'
  | 'distributor'
  | 'retailer'
  | 'fan'
  | 'sales_rep'
  | 'asm'
  | 'rsm'
  | 'sales_head'
  | 'super_admin';

export type AppRoute =
  | 'channel_splash'
  | 'welcome'
  | 'distributor_apply'
  | 'distributor_track'
  | 'distributor_portal'
  | 'retailer_apply'
  | 'retailer_portal'
  | 'fanclub_join'
  | 'fanclub_portal'
  | 'sales_portal'
  | 'admin_portal'
  | 'partner_login'
  | 'notifications';

export type DistributorStage =
  | 'submitted'
  | 'under_verification'
  | 'field_visit'
  | 'management_approval'
  | 'approved'
  | 'rejected'
  | 'changes_requested';

export type RetailerStatus =
  | 'submitted'
  | 'under_verification'
  | 'approved'
  | 'rejected';

export type BusinessUnit =
  | 'Halima Telecom (Accessories & Chargers)'
  | 'Halima Mobile (Feature & Smart Handsets)'
  | 'Halima Electronics (LED, Switches & Electrical)'
  | 'Halima Gadgets (Audio, Cables & Lifestyle)';

export type ProductCategory =
  | 'Mobile Accessories'
  | 'Chargers and Power Banks'
  | 'Batteries and Data Cables'
  | 'Audio Accessories'
  | 'Halima Mobile'
  | 'Electrical Products'
  | 'Lights and Switches'
  | 'Home Appliances';

export interface UploadedDocument {
  id: string;
  docType:
    | 'Trade Licence'
    | 'National ID (NID)'
    | 'TIN / Tax Identification'
    | 'Business Registration'
    | 'Owner Photograph'
    | 'Supporting Documents'
    | 'Storefront Photograph';
  fileName: string;
  fileSize: string;
  mimeType: string;
  uploadedAt: string;
  verified: boolean;
}

export interface TimelineEvent {
  id: string;
  timestamp: string;
  title: string;
  actor: string;
  note?: string;
}

export interface DistributorApplication {
  id: string;
  referenceNumber: string;
  distributorId?: string;
  businessName: string;
  ownerName: string;
  mobile: string;
  whatsapp: string;
  email: string;
  businessType: 'Sole Proprietorship' | 'Partnership' | 'Private Limited' | 'Enterprise Syndicate';
  yearsInBusiness: string;
  otpVerified: boolean;
  documents: UploadedDocument[];
  division: string;
  district: string;
  upazila: string;
  fullAddress: string;
  postalCode: string;
  gpsCoords: { lat: number; lng: number };
  existingExperience: string;
  currentBrands: string;
  existingRetailerCount: number;
  warehouseAvailable: boolean;
  storageCapacitySqFt: string;
  deliveryVehicles: string;
  salesTeamStrength: number;
  monthlyCapacityBDT: string;
  preferredUnits: BusinessUnit[];
  preferredTerritory: string;
  stage: DistributorStage;
  submittedAt: string;
  assignedRepId: string;
  assignedRegionalManager?: string;
  outstandingDocs: string[];
  verificationRemarks: string;
  nextAction: string;
  timeline: TimelineEvent[];
  isDemo?: boolean;
}

export interface RetailerApplication {
  id: string;
  referenceNumber: string;
  retailerId?: string;
  shopName: string;
  ownerName: string;
  mobile: string;
  whatsapp: string;
  shopCategory: string;
  yearsInBusiness: string;
  shopType: 'Mobile Store' | 'Electronics Shop' | 'General Retailer' | 'Electrical Store' | 'Other';
  division: string;
  district: string;
  upazila: string;
  fullAddress: string;
  gpsCoords: { lat: number; lng: number };
  storefrontPhotoName: string;
  hasTradeLicence: boolean;
  tradeLicenceNo?: string;
  interestedCategories: ProductCategory[];
  assignedDistributorId?: string;
  distributorAssignmentRequested: boolean;
  territoryLabel: string;
  assignedRepId: string;
  status: RetailerStatus;
  otpVerified: boolean;
  submittedAt: string;
  verificationRemarks: string;
  onboardedByRep?: boolean;
  isDemo?: boolean;
}

export interface PointsTransaction {
  id: string;
  date: string;
  activity: string;
  points: number;
  type: 'earned' | 'redeemed';
}

export interface WhatsAppMessage {
  id: string;
  direction: 'inbound' | 'outbound';
  templateName?: string;
  category: 'Welcome' | 'New Launch' | 'Promotion' | 'Reward' | 'Support' | 'Campaign';
  text: string;
  timestamp: string;
  status: 'sent' | 'delivered' | 'read';
}

export interface FanClubMember {
  id: string;
  memberId: string;
  fullName: string;
  mobile: string;
  whatsapp: string;
  location: string;
  customerType: 'Consumer' | 'Retailer' | 'Distributor';
  interests: ProductCategory[];
  dob?: string;
  whatsappConsent: boolean;
  privacyAccepted: boolean;
  tier: 'Silver' | 'Gold' | 'Platinum';
  points: number;
  joinedAt: string;
  notificationsEnabled: {
    launches: boolean;
    promotions: boolean;
    rewards: boolean;
    support: boolean;
  };
  pointsHistory: PointsTransaction[];
  redeemedRewards: string[];
  scratchClaimed: boolean;
  votedPollOption?: string;
  completedChallenge: boolean;
  isDemo?: boolean;
}

export interface SalesRepProfile {
  id: string;
  name: string;
  roleTitle: string;
  phone: string;
  division: string;
  territory: string;
  monthlyTargetRetailers: number;
  onboardedThisMonth: number;
  visitsToday: number;
}

export interface MarketVisitRecord {
  id: string;
  repId: string;
  outletName: string;
  outletType: 'Distributor' | 'Retailer' | 'Lead';
  division: string;
  district: string;
  upazila: string;
  visitTime: string;
  gpsPinned: boolean;
  photoCaptured: boolean;
  remarks: string;
  followUpDate?: string;
  outcome: 'Verified' | 'Follow-up Scheduled' | 'Distributor Mapped' | 'Lead Captured';
}

export interface ProductItem {
  id: string;
  sku: string;
  name: string;
  nameBn: string;
  unit: BusinessUnit;
  category: ProductCategory;
  image: string;
  highlights: string[];
  illustrativeTier: string;
  unitPriceBDT: number;
  minOrderQty: number;
  isNewLaunch?: boolean;
}

export interface OrderLineItem {
  sku: string;
  name: string;
  unitPriceBDT: number;
  qty: number;
}

export interface DealerOrder {
  id: string;
  orderNumber: string;
  distributorId: string;
  retailerId: string;
  retailerName: string;
  maskedContact: string;
  territoryLabel: string;
  orderDate: string;
  frequencyBucket: 'Daily' | 'Weekly';
  items: OrderLineItem[];
  totalQty: number;
  totalValueBDT: number;
  status: 'pending_review' | 'merged' | 'dispatched';
  mergedOrderId?: string;
}

export interface DealerOrderBreakdown {
  dealerOrderId: string;
  orderNumber: string;
  retailerId: string;
  retailerName: string;
  maskedContact: string;
  orderDate: string;
  items: OrderLineItem[];
  totalQty: number;
  totalValueBDT: number;
}

export interface DistributorCompanyOrder {
  id: string;
  poNumber: string;
  distributorId: string;
  source: 'Merged Dealer Orders' | 'Quick Order' | 'Quick Reorder';
  createdAt: string;
  dateRangeLabel?: string;
  includedDealerOrderIds: string[];
  dealerBreakdown: DealerOrderBreakdown[];
  consolidatedItems: OrderLineItem[];
  totalItemsCount: number;
  totalQty: number;
  totalValueBDT: number;
  status: 'Submitted to Halima' | 'Confirmed by Plant' | 'Dispatched' | 'Delivered';
}

export interface TradeSchemeItem {
  id: string;
  title: string;
  badge: string;
  validUntil: string;
  unit: BusinessUnit;
  minQty: number;
  benefit: string;
  description: string;
  featuredSku: string;
}

export interface CampaignItem {
  id: string;
  title: string;
  titleBn: string;
  subtitle: string;
  category: string;
  validUntil: string;
  pointsBonus: number;
  description: string;
  channel: 'WhatsApp & Partner App';
}

export interface RewardItem {
  id: string;
  title: string;
  pointsCost: number;
  category: string;
  note: string;
}

export interface NotificationEvent {
  id: string;
  timestamp: string;
  channel: 'App' | 'WhatsApp' | 'SMS';
  audience: 'Distributor' | 'Retailer' | 'Fan Club' | 'Sales' | 'Management';
  title: string;
  message: string;
  read: boolean;
}
