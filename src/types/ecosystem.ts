export type Language = 'en' | 'bn';

export type ChannelRole = 'distributor' | 'dealer' | 'sales_officer' | 'company_admin';

export type AuthStage = 'splash' | 'role_select' | 'authenticated';

export type ReportingPeriod = 'This month' | 'Last month' | 'This quarter' | 'All time';

export interface HalimaDistributor {
  id: string;
  distributorId: string;
  businessName: string;
  ownerName: string;
  mobile: string;
  city: string;
  division: string;
  territory: string;
  warehouseSqFt: string;
  fleet: string;
}

export interface HalimaDealer {
  id: string;
  dealerCode: string;
  shopName: string;
  ownerName: string;
  maskedContact: string;
  mobile: string;
  city: string;
  distributorId: string;
  categoryFocus: string;
  status: 'Active' | 'Invited';
}

export interface HalimaProduct {
  id: string;
  sku: string;
  name: string;
  nameBn: string;
  brandLine:
    | 'Halima Telecom'
    | 'Halima Mobile'
    | 'Halima Electronics'
    | 'Halima Gadgets';
  category: string;
  image: string;
  highlight: string;
  unitPriceBDT: number;
  moq: number;
  isNew?: boolean;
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
  dealerCode: string;
  dealerName: string;
  maskedContact: string;
  city: string;
  orderDate: string;
  frequencyBucket: 'Daily' | 'Weekly';
  items: OrderLineItem[];
  totalQty: number;
  totalValueBDT: number;
  status: 'pending_review' | 'merged';
  mergedPoNumber?: string;
}

export interface DealerOrderBreakdown {
  dealerOrderId: string;
  orderNumber: string;
  dealerCode: string;
  dealerName: string;
  maskedContact: string;
  orderDate: string;
  items: OrderLineItem[];
  totalQty: number;
  totalValueBDT: number;
}

export interface CompanyPurchaseOrder {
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

export interface TradeScheme {
  id: string;
  title: string;
  badge: string;
  validUntil: string;
  minQty: number;
  benefit: string;
  description: string;
  featuredSku: string;
}

export interface SalesOfficer {
  id: string;
  name: string;
  title: string;
  phone: string;
  division: string;
  territory: string;
}

export interface FieldVisit {
  id: string;
  officerId: string;
  dealerName: string;
  city: string;
  visitDate: string;
  outcome: 'Order Assisted' | 'Stock Audited' | 'New Dealer Invited';
  note: string;
}

export interface ChannelNotification {
  id: string;
  timestamp: string;
  title: string;
  message: string;
  read: boolean;
}

export interface ChannelStaffMember {
  id: string;
  ownerScopeId: string;
  name: string;
  roleTitle: string;
  phone: string;
  area: string;
  active: boolean;
}

export interface ChannelRewardPerk {
  id: string;
  title: string;
  pointsCost: number;
  category: string;
  note: string;
}

