import React from 'react';
import {
  ArrowRight,
  Building2,
  ClipboardList,
  LogIn,
  MessageCircle,
  ShieldCheck,
  Store,
  UserCheck,
} from 'lucide-react';
import { useEcosystem } from '../context/EcosystemContext';
import { COPY } from '../data/i18n';
import { HALIMA_IMAGES, HALIMA_PRODUCTS } from '../data/seedData';
import { HalimaLogo } from './ui/HalimaLogo';

export function WelcomeScreen() {
  const { language, navigate, setRole, distributors, retailers, fanMembers, mobileFramePreview } =
    useEcosystem();
  const t = COPY[language];

  const approvedDistributors = distributors.filter((d) => d.stage === 'approved').length;
  const approvedRetailers = retailers.filter((r) => r.status === 'approved').length;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Hero Banner: Balanced editorial split on desktop, clean vertical stack on 390px mobile */}
      <section className="rounded-2xl bg-[#111315] text-white overflow-hidden border border-[#272A2E]">
        <div
          className={`grid grid-cols-1 ${
            mobileFramePreview ? '' : 'lg:grid-cols-12 lg:items-stretch'
          }`}
        >
          <div
            className={`${
              mobileFramePreview ? '' : 'lg:col-span-7'
            } p-6 sm:p-8 flex flex-col justify-between gap-6`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <HalimaLogo inverted />
                <span className="text-xs font-medium text-[#D1D5DB]">
                  Cumilla &amp; Dhaka · Est. 2010
                </span>
              </div>

              <div className="space-y-2.5 pt-1">
                <p className="text-xs font-semibold tracking-wide text-[#F87171]">
                  {t.brandTagline}
                </p>
                <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white leading-[1.15] text-balance">
                  {t.heroHeadline}
                </h1>
                <p className="text-sm sm:text-base text-[#D1D5DB] leading-relaxed max-w-xl">
                  {t.heroSubhead}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('distributor_apply')}
                className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#D71920] hover:bg-[#B01117] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <span>{t.applyDistribution}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('distributor_track')}
                className="min-h-[48px] px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <ClipboardList className="w-4 h-4" />
                <span>{t.trackApplication}</span>
              </button>
            </div>
          </div>

          <div
            className={`${
              mobileFramePreview ? 'h-48' : 'lg:col-span-5 h-56 lg:h-auto'
            } relative overflow-hidden bg-[#1D2024]`}
          >
            <img
              src={HALIMA_IMAGES.retailStorefront}
              alt="Halima Group authorised retail partner storefront in Bangladesh"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#111315]/85 via-[#111315]/25 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 text-white">
              <p className="text-xs font-medium text-[#E5E7EB]">
                Halima Telecom · Halima Mobile · Halima Electronics · Halima Gadgets
              </p>
              <p className="text-sm font-semibold mt-0.5">
                Nationwide Distribution &amp; Retail Network
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Network Proof Strip: Adjacent to Hero Claim */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-white border border-[#E4E7EC]">
          <p className="text-xs text-[#667085]">Active Distributors</p>
          <p className="font-display text-2xl font-bold text-[#111315] tabular-nums mt-1">
            {approvedDistributors}
          </p>
          <p className="text-[11px] text-[#475467] mt-0.5">Demo partner hubs</p>
        </div>
        <div className="p-4 rounded-xl bg-white border border-[#E4E7EC]">
          <p className="text-xs text-[#667085]">Verified Retailers</p>
          <p className="font-display text-2xl font-bold text-[#111315] tabular-nums mt-1">
            {approvedRetailers}
          </p>
          <p className="text-[11px] text-[#475467] mt-0.5">Mapped retail shops</p>
        </div>
        <div className="p-4 rounded-xl bg-white border border-[#E4E7EC]">
          <p className="text-xs text-[#667085]">Fan Club Members</p>
          <p className="font-display text-2xl font-bold text-[#111315] tabular-nums mt-1">
            {fanMembers.length}
          </p>
          <p className="text-[11px] text-[#475467] mt-0.5">WhatsApp opt-in demo</p>
        </div>
        <div className="p-4 rounded-xl bg-white border border-[#E4E7EC]">
          <p className="text-xs text-[#667085]">Bangladesh Coverage</p>
          <p className="font-display text-2xl font-bold text-[#111315] tabular-nums mt-1">8</p>
          <p className="text-[11px] text-[#475467] mt-0.5">Divisions active</p>
        </div>
      </section>

      {/* Four Primary Entry Points */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-lg sm:text-xl font-bold text-[#111315]">
            Choose Your Ecosystem Journey
          </h2>
          <span className="text-xs text-[#667085]">4 Primary Portals</span>
        </div>

        <div
          className={`grid grid-cols-1 ${
            mobileFramePreview ? '' : 'sm:grid-cols-2 lg:grid-cols-4'
          } gap-3.5`}
        >
          {/* 1. Become a Distributor */}
          <button
            type="button"
            onClick={() => navigate('distributor_apply')}
            className="group text-left p-5 rounded-2xl bg-white border border-[#E4E7EC] hover:border-[#D71920] transition-colors flex flex-col justify-between gap-4 min-h-[140px]"
          >
            <div className="w-11 h-11 rounded-xl bg-[#D71920]/10 text-[#D71920] flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-base text-[#111315] group-hover:text-[#D71920] transition-colors">
                {t.entryDistributor}
              </h3>
              <p className="text-xs text-[#475467] mt-1 leading-relaxed">
                {t.entryDistributorSub}
              </p>
            </div>
          </button>

          {/* 2. Register as a Retailer */}
          <button
            type="button"
            onClick={() => navigate('retailer_apply')}
            className="group text-left p-5 rounded-2xl bg-white border border-[#E4E7EC] hover:border-[#D71920] transition-colors flex flex-col justify-between gap-4 min-h-[140px]"
          >
            <div className="w-11 h-11 rounded-xl bg-[#111315]/8 text-[#111315] flex items-center justify-center">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-base text-[#111315] group-hover:text-[#D71920] transition-colors">
                {t.entryRetailer}
              </h3>
              <p className="text-xs text-[#475467] mt-1 leading-relaxed">
                {t.entryRetailerSub}
              </p>
            </div>
          </button>

          {/* 3. Join Halima Fan Club */}
          <button
            type="button"
            onClick={() => navigate('fanclub_join')}
            className="group text-left p-5 rounded-2xl bg-white border border-[#E4E7EC] hover:border-[#16A34A] transition-colors flex flex-col justify-between gap-4 min-h-[140px]"
          >
            <div className="w-11 h-11 rounded-xl bg-[#16A34A]/10 text-[#16A34A] flex items-center justify-center">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-base text-[#111315] group-hover:text-[#15803D] transition-colors">
                {t.entryFanClub}
              </h3>
              <p className="text-xs text-[#475467] mt-1 leading-relaxed">
                {t.entryFanClubSub}
              </p>
            </div>
          </button>

          {/* 4. Existing Partner Login */}
          <button
            type="button"
            onClick={() => navigate('partner_login')}
            className="group text-left p-5 rounded-2xl bg-white border border-[#E4E7EC] hover:border-[#111315] transition-colors flex flex-col justify-between gap-4 min-h-[140px]"
          >
            <div className="w-11 h-11 rounded-xl bg-[#F2F4F7] text-[#111315] flex items-center justify-center">
              <LogIn className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-base text-[#111315]">
                {t.entryLogin}
              </h3>
              <p className="text-xs text-[#475467] mt-1 leading-relaxed">
                {t.entryLoginSub}
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Authentic Halima Group Product Portfolio */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-lg sm:text-xl font-bold text-[#111315]">
            Halima Group Product Portfolio
          </h2>
          <span className="text-xs text-[#667085]">Made in Bangladesh · Cumilla Plant</span>
        </div>

        <div
          className={`grid grid-cols-1 ${
            mobileFramePreview ? '' : 'sm:grid-cols-2 lg:grid-cols-3'
          } gap-4`}
        >
          {HALIMA_PRODUCTS.slice(0, 3).map((product) => (
            <div
              key={product.id}
              className="rounded-2xl bg-white border border-[#E4E7EC] overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] bg-[#F2F4F7] overflow-hidden">
                <img
                  src={product.image}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <p className="text-xs text-[#667085]">
                    {product.category} <span aria-hidden="true">·</span> {product.sku}
                  </p>
                  <h3 className="font-display font-bold text-base text-[#111315] mt-1">
                    {language === 'bn' ? product.nameBn : product.name}
                  </h3>
                  <p className="text-xs text-[#475467] mt-1.5">{product.highlights[0]}</p>
                </div>
                <p className="text-[11px] font-medium text-[#667085] pt-2 border-t border-[#F2F4F7]">
                  {product.illustrativeTier}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Stakeholder & Internal Operations Shortcuts */}
      <section className="rounded-2xl bg-white border border-[#E4E7EC] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-base text-[#111315]">
            Internal Operations &amp; Executive Walkthrough
          </h2>
          <p className="text-xs text-[#475467] mt-1">
            Switch directly into Field Sales Representative mobile workflows or the Management Approval Console.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setRole('sales_rep');
              navigate('sales_portal');
            }}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#D0D5DD] bg-white hover:bg-[#F7F8FA] text-xs font-semibold text-[#111315] inline-flex items-center gap-2 whitespace-nowrap"
          >
            <UserCheck className="w-4 h-4 text-[#D71920]" />
            <span>Field Sales App</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setRole('sales_head');
              navigate('admin_portal');
            }}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#111315] hover:bg-[#272A2E] text-white text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Management Console</span>
          </button>
        </div>
      </section>
    </div>
  );
}
