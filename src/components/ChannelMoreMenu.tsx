import React, { useState } from 'react';
import {
  ArrowLeft,
  BarChart2,
  Bell,
  CheckCircle2,
  ChevronRight,
  Gift,
  Globe,
  HelpCircle,
  LogOut,
  Map as MapIcon,
  MapPin,
  MoreHorizontal,
  Phone,
  Plus,
  User,
  Users,
} from 'lucide-react';
import { useChannel } from '../context/ChannelContext';
import { CHANNEL_REWARD_PERKS } from '../data/halimaData';
import { LANG_OPTIONS, TRANSLATIONS } from '../data/translations';
import { ChannelRole, Language } from '../types/ecosystem';
import { ChannelBadge } from './ChannelUI';

type MorePanel =
  | 'menu'
  | 'profile'
  | 'staff'
  | 'network_map'
  | 'help'
  | 'rewards';

interface ChannelMoreMenuProps {
  role: ChannelRole;
  scopeId: string;
  subtitle?: string;
  profileTitle?: string;
  reportsTitle?: string;
  staffTitle?: string;
  profileDetails: {
    heading: string;
    subheading: string;
    rows: { label: string; value: string }[];
    switcher?: React.ReactNode;
  };
  onOpenReports: () => void;
  onOpenNotifications: () => void;
}

