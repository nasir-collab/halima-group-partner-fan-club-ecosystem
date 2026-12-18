import React from 'react';
import {
  Bell,
  Building2,
  Home,
  MessageCircle,
  Shield,
  Smartphone,
  Monitor,
  UserCheck,
  RotateCcw,
} from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import { COPY } from '../../data/i18n';
import { AppRoute, UserRole } from '../../types/ecosystem';
import { HalimaLogo } from './HalimaLogo';

const ROLE_OPTIONS: { value: UserRole; label: string; route: AppRoute }[] = [
  { value: 'guest', label: 'Guest / Role Selector', route: 'channel_splash' },
  { value: 'distributor', label: 'Distributor Partner', route: 'distributor_portal' },
  { value: 'retailer', label: 'Retailer Partner', route: 'retailer_portal' },
  { value: 'fan', label: 'Fan Club Member', route: 'fanclub_portal' },
  { value: 'sales_rep', label: 'Territory Sales Rep', route: 'sales_portal' },
  { value: 'asm', label: 'Area Sales Manager', route: 'admin_portal' },
  { value: 'rsm', label: 'Regional Sales Manager', route: 'admin_portal' },
  { value: 'sales_head', label: 'Sales Head', route: 'admin_portal' },
  { value: 'super_admin', label: 'Super Admin', route: 'admin_portal' },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    language,
    toggleLanguage,
    route,
    navigate,
    role,
    setRole,
    mobileFramePreview,
    setMobileFramePreview,
    notifications,
    resetDemoData,
  } = useEcosystem();

  const t = COPY[language];
  const unreadCount = notifications.filter((n) => !n.read).length;

  const isActive = (targets: AppRoute[]) => targets.includes(route);

  const handleRoleSwitch = (nextRole: UserRole) => {
    setRole(nextRole);
    const match = ROLE_OPTIONS.find((r) => r.value === nextRole);
    if (match) navigate(match.route);
  };

  const isSplash = route === 'channel_splash';
  const isDistributorOS = route === 'distributor_portal';

  if (isSplash && !mobileFramePreview) {
    return <div className="min-h-screen bg-[#73091F]">{children}</div>;
  }

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#111315] flex flex-col overflow-x-hidden">
      {/* Top Bar Contract: hidden on mobile inside Distributor Channel OS so its native Figma crimson header shines */}
      <header
        className={`${
          isDistributorOS ? 'hidden lg:block' : ''
        } sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-md border-b border-[#E4E7EC]`}
      >
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigate('welcome')}
            className="min-h-[44px] flex items-center text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D71920] rounded-lg"
          >
            <HalimaLogo compact />
          </button>

          {/* Zone 2: Single-line Desktop Navigation Links */}
          {!mobileFramePreview && (
            <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#475467]">
              <button
                type="button"
                onClick={() => navigate('welcome')}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  isActive(['welcome'])
                    ? 'border-[#D71920] text-[#111315] font-semibold'
                    : 'border-transparent hover:text-[#111315]'
                }`}
              >
                {t.navHome}
              </button>
              <button
                type="button"
                onClick={() => navigate('distributor_track')}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  isActive(['distributor_apply', 'distributor_track', 'distributor_portal'])
                    ? 'border-[#D71920] text-[#111315] font-semibold'
                    : 'border-transparent hover:text-[#111315]'
                }`}
              >
                Distributors
              </button>
              <button
                type="button"
                onClick={() => navigate('retailer_portal')}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  isActive(['retailer_apply', 'retailer_portal'])
                    ? 'border-[#D71920] text-[#111315] font-semibold'
                    : 'border-transparent hover:text-[#111315]'
                }`}
              >
                Retailers
              </button>
              <button
                type="button"
                onClick={() => navigate('fanclub_portal')}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  isActive(['fanclub_join', 'fanclub_portal'])
                    ? 'border-[#D71920] text-[#111315] font-semibold'
                    : 'border-transparent hover:text-[#111315]'
                }`}
              >
                {t.navFanClub}
              </button>
              <button
                type="button"
                onClick={() => navigate('sales_portal')}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  isActive(['sales_portal'])
                    ? 'border-[#D71920] text-[#111315] font-semibold'
                    : 'border-transparent hover:text-[#111315]'
                }`}
              >
                {t.navSales}
              </button>
              <button
                type="button"
                onClick={() => navigate('admin_portal')}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  isActive(['admin_portal'])
                    ? 'border-[#D71920] text-[#111315] font-semibold'
                    : 'border-transparent hover:text-[#111315]'
                }`}
              >
                {t.navAdmin}
              </button>
            </nav>
          )}

          {/* Zone 3: Primary Action + Language & Alerts */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleLanguage}
              className="min-h-[40px] px-3 rounded-lg border border-[#E4E7EC] bg-[#F7F8FA] hover:bg-[#EEF1F5] text-xs font-semibold text-[#111315] whitespace-nowrap shrink-0 transition-colors"
            >
              {t.langLabel}
            </button>
            <button
              type="button"
              onClick={() => navigate('notifications')}
              aria-label="Notifications"
              className="relative min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-[#E4E7EC] bg-white hover:bg-[#F7F8FA] text-[#111315] transition-colors"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#D71920] text-white text-[10px] font-mono font-semibold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate('partner_login')}
              className="hidden sm:inline-flex min-h-[40px] px-3.5 rounded-lg bg-[#111315] hover:bg-[#272A2E] text-white text-xs font-semibold items-center whitespace-nowrap shrink-0 transition-colors"
            >
              Partner Portal
            </button>
          </div>
        </div>
      </header>

      {/* Secondary Executive Presentation Toolbar (below header on desktop, never in top bar) */}
      <div className="hidden md:block border-b border-[#E4E7EC] bg-[#F9FAFB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2 text-[#475467]">
            <span className="font-medium text-[#111315]">Halima Group Prototype</span>
            <span aria-hidden="true">·</span>
            <span>{t.demoNote}</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <label htmlFor="role-switcher" className="text-[#475467] font-medium whitespace-nowrap">
                Active Role:
              </label>
              <select
                id="role-switcher"
                value={role}
                onChange={(e) => handleRoleSwitch(e.target.value as UserRole)}
                className="h-8 px-2.5 rounded-lg bg-white border border-[#D0D5DD] text-xs font-medium text-[#111315] focus:outline-none focus:border-[#D71920]"
              >
                {ROLE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center p-0.5 rounded-lg bg-[#E4E7EC]/70">
              <button
                type="button"
                onClick={() => setMobileFramePreview(false)}
                className={`h-7 px-2.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors ${
                  !mobileFramePreview ? 'bg-white text-[#111315] shadow-xs' : 'text-[#475467]'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>Responsive</span>
              </button>
              <button
                type="button"
                onClick={() => setMobileFramePreview(true)}
                className={`h-7 px-2.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors ${
                  mobileFramePreview ? 'bg-white text-[#111315] shadow-xs' : 'text-[#475467]'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>390×844 Phone</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => navigate('channel_splash')}
              className="h-8 px-2.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#87102A] font-semibold flex items-center gap-1 whitespace-nowrap"
            >
              <span>Roles</span>
            </button>

            <button
              type="button"
              onClick={resetDemoData}
              title="Reset prototype demo records"
              className="h-8 px-2.5 rounded-lg border border-[#D0D5DD] bg-white hover:bg-[#F2F4F7] text-[#475467] flex items-center gap-1 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area: Either Responsive Enterprise Layout or Centered 390x844 Phone Preview */}
      {mobileFramePreview ? (
        <main className="flex-1 py-6 px-4 flex justify-center items-start bg-[#ECEFF3]">
          <div className="w-[390px] max-w-full h-[844px] bg-[#F8F8F9] rounded-[36px] border-[8px] border-[#111315] shadow-2xl flex flex-col overflow-hidden relative">
            <div className="h-7 bg-[#111315] flex items-center justify-center shrink-0">
              <div className="w-20 h-3.5 rounded-full bg-[#272A2E]" />
            </div>
            <div
              data-scroll-container
              className={`flex-1 overflow-y-auto no-scrollbar ${
                isSplash || isDistributorOS ? '' : 'px-4 py-4 pb-20'
              }`}
            >
              {children}
            </div>
            {!isSplash && !isDistributorOS && <MobileBottomNav />}
          </div>
        </main>
      ) : (
        <main
          className={`flex-1 w-full ${
            isDistributorOS
              ? 'max-w-7xl mx-auto lg:px-6 lg:py-6 pb-20 lg:pb-10'
              : 'max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-7 pb-24 lg:pb-10'
          }`}
        >
          {children}
        </main>
      )}

      {/* Mobile Sticky Bottom Navigation (hidden inside Distributor OS where its own 5-tab bar renders) */}
      {!mobileFramePreview && !isDistributorOS && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30">
          <MobileBottomNav />
        </div>
      )}
    </div>
  );
}

