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
import { LANG_OPTIONS, TRANSLATIONS } from '../data/translations';
import { ChannelRole, Language } from '../types/ecosystem';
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
    setLanguage,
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
  const t = TRANSLATIONS[language];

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
        <span className="font-semibold text-[#202124]">Halima Brands · {t.channelOs}</span>
        <div className="flex items-center gap-2">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as Language)}
            aria-label={t.languageLabel}
            className="bg-white border border-[#D5D9E0] rounded-md px-1.5 py-0.5 text-[11px] font-medium text-[#202124] focus:outline-none cursor-pointer"
          >
            {LANG_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => setAuthStage('role_select')}
            className="font-medium text-[#87102A] hover:underline"
          >
            {t.switchRole}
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

      {/* Centered Mobile Prototype Frame */}
      <div className="w-full sm:max-w-[420px] min-h-screen sm:min-h-[820px] sm:max-h-[860px] bg-[#F8F8F9] sm:rounded-[28px] sm:border sm:border-[#D5D9E0] sm:shadow-2xl flex flex-col overflow-hidden">
        {renderActiveScreen()}
      </div>

      {/* Channel OS Menu & Role Switcher Modal */}
      <ChannelSheetModal
        open={menuOpen}
        title={`Halima Brands · ${t.channelOs}`}
        onClose={() => setMenuOpen(false)}
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#F8F8F9] border border-[#E5E7EB]">
            <span className="text-xs font-semibold text-[#202124] flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-[#87102A]" />
              <span>{t.languageLabel}</span>
            </span>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              aria-label={t.languageLabel}
              className="min-h-[36px] px-2.5 rounded-lg bg-white border border-[#E5E7EB] text-xs font-semibold text-[#87102A] focus:outline-none cursor-pointer"
            >
              {LANG_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
              {t.switchRole}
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
              <span>{t.roleDistributor}</span>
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
              <span>{t.roleDealer}</span>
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
              <span>{t.roleSales}</span>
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
              <span>{t.roleHq}</span>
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
              <span>{t.firstPageSplash}</span>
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
              <span>{t.resetDemo}</span>
            </button>
          </div>
        </div>
      </ChannelSheetModal>

      {/* Notifications Sheet */}
      <ChannelSheetModal
        open={notifOpen}
        title={t.notifications}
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
              <span>{t.markAllRead}</span>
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
