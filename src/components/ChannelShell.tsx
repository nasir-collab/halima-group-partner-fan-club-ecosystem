import { useState } from 'react';
import {
  Building2,
  CheckCheck,
  Globe,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Store,
  UserCheck,
} from 'lucide-react';
import { useChannel } from '../context/ChannelContext';
import { ChannelRole } from '../types/ecosystem';
import { ChannelSheetModal } from './ChannelUI';
import { DistributorApp } from './DistributorApp';
import {
  CompanyAdminAppView,
  DealerAppView,
  SalesOfficerAppView,
} from './OtherRoleViews';
import { SplashAndRoleScreen } from './SplashAndRoleScreen';

export function ChannelShell() {
  const {
    language,
    toggleLanguage,
    authStage,
    setAuthStage,
    role,
    enterAsRole,
    notifications,
    markAllNotificationsRead,
    resetDemoData,
  } = useChannel();

  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const switchRole = (next: ChannelRole) => {
    setMenuOpen(false);
    enterAsRole(next);
  };

  const renderActiveScreen = () => {
    if (authStage !== 'authenticated') {
      return <SplashAndRoleScreen />;
    }
    switch (role) {
      case 'distributor':
        return (
          <DistributorApp
            onOpenMenu={() => setMenuOpen(true)}
            onOpenNotifications={() => setNotifOpen(true)}
          />
        );
      case 'dealer':
        return (
          <DealerAppView
            onOpenMenu={() => setMenuOpen(true)}
            onOpenNotifications={() => setNotifOpen(true)}
          />
        );
      case 'sales_officer':
        return (
          <SalesOfficerAppView
            onOpenMenu={() => setMenuOpen(true)}
            onOpenNotifications={() => setNotifOpen(true)}
          />
        );
      case 'company_admin':
        return (
          <CompanyAdminAppView
            onOpenMenu={() => setMenuOpen(true)}
            onOpenNotifications={() => setNotifOpen(true)}
          />
        );
      default:
        return <SplashAndRoleScreen />;
    }
  };

  return (
    <div className="min-h-screen bg-[#ECEEF2] flex flex-col items-center justify-start sm:justify-center sm:py-6 sm:px-4">
      {/* Subtle Desktop Context Bar above Mobile Frame */}
      <div className="hidden sm:flex w-full max-w-[420px] items-center justify-between text-[11px] text-[#6B7280] pb-2.5 px-1">
        <span className="font-semibold text-[#202124]">Halima Brands · Channel OS</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAuthStage('role_select')}
            className="font-medium text-[#87102A] hover:underline"
          >
            Role Switcher
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={resetDemoData}
            className="hover:text-[#202124] inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Centered Mobile Prototype Frame (edge-to-edge on phones, crisp 420px phone card on desktop) */}
      <div className="w-full sm:max-w-[420px] min-h-screen sm:min-h-[820px] sm:max-h-[860px] bg-[#F8F8F9] sm:rounded-[28px] sm:border sm:border-[#D5D9E0] sm:shadow-2xl flex flex-col overflow-hidden">
        {renderActiveScreen()}
      </div>

      {/* Channel OS Menu & Role Switcher Modal */}
      <ChannelSheetModal
        open={menuOpen}
        title="Halima Brands · Channel OS"
        onClose={() => setMenuOpen(false)}
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#F8F8F9] border border-[#E5E7EB]">
            <span className="text-xs font-semibold text-[#202124]">Language / ভাষা</span>
            <button
              type="button"
              onClick={toggleLanguage}
              className="min-h-[36px] px-3 rounded-lg bg-white border border-[#E5E7EB] text-xs font-semibold text-[#87102A] inline-flex items-center gap-1.5"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{language === 'en' ? 'বাংলা' : 'English'}</span>
            </button>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
              Switch Role
            </p>
            <button
              type="button"
              onClick={() => switchRole('distributor')}
              className={`w-full min-h-[44px] px-3.5 rounded-xl border text-xs font-semibold flex items-center gap-2.5 ${
                role === 'distributor'
                  ? 'bg-[#F7E8ED] border-[#87102A] text-[#87102A]'
                  : 'bg-white border-[#E5E7EB] text-[#202124]'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>Distributor App</span>
            </button>
            <button
              type="button"
              onClick={() => switchRole('dealer')}
              className={`w-full min-h-[44px] px-3.5 rounded-xl border text-xs font-semibold flex items-center gap-2.5 ${
                role === 'dealer'
                  ? 'bg-[#F7E8ED] border-[#87102A] text-[#87102A]'
                  : 'bg-white border-[#E5E7EB] text-[#202124]'
              }`}
            >
              <Store className="w-4 h-4" />
              <span>Dealer / Retailer</span>
            </button>
            <button
              type="button"
              onClick={() => switchRole('sales_officer')}
              className={`w-full min-h-[44px] px-3.5 rounded-xl border text-xs font-semibold flex items-center gap-2.5 ${
                role === 'sales_officer'
                  ? 'bg-[#F7E8ED] border-[#87102A] text-[#87102A]'
                  : 'bg-white border-[#E5E7EB] text-[#202124]'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>Sales Officer</span>
            </button>
            <button
              type="button"
              onClick={() => switchRole('company_admin')}
              className={`w-full min-h-[44px] px-3.5 rounded-xl border text-xs font-semibold flex items-center gap-2.5 ${
                role === 'company_admin'
                  ? 'bg-[#F7E8ED] border-[#87102A] text-[#87102A]'
                  : 'bg-white border-[#E5E7EB] text-[#202124]'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Halima Brands HQ (Admin)</span>
            </button>
          </div>

          <div className="pt-2 border-t border-[#E5E7EB] grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setAuthStage('splash');
              }}
              className="min-h-[42px] px-3 rounded-xl bg-[#F8F8F9] border border-[#E5E7EB] text-xs font-semibold text-[#202124] inline-flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#87102A]" />
              <span>1st Page Splash</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                resetDemoData();
              }}
              className="min-h-[42px] px-3 rounded-xl bg-[#F8F8F9] border border-[#E5E7EB] text-xs font-semibold text-[#87102A] inline-flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Demo</span>
            </button>
          </div>
        </div>
      </ChannelSheetModal>

      {/* Notifications Sheet */}
      <ChannelSheetModal
        open={notifOpen}
        title="Notifications"
        onClose={() => setNotifOpen(false)}
      >
        <div className="space-y-3">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="text-xs font-semibold text-[#87102A] inline-flex items-center gap-1"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Mark all read</span>
            </button>
          </div>
          <div className="divide-y divide-[#E5E7EB] border border-[#E5E7EB] rounded-xl overflow-hidden">
            {notifications.map((n) => (
              <div key={n.id} className={`p-3 space-y-0.5 ${n.read ? 'bg-white' : 'bg-[#F7E8ED]/35'}`}>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#202124]">{n.title}</p>
                  <span className="text-[10px] font-mono text-[#6B7280] shrink-0">
                    {n.timestamp}
                  </span>
                </div>
                <p className="text-xs text-[#6B7280]">{n.message}</p>
              </div>
            ))}
          </div>
        </div>
      </ChannelSheetModal>
    </div>
  );
}