export function ChannelMoreMenu({
  role,
  scopeId,
  subtitle = 'Business tools and help',
  profileTitle = 'Business profile',
  reportsTitle = 'Purchase reports',
  staffTitle = 'Staff management',
  profileDetails,
  onOpenReports,
  onOpenNotifications,
}: ChannelMoreMenuProps) {
  const {
    language,
    setLanguage,
    distributors,
    dealers,
    companyPOs,
    notifications,
    staffMembers,
    addStaffMember,
    toggleStaffActive,
    rewardPoints,
    claimedPerks,
    claimRewardPerk,
    setAuthStage,
  } = useChannel();

  const t = TRANSLATIONS[language];

  const [panel, setPanel] = useState<MorePanel>('menu');
  const [staffName, setStaffName] = useState('');
  const [staffRole, setStaffRole] = useState('');
  const [staffArea, setStaffArea] = useState('');
  const [rewardToast, setRewardToast] = useState('');

  const unreadCount = notifications.filter((n) => !n.read).length;
  const scopedStaff = staffMembers.filter(
    (s) => s.ownerScopeId === scopeId || (role === 'company_admin' && s.ownerScopeId === 'HQ')
  );

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffName.trim() || !staffRole.trim()) return;
    addStaffMember({
      ownerScopeId: role === 'company_admin' ? 'HQ' : scopeId,
      name: staffName.trim(),
      roleTitle: staffRole.trim(),
      phone: '+880 17XX-XXXX' + Math.floor(10 + Math.random() * 89),
      area: staffArea.trim() || 'Assigned Territory',
    });
    setStaffName('');
    setStaffRole('');
    setStaffArea('');
  };

  const handleClaimPerk = (title: string, cost: number) => {
    const ok = claimRewardPerk(title, cost);
    setRewardToast(
      ok
        ? `Claimed "${title}" (${cost} pts)!`
        : 'Not enough Channel OS points yet.'
    );
    window.setTimeout(() => setRewardToast(''), 3000);
  };

  // =========================================================================
  // SUB-PANEL: BUSINESS / ROLE PROFILE
  // =========================================================================
  if (panel === 'profile') {
    return (
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => setPanel('menu')}
          className="min-h-[38px] inline-flex items-center gap-1.5 text-xs font-semibold text-[#87102A]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.backToMore}</span>
        </button>

        <div className="rounded-2xl bg-white border border-[#E5E7EB] p-4 space-y-3.5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#87102A]">
              {profileTitle}
            </p>
            <h2 className="font-display text-lg font-bold text-[#202124] mt-0.5">
              {profileDetails.heading}
            </h2>
            <p className="text-xs text-[#6B7280]">{profileDetails.subheading}</p>
          </div>

          {profileDetails.switcher && <div>{profileDetails.switcher}</div>}

          <div className="divide-y divide-[#F3F4F6] border border-[#E5E7EB] rounded-xl overflow-hidden">
            {profileDetails.rows.map((r) => (
              <div
                key={r.label}
                className="px-3.5 py-2.5 bg-white flex items-center justify-between gap-3 text-xs"
              >
                <span className="text-[#6B7280]">{r.label}</span>
                <span className="font-semibold text-[#202124] text-right">{r.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // SUB-PANEL: STAFF MANAGEMENT
  // =========================================================================
  if (panel === 'staff') {
    return (
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => setPanel('menu')}
          className="min-h-[38px] inline-flex items-center gap-1.5 text-xs font-semibold text-[#87102A]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.backToMore}</span>
        </button>

        <div className="rounded-2xl bg-white border border-[#E5E7EB] p-4 space-y-3">
          <div>
            <h2 className="font-display text-base font-bold text-[#202124]">{staffTitle}</h2>
            <p className="text-xs text-[#6B7280]">
              Manage active team members &amp; route assignments ({scopedStaff.length})
            </p>
          </div>

          <form onSubmit={handleAddStaff} className="p-3 rounded-xl bg-[#F8F8F9] border border-[#E5E7EB] space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={staffName}
                onChange={(e) => setStaffName(e.target.value)}
                placeholder="Staff Name *"
                className="min-h-[40px] px-3 rounded-lg bg-white border border-[#E5E7EB] text-xs"
              />
              <input
                type="text"
                value={staffRole}
                onChange={(e) => setStaffRole(e.target.value)}
                placeholder="Role Title *"
                className="min-h-[40px] px-3 rounded-lg bg-white border border-[#E5E7EB] text-xs"
              />
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={staffArea}
                onChange={(e) => setStaffArea(e.target.value)}
                placeholder="Assigned Area / Beat"
                className="flex-1 min-h-[40px] px-3 rounded-lg bg-white border border-[#E5E7EB] text-xs"
              />
              <button
                type="submit"
                className="min-h-[40px] px-3.5 rounded-lg bg-[#87102A] text-white text-xs font-semibold inline-flex items-center gap-1 shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
          </form>

          {scopedStaff.length === 0 ? (
            <p className="text-xs text-[#6B7280] py-2">No staff added yet for this account.</p>
          ) : (
            <div className="divide-y divide-[#F3F4F6] border border-[#E5E7EB] rounded-xl overflow-hidden">
              {scopedStaff.map((st) => (
                <div key={st.id} className="p-3 bg-white flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#202124] truncate">{st.name}</p>
                    <p className="text-[11px] text-[#6B7280] truncate">
                      {st.roleTitle} · {st.area}
                    </p>
                    <p className="text-[10px] font-mono text-[#6B7280]">{st.phone}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleStaffActive(st.id)}
                    className={`min-h-[32px] px-2.5 rounded-full text-[11px] font-semibold border shrink-0 ${
                      st.active
                        ? 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]'
                        : 'bg-[#F3F4F6] text-[#6B7280] border-[#E5E7EB]'
                    }`}
                  >
                    {st.active ? 'Active' : 'Paused'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // SUB-PANEL: NETWORK MAP
  // =========================================================================
  if (panel === 'network_map') {
    const visibleDealers =
      role === 'distributor'
        ? dealers.filter((d) => d.distributorId === scopeId)
        : dealers;

    return (
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => setPanel('menu')}
          className="min-h-[38px] inline-flex items-center gap-1.5 text-xs font-semibold text-[#87102A]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.backToMore}</span>
        </button>

        <div className="rounded-2xl bg-white border border-[#E5E7EB] overflow-hidden">
          <div className="relative h-36 bg-[#F3ECEE] flex items-center justify-center overflow-hidden">
            <svg className="absolute inset-0 w-full h-full opacity-55" viewBox="0 0 400 150">
              <path
                d="M0 35 H400 M0 75 H400 M0 115 H400 M80 0 V150 M160 0 V150 M240 0 V150 M320 0 V150"
                stroke="#DFC4CC"
                strokeWidth="1"
              />
              <path
                d="M40 120 Q 150 45 230 80 T 370 35"
                stroke="#87102A"
                strokeWidth="2.5"
                strokeDasharray="5 4"
                fill="none"
              />
            </svg>
            <div className="relative z-10 flex items-center gap-2 px-3.5 py-2 rounded-full bg-white border border-[#E5E7EB] shadow-sm text-xs font-semibold text-[#202124]">
              <MapPin className="w-4 h-4 text-[#87102A]" />
              <span>
                Cumilla Plant → {distributors.length} Hubs → {visibleDealers.length} Dealers
              </span>
            </div>
          </div>

          <div className="p-4 space-y-2.5">
            <h2 className="font-display text-sm font-bold text-[#202124]">
              Halima Brands Coverage Nodes
            </h2>
            <div className="divide-y divide-[#F3F4F6] border border-[#E5E7EB] rounded-xl overflow-hidden">
              {distributors.map((hub) => {
                const hubDealers = dealers.filter((d) => d.distributorId === hub.distributorId);
                const hubPOs = companyPOs.filter((p) => p.distributorId === hub.distributorId);
                return (
                  <div key={hub.id} className="p-3 bg-white flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#202124] truncate">
                        {hub.businessName}
                      </p>
                      <p className="text-[11px] text-[#6B7280] truncate">
                        {hub.city} · {hub.territory}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <ChannelBadge tone="crimson" label={`${hubDealers.length} Dealers`} />
                      <p className="text-[10px] font-mono text-[#6B7280] mt-0.5">
                        {hubPOs.length} POs
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // SUB-PANEL: HELP CENTRE
  // =========================================================================
  if (panel === 'help') {
    const faqs = [
      {
        q: 'How does Dealer Order Merge work?',
        a: 'Distributors filter incoming mapped-retailer orders by Daily/Weekly or date range, review the consolidated SKU totals, and submit one Company PO to Halima Brands.',
      },
      {
        q: 'Why are dealer phone numbers masked?',
        a: 'Channel OS enforces privacy governance by masking dealer contact numbers (+880 17XX-XXXX20) across order selection and merged reviews.',
      },
      {
        q: 'Where are Halima Brands orders fulfilled from?',
        a: 'All confirmed Distributor POs route to the Halima Group Cumilla Plant & Regional Distribution Hubs across Bangladesh.',
      },
    ];

    return (
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => setPanel('menu')}
          className="min-h-[38px] inline-flex items-center gap-1.5 text-xs font-semibold text-[#87102A]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.backToMore}</span>
        </button>

        <div className="rounded-2xl bg-white border border-[#E5E7EB] p-4 space-y-3">
          <div>
            <h2 className="font-display text-base font-bold text-[#202124]">Help centre</h2>
            <p className="text-xs text-[#6B7280]">
              Halima Brands Partner Care · Sun–Thu, 9:00 AM – 6:00 PM BST
            </p>
          </div>

          <div className="p-3 rounded-xl bg-[#F7E8ED]/60 border border-[#EED2DC] flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#87102A] flex items-center gap-1.5">
              <Phone className="w-4 h-4" />
              <span>Partner Care Desk</span>
            </span>
            <span className="font-mono font-semibold text-[#202124]">+880 1700-425462</span>
          </div>

          <div className="space-y-2">
            {faqs.map((f) => (
              <div key={f.q} className="p-3 rounded-xl bg-[#F8F8F9] border border-[#E5E7EB] space-y-1">
                <p className="text-xs font-semibold text-[#202124]">{f.q}</p>
                <p className="text-xs text-[#6B7280] leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // SUB-PANEL: REWARDS & TRADE LOYALTY
  // =========================================================================
  if (panel === 'rewards') {
    return (
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => setPanel('menu')}
          className="min-h-[38px] inline-flex items-center gap-1.5 text-xs font-semibold text-[#87102A]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.backToMore}</span>
        </button>

        <div className="rounded-2xl bg-white border border-[#E5E7EB] p-4 space-y-3.5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#87102A]">
                Halima Channel Rewards
              </p>
              <h2 className="font-display text-lg font-bold text-[#202124]">
                {rewardPoints} Points Available
              </h2>
            </div>
            <ChannelBadge tone="crimson" label="Gold Tier" />
          </div>

          {rewardToast && (
            <div className="p-2.5 rounded-xl bg-[#202124] text-white text-xs font-medium flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" />
              <span>{rewardToast}</span>
            </div>
          )}

          <div className="space-y-2.5">
            {CHANNEL_REWARD_PERKS.map((perk) => {
              const claimed = claimedPerks.includes(perk.title);
              return (
                <div
                  key={perk.id}
                  className="p-3.5 rounded-xl bg-[#F8F8F9] border border-[#E5E7EB] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[#87102A]">
                      {perk.category}
                    </span>
                    <span className="font-mono text-xs font-bold text-[#202124]">
                      {perk.pointsCost} pts
                    </span>
                  </div>
                  <p className="text-xs font-bold text-[#202124]">{perk.title}</p>
                  <p className="text-[11px] text-[#6B7280]">{perk.note}</p>
                  <button
                    type="button"
                    disabled={claimed}
                    onClick={() => handleClaimPerk(perk.title, perk.pointsCost)}
                    className="w-full min-h-[38px] rounded-lg bg-[#87102A] disabled:bg-[#15803D] text-white text-xs font-semibold"
                  >
                    {claimed ? 'Claimed in Demo' : `Redeem · ${perk.pointsCost} pts`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // MAIN MORE SCREEN (EXACT MATCH TO REFERENCE SCREENSHOT)
  // =========================================================================
  const menuItems: {
    key: string;
    label: string;
    icon: typeof User;
    badge?: string;
    onClick: () => void;
  }[] = [
    {
      key: 'profile',
      label: profileTitle,
      icon: User,
      onClick: () => setPanel('profile'),
    },
    {
      key: 'reports',
      label: reportsTitle,
      icon: BarChart2,
      onClick: onOpenReports,
    },
    {
      key: 'staff',
      label: staffTitle,
      icon: Users,
      onClick: () => setPanel('staff'),
    },
    {
      key: 'network',
      label: t.networkMap,
      icon: MapIcon,
      onClick: () => setPanel('network_map'),
    },
    {
      key: 'help',
      label: t.helpCentre,
      icon: HelpCircle,
      onClick: () => setPanel('help'),
    },
    {
      key: 'notifications',
      label: t.notifications,
      icon: Bell,
      badge: unreadCount > 0 ? `${unreadCount}` : undefined,
      onClick: onOpenNotifications,
    },
    {
      key: 'rewards',
      label: t.rewards,
      icon: Gift,
      onClick: () => setPanel('rewards'),
    },
  ];

  return (
    <div className="space-y-3">
      {/* Header matching uploaded screenshot */}
      <div className="flex items-center justify-between gap-2 px-0.5 pt-1 pb-1">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-[#F7E8ED] text-[#87102A] flex items-center justify-center shrink-0">
            <MoreHorizontal className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-xl font-bold text-[#202124] leading-tight">
              {t.moreTitle}
            </h1>
            <p className="text-xs text-[#6B7280] truncate">{subtitle}</p>
          </div>
        </div>

        {/* Multi-language dropdown: English & বাংলা (Bangladeshi) */}
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white border border-[#E5E7EB] shrink-0">
          <Globe className="w-3.5 h-3.5 text-[#87102A] shrink-0" />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as Language)}
            aria-label={t.languageLabel}
            className="bg-transparent text-xs font-semibold text-[#202124] focus:outline-none cursor-pointer"
          >
            {LANG_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Stacked Rounded Action Cards */}
      <div className="space-y-2.5">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              onClick={item.onClick}
              className="w-full min-h-[60px] px-4 py-3.5 rounded-2xl bg-white border border-[#E5E7EB] shadow-[0px_1px_2px_0px_rgba(0,0,0,0.04)] hover:border-[#87102A]/40 transition-colors flex items-center justify-between gap-3 text-left"
            >
              <span className="flex items-center gap-3.5 min-w-0">
                <Icon className="w-5 h-5 text-[#87102A] shrink-0" />
                <span className="text-[15px] font-semibold text-[#202124] truncate">
                  {item.label}
                </span>
              </span>
              <span className="flex items-center gap-2 shrink-0">
                {item.badge && (
                  <span className="min-w-[20px] h-[20px] px-1.5 rounded-full bg-[#F7E8ED] text-[#87102A] text-[11px] font-mono font-bold flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
                <ChevronRight className="w-4 h-4 text-[#6B7280]" />
              </span>
            </button>
          );
        })}

        {/* Outlined Crimson Logout Card */}
        <button
          type="button"
          onClick={() => setAuthStage('role_select')}
          className="w-full min-h-[60px] px-4 py-3 rounded-2xl bg-white border border-[#87102A]/50 hover:bg-[#F7E8ED]/30 transition-colors flex items-center justify-between gap-3 text-left"
        >
          <span className="flex items-center gap-3.5">
            <span className="w-10 h-10 rounded-xl bg-[#F7E8ED] text-[#87102A] flex items-center justify-center shrink-0">
              <LogOut className="w-5 h-5" />
            </span>
            <span className="text-[15px] font-semibold text-[#87102A]">{t.logout}</span>
          </span>
          <ChevronRight className="w-4 h-4 text-[#87102A] shrink-0" />
        </button>
      </div>
    </div>
  );
}
