import { Language } from '../types/ecosystem';

export const LANG_OPTIONS: { value: Language; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'bn', label: 'বাংলা (Bangladeshi)' },
];

export const TRANSLATIONS: Record<
  Language,
  {
    // Brand & Common
    brandHalima: string;
    brandSub: string;
    channelOs: string;
    distributorApp: string;
    splashTagline: string;
    poweredBy: string;
    languageLabel: string;
    notifications: string;
    markAllRead: string;
    dismiss: string;
    back: string;
    add: string;
    active: string;
    paused: string;
    pcs: string;
    items: string;

    // 1st Page Role Select
    selectRoleTitle: string;
    selectRoleSub: string;
    chooseRoleLabel: string;
    roleDistributor: string;
    roleDistributorSub: string;
    roleDealer: string;
    roleDealerSub: string;
    roleSales: string;
    roleSalesSub: string;
    roleHq: string;
    roleHqSub: string;
    activeDistAccount: string;
    activeDealerAccount: string;
    activeOfficerAccount: string;
    useOtpSignIn: string;
    useInstantSignIn: string;
    registeredMobile: string;
    sendOtp: string;
    autoFill: string;
    verifyAndSignIn: string;
    enterPrefix: string;
    replaySplash: string;

    // Bottom Navigation
    navHome: string;
    navOrders: string;
    navDealers: string;
    navReports: string;
    navMore: string;
    navOrder: string;
    navHistory: string;
    navSchemes: string;
    navVisits: string;
    navCompanyPOs: string;
    navNetwork: string;

    // Distributor Dashboard (17:2)
    hello: string;
    distributorLabel: string;
    illustrativeNote: string;
    periodThisMonth: string;
    periodLastMonth: string;
    periodThisQuarter: string;
    periodAllTime: string;
    seasonalCampaign: string;
    winterTitle: string;
    winterLine1: string;
    winterLine2: string;
    exploreCollection: string;
    quickOrder: string;
    quickReorder: string;
    offersSchemes: string;
    quickActions: string;
    orderPlaced: string;
    dealerOrders: string;
    inviteDealers: string;

    // Incoming Dealer Orders Selection (17:3)
    dealerOrdersScreenTitle: string;
    newDealerOrders: string;
    maskedPrivacyNote: string;
    daily: string;
    weekly: string;
    showing: string;
    showAll: string;
    startDateFrom: string;
    endDateTo: string;
    sampleOrders: string;
    applyFilter: string;
    resetDates: string;
    eligibleOrders: string;
    selectAll: string;
    deselectAll: string;
    noPendingOrders: string;
    mergeAndReview: string;

    // Final Merged Order Review (17:4)
    finalMergeScreenTitle: string;
    totalDealerOrdersIncluded: string;
    totalProductsItems: string;
    totalQuantity: string;
    totalOrderValue: string;
    selectedDateRange: string;
    dealerWiseBreakdown: string;
    remove: string;
    confirmAndSend: string;
    editOrders: string;
    backToDealerOrders: string;
    mergedOrderSent: string;
    viewInOrderPlaced: string;
    backToHome: string;

    // Quick Order / Reorder / Schemes / Orders / Dealers / Reports
    quickOrderTitle: string;
    quickOrderSub: string;
    all: string;
    placeOrder: string;
    quickReorderSub: string;
    reorder: string;
    offersTitle: string;
    offersSub: string;
    applyToQuickOrder: string;
    ordersSub: string;
    mappedDealers: string;
    maskedByChannelOs: string;
    inviteBtn: string;
    companyPOs: string;
    totalValue: string;
    skuMovement: string;

    // More Menu
    moreTitle: string;
    moreBusinessSub: string;
    moreShopSub: string;
    moreFieldSub: string;
    moreHqSub: string;
    businessProfile: string;
    shopProfile: string;
    officerProfile: string;
    companyProfile: string;
    purchaseReports: string;
    territoryReports: string;
    channelReports: string;
    staffManagement: string;
    counterStaff: string;
    beatFieldTeam: string;
    hqRegionalTeam: string;
    networkMap: string;
    helpCentre: string;
    rewards: string;
    logout: string;
    backToMore: string;
    switchRole: string;
    firstPageSplash: string;
    resetDemo: string;

    // Other Roles
    dealerPortal: string;
    selectHalimaStock: string;
    sendOrderToDist: string;
    placeAnotherOrder: string;
    salesOfficer: string;
    logDealerVisit: string;
    saveFieldVisit: string;
    recentVisits: string;
    hqAdminTitle: string;
    hqControlHeading: string;
    confirmCumillaPlant: string;
    markDispatched: string;
    markDelivered: string;
    consolidatedVolume: string;
    nationalSkuDemand: string;
  }