function MobileBottomNav() {
  const { route, navigate, language } = useEcosystem();
  const t = COPY[language];

  const items: { label: string; route: AppRoute; matches: AppRoute[]; icon: React.ComponentType<{ className?: string }> }[] = [
    { label: t.navHome, route: 'welcome', matches: ['welcome'], icon: Home },
    {
      label: t.navPartners,
      route: 'partner_login',
      matches: ['distributor_apply', 'distributor_track', 'distributor_portal', 'retailer_apply', 'retailer_portal', 'partner_login'],
      icon: Building2,
    },
    { label: t.navFanClub, route: 'fanclub_portal', matches: ['fanclub_join', 'fanclub_portal'], icon: MessageCircle },
    { label: t.navSales, route: 'sales_portal', matches: ['sales_portal'], icon: UserCheck },
    { label: t.navAdmin, route: 'admin_portal', matches: ['admin_portal', 'notifications'], icon: Shield },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="h-[60px] bg-white/95 backdrop-blur-md border-t border-[#E4E7EC] grid grid-cols-5 items-center px-1"
    >
      {items.map((item) => {
        const active = item.matches.includes(route);
        const Icon = item.icon;
        return (
          <button
            key={item.route}
            type="button"
            onClick={() => navigate(item.route)}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
              active ? 'text-[#D71920]' : 'text-[#667085] hover:text-[#111315]'
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap truncate max-w-[68px]">
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