> = {
  en: {
    brandHalima: 'HALIMA',
    brandSub: 'BRANDS',
    channelOs: 'CHANNEL OS',
    distributorApp: 'Distributor App',
    splashTagline: 'Orders, dealers and business growth—all connected.',
    poweredBy: 'Powered by Halima Brands',
    languageLabel: 'Language',
    notifications: 'Notifications',
    markAllRead: 'Mark all read',
    dismiss: 'Dismiss',
    back: 'Back',
    add: 'Add',
    active: 'Active',
    paused: 'Paused',
    pcs: 'pcs',
    items: 'items',

    selectRoleTitle: 'Select your role to launch Channel OS',
    selectRoleSub: 'Orders, dealers, field sales and business growth—all connected.',
    chooseRoleLabel: 'Choose Role (Role-Based Access)',
    roleDistributor: 'Distributor App',
    roleDistributorSub: 'Dealer orders, order merge, quick order & reports',
    roleDealer: 'Dealer / Retailer',
    roleDealerSub: 'Place stock orders to your assigned distributor',
    roleSales: 'Sales Officer',
    roleSalesSub: 'Log dealer visits & assist order capture',
    roleHq: 'Halima Brands HQ',
    roleHqSub: 'Review merged company POs & plant dispatch',
    activeDistAccount: 'Active Distributor Account',
    activeDealerAccount: 'Active Dealer Account',
    activeOfficerAccount: 'Active Sales Officer',
    useOtpSignIn: 'Or sign in with Mobile OTP',
    useInstantSignIn: 'Use instant demo sign-in instead',
    registeredMobile: 'Registered Mobile (+880)',
    sendOtp: 'Send OTP (Demo: 4829)',
    autoFill: 'Auto-fill',
    verifyAndSignIn: 'Verify & Sign In',
    enterPrefix: 'Enter',
    replaySplash: 'Replay Splash',

    navHome: 'Home',
    navOrders: 'Orders',
    navDealers: 'Dealers',
    navReports: 'Reports',
    navMore: 'More',
    navOrder: 'Order',
    navHistory: 'History',
    navSchemes: 'Schemes',
    navVisits: 'Visits',
    navCompanyPOs: 'Company POs',
    navNetwork: 'Network',

    hello: 'Hello',
    distributorLabel: 'Distributor',
    illustrativeNote: 'Illustrative business data · December 2026',
    periodThisMonth: 'This month',
    periodLastMonth: 'Last month',
    periodThisQuarter: 'This quarter',
    periodAllTime: 'All time',
    seasonalCampaign: 'SEASONAL CAMPAIGN',
    winterTitle: 'New Winter Collection.',
    winterLine1: 'Everyday power.',
    winterLine2: 'Exceptional reliability.',
    exploreCollection: 'Explore collection',
    quickOrder: 'Quick Order',
    quickReorder: 'Quick reorder',
    offersSchemes: 'Offers & schemes',
    quickActions: 'Quick actions',
    orderPlaced: 'Order Placed',
    dealerOrders: 'Dealer Orders',
    inviteDealers: 'Invite Dealers',

    dealerOrdersScreenTitle: 'Incoming Dealer Orders Selection',
    newDealerOrders: 'New Dealer Orders',
    maskedPrivacyNote:
      'Eligible mapped-retailer orders · contact details remain masked · prototype sample data.',
    daily: 'Daily',
    weekly: 'Weekly',
    showing: 'Showing',
    showAll: 'Show all',
    startDateFrom: 'Start Date (From)',
    endDateTo: 'End Date (To)',
    sampleOrders: 'Sample orders',
    applyFilter: 'Apply Filter',
    resetDates: 'Reset Dates',
    eligibleOrders: 'Eligible Orders',
    selectAll: 'Select All',
    deselectAll: 'Deselect All',
    noPendingOrders: 'No pending orders in this filter.',
    mergeAndReview: 'Merge & Review',

    finalMergeScreenTitle: 'Final Merged Order Review',
    totalDealerOrdersIncluded: 'Total Dealer Orders Included',
    totalProductsItems: 'Total products / items',
    totalQuantity: 'Total quantity',
    totalOrderValue: 'Total Order Value',
    selectedDateRange: 'Selected Date Range',
    dealerWiseBreakdown: 'Dealer-wise breakdown',
    remove: 'Remove',
    confirmAndSend: 'Confirm & Send to Company',
    editOrders: 'Edit Orders',
    backToDealerOrders: 'Back to Dealer Orders',
    mergedOrderSent: 'Merged Order Sent to Halima Brands',
    viewInOrderPlaced: 'View in Order Placed',
    backToHome: 'Back to Home',

    quickOrderTitle: 'Quick Order · Halima Brands',
    quickOrderSub: 'Direct factory replenishment from Cumilla plant.',
    all: 'All',
    placeOrder: 'Place Order',
    quickReorderSub: 'Repeat a previous company order in 1 tap.',
    reorder: 'Reorder',
    offersTitle: 'Offers & Schemes',
    offersSub: 'Halima Brands distributor volume incentives & launch slabs.',
    applyToQuickOrder: 'Apply to Quick Order',
    ordersSub: 'Merged dealer POs & direct orders sent to Halima Brands',
    mappedDealers: 'Mapped Dealers',
    maskedByChannelOs: 'Contact numbers masked by Channel OS',
    inviteBtn: '+ Invite',
    companyPOs: 'Company POs',
    totalValue: 'Total Value',
    skuMovement: 'Halima SKU Movement',

    moreTitle: 'More',
    moreBusinessSub: 'Business tools and help',
    moreShopSub: 'Shop tools and help',
    moreFieldSub: 'Field tools and help',
    moreHqSub: 'HQ governance and help',
    businessProfile: 'Business profile',
    shopProfile: 'Shop profile',
    officerProfile: 'Officer profile',
    companyProfile: 'Company profile',
    purchaseReports: 'Purchase reports',
    territoryReports: 'Territory reports',
    channelReports: 'Channel reports',
    staffManagement: 'Staff management',
    counterStaff: 'Counter staff',
    beatFieldTeam: 'Beat & field team',
    hqRegionalTeam: 'HQ & regional team',
    networkMap: 'Network map',
    helpCentre: 'Help centre',
    rewards: 'Rewards',
    logout: 'Logout',
    backToMore: 'Back to More',
    switchRole: 'Switch Role',
    firstPageSplash: '1st Page Splash',
    resetDemo: 'Reset Demo',

    dealerPortal: 'Dealer Portal',
    selectHalimaStock: 'Select Halima Brands Stock',
    sendOrderToDist: 'Send Order to Distributor',
    placeAnotherOrder: 'Place Another Order',
    salesOfficer: 'Sales Officer',
    logDealerVisit: 'Log Dealer Visit',
    saveFieldVisit: 'Save Field Visit',
    recentVisits: 'Recent Visits',
    hqAdminTitle: 'Halima Brands HQ · Admin',
    hqControlHeading: 'Company POs & Channel Control',
    confirmCumillaPlant: 'Confirm by Cumilla Plant',
    markDispatched: 'Mark Dispatched',
    markDelivered: 'Mark Delivered',
    consolidatedVolume: 'Consolidated Channel Volume',
    nationalSkuDemand: 'National SKU Demand',
  },
  bn: {
    brandHalima: 'HALIMA',
    brandSub: 'ব্র্যান্ডস',
    channelOs: 'চ্যানেল ওএস',
    distributorApp: 'ডিস্ট্রিবিউটর অ্যাপ',
    splashTagline: 'অর্ডার, ডিলার ও ব্যবসার প্রবৃদ্ধি—সব একসাথে সংযুক্ত।',
    poweredBy: 'হালিমা ব্র্যান্ডস দ্বারা পরিচালিত',
    languageLabel: 'ভাষা',
    notifications: 'নোটিফিকেশন',
    markAllRead: 'সব পড়া হয়েছে',
    dismiss: 'বন্ধ',
    back: 'পিছনে',
    add: 'যোগ করুন',
    active: 'সক্রিয়',
    paused: 'বিরতি',
    pcs: 'পিস',
    items: 'আইটেম',

    selectRoleTitle: 'চ্যানেল ওএস চালু করতে আপনার ভূমিকা নির্বাচন করুন',
    selectRoleSub: 'অর্ডার, ডিলার নেটওয়ার্ক, ফিল্ড সেলস এবং ব্যবসার প্রবৃদ্ধি—সব এক প্ল্যাটফর্মে।',
    chooseRoleLabel: 'ভূমিকা নির্বাচন (রোল-ভিত্তিক প্রবেশ)',
    roleDistributor: 'ডিস্ট্রিবিউটর অ্যাপ',
    roleDistributorSub: 'ডিলার অর্ডার মার্জ, কুইক অর্ডার এবং রিপোর্ট',
    roleDealer: 'ডিলার / রিটেইলার',
    roleDealerSub: 'আপনার ডিস্ট্রিবিউটরকে সরাসরি স্টক অর্ডার পাঠান',
    roleSales: 'সেলস অফিসার',
    roleSalesSub: 'ডিলার ভিজিট ও অর্ডার সহায়তা লগ করুন',
    roleHq: 'হালিমা ব্র্যান্ডস এইচকিউ',
    roleHqSub: 'মার্জ করা কোম্পানি পিও ও প্ল্যান্ট ডিসপ্যাচ অনুমোদন',
    activeDistAccount: 'সক্রিয় ডিস্ট্রিবিউটর অ্যাকাউন্ট',
    activeDealerAccount: 'সক্রিয় ডিলার অ্যাকাউন্ট',
    activeOfficerAccount: 'সক্রিয় সেলস অফিসার',
    useOtpSignIn: 'অথবা মোবাইল ওটিপি দিয়ে সাইন-ইন করুন',
    useInstantSignIn: 'দ্রুত ডেমো সাইন-ইন ব্যবহার করুন',
    registeredMobile: 'নিবন্ধিত মোবাইল (+৮৮০)',
    sendOtp: 'ওটিপি পাঠান (ডেমো: 4829)',
    autoFill: 'অটো-ফিল',
    verifyAndSignIn: 'যাচাই ও সাইন-ইন',
    enterPrefix: 'প্রবেশ করুন:',
    replaySplash: 'স্প্ল্যাশ দেখুন',

    navHome: 'হোম',
    navOrders: 'অর্ডার',
    navDealers: 'ডিলার',
    navReports: 'রিপোর্ট',
    navMore: 'আরও',
    navOrder: 'অর্ডার',
    navHistory: 'হিস্ট্রি',
    navSchemes: 'স্কিম',
    navVisits: 'ভিজিট',
    navCompanyPOs: 'কোম্পানি পিও',
    navNetwork: 'নেটওয়ার্ক',

    hello: 'স্বাগতম',
    distributorLabel: 'ডিস্ট্রিবিউটর',
    illustrativeNote: 'নমুনা ব্যবসায়িক তথ্য · ডিসেম্বর ২০২৬',
    periodThisMonth: 'এই মাস',
    periodLastMonth: 'গত মাস',
    periodThisQuarter: 'এই প্রান্তিক',
    periodAllTime: 'সর্বমোট',
    seasonalCampaign: 'মৌসুমী ক্যাম্পেইন',
    winterTitle: 'নতুন শীতকালীন কালেকশন।',
    winterLine1: 'প্রতিদিনের পাওয়ার।',
    winterLine2: 'নির্ভরযোগ্য মান।',
    exploreCollection: 'কালেকশন দেখুন',
    quickOrder: 'কুইক অর্ডার',
    quickReorder: 'কুইক রিঅর্ডার',
    offersSchemes: 'অফার ও স্কিম',
    quickActions: 'কুইক অ্যাকশন',
    orderPlaced: 'অর্ডার প্লেসড',
    dealerOrders: 'ডিলার অর্ডার',
    inviteDealers: 'ডিলার আমন্ত্রণ',

    dealerOrdersScreenTitle: 'ইনকামিং ডিলার অর্ডার নির্বাচন',
    newDealerOrders: 'নতুন ডিলার অর্ডার',
    maskedPrivacyNote:
      'ম্যাপ করা রিটেইলার অর্ডার · যোগাযোগ নম্বর গোপন রাখা হয়েছে · নমুনা ডেটা।',
    daily: 'দৈনিক',
    weekly: 'সাপ্তাহিক',
    showing: 'প্রদর্শিত',
    showAll: 'সব দেখুন',
    startDateFrom: 'শুরুর তারিখ (হতে)',
    endDateTo: 'শেষ তারিখ (পর্যন্ত)',
    sampleOrders: 'নমুনা অর্ডার',
    applyFilter: 'ফিল্টার প্রয়োগ',
    resetDates: 'তারিখ রিসেট',
    eligibleOrders: 'যোগ্য অর্ডার',
    selectAll: 'সব নির্বাচন',
    deselectAll: 'নির্বাচন বাতিল',
    noPendingOrders: 'এই ফিল্টারে কোনো পেন্ডিং অর্ডার নেই।',
    mergeAndReview: 'মার্জ ও রিভিউ',

    finalMergeScreenTitle: 'চূড়ান্ত মার্জ করা অর্ডার রিভিউ',
    totalDealerOrdersIncluded: 'মোট ডিলার অর্ডার সংখ্যা',
    totalProductsItems: 'মোট পণ্য / আইটেম',
    totalQuantity: 'মোট পরিমাণ',
    totalOrderValue: 'মোট অর্ডার মূল্য',
    selectedDateRange: 'নির্বাচিত তারিখের পরিসর',
    dealerWiseBreakdown: 'ডিলার-ভিত্তিক বিবরণ',
    remove: 'বাদ দিন',
    confirmAndSend: 'নিশ্চিত করুন ও কোম্পানিতে পাঠান',
    editOrders: 'অর্ডার সম্পাদনা',
    backToDealerOrders: 'ডিলার অর্ডারে ফিরুন',
    mergedOrderSent: 'মার্জ করা অর্ডার হালিমা ব্র্যান্ডসে পাঠানো হয়েছে',
    viewInOrderPlaced: 'অর্ডার প্লেসডে দেখুন',
    backToHome: 'হোমে ফিরুন',

    quickOrderTitle: 'কুইক অর্ডার · হালিমা ব্র্যান্ডস',
    quickOrderSub: 'কুমিল্লা প্ল্যান্ট থেকে সরাসরি ফ্যাক্টরি অর্ডার।',
    all: 'সব',
    placeOrder: 'অর্ডার দিন',
    quickReorderSub: 'এক ট্যাপে পূর্বের কোম্পানি অর্ডার পুনরায় করুন।',
    reorder: 'রিঅর্ডার',
    offersTitle: 'অফার ও স্কিম',
    offersSub: 'হালিমা ব্র্যান্ডস ডিস্ট্রিবিউটর ভলিউম ও লঞ্চ স্কিম।',
    applyToQuickOrder: 'কুইক অর্ডারে যোগ করুন',
    ordersSub: 'হালিমা ব্র্যান্ডসে পাঠানো মার্জ ও ডাইরেক্ট পিও',
    mappedDealers: 'ম্যাপ করা ডিলার',
    maskedByChannelOs: 'চ্যানেল ওএস দ্বারা ফোন নম্বর গোপন রাখা হয়েছে',
    inviteBtn: '+ আমন্ত্রণ',
    companyPOs: 'কোম্পানি পিও',
    totalValue: 'মোট মূল্য',
    skuMovement: 'হালিমা এসকেইউ চাহিদা',

    moreTitle: 'আরও',
    moreBusinessSub: 'বিজনেস টুলস এবং সহায়তা',
    moreShopSub: 'দোকান টুলস এবং সহায়তা',
    moreFieldSub: 'ফিল্ড টুলস এবং সহায়তা',
    moreHqSub: 'এইচকিউ পরিচালনা ও সহায়তা',
    businessProfile: 'বিজনেস প্রোফাইল',
    shopProfile: 'দোকান প্রোফাইল',
    officerProfile: 'অফিসার প্রোফাইল',
    companyProfile: 'কোম্পানি প্রোফাইল',
    purchaseReports: 'ক্রয় রিপোর্ট',
    territoryReports: 'টেরিটরি রিপোর্ট',
    channelReports: 'চ্যানেল রিপোর্ট',
    staffManagement: 'স্টাফ ম্যানেজমেন্ট',
    counterStaff: 'কাউন্টার স্টাফ',
    beatFieldTeam: 'বিট ও ফিল্ড টিম',
    hqRegionalTeam: 'এইচকিউ ও রিজিওনাল টিম',
    networkMap: 'নেটওয়ার্ক ম্যাপ',
    helpCentre: 'হেল্প সেন্টার',
    rewards: 'রিওয়ার্ডস',
    logout: 'লগআউট',
    backToMore: 'আরও মেনুতে ফিরুন',
    switchRole: 'ভূমিকা পরিবর্তন',
    firstPageSplash: '১ম পেজ স্প্ল্যাশ',
    resetDemo: 'ডেমো রিসেট',

    dealerPortal: 'ডিলার পোর্টাল',
    selectHalimaStock: 'হালিমা ব্র্যান্ডস স্টক নির্বাচন করুন',
    sendOrderToDist: 'ডিস্ট্রিবিউটরকে অর্ডার পাঠান',
    placeAnotherOrder: 'আরেকটি অর্ডার দিন',
    salesOfficer: 'সেলস অফিসার',
    logDealerVisit: 'ডিলার ভিজিট লগ করুন',
    saveFieldVisit: 'ফিল্ড ভিজিট সংরক্ষণ',
    recentVisits: 'সাম্প্রতিক ভিজিট',
    hqAdminTitle: 'হালিমা ব্র্যান্ডস এইচকিউ · অ্যাডমিন',
    hqControlHeading: 'কোম্পানি পিও ও চ্যানেল নিয়ন্ত্রণ',
    confirmCumillaPlant: 'কুমিল্লা প্ল্যান্ট থেকে নিশ্চিত করুন',
    markDispatched: 'ডিসপ্যাচ মার্ক করুন',
    markDelivered: 'ডেলিভার্ড মার্ক করুন',
    consolidatedVolume: 'সম্মিলিত চ্যানেল ভলিউম',
    nationalSkuDemand: 'জাতীয় এসকেইউ চাহিদা',
  },
};
