import React, { useState } from 'react';
import { Bell, CheckCheck, MessageCircle, Smartphone } from 'lucide-react';
import { useEcosystem } from '../context/EcosystemContext';

export function NotificationCenter() {
  const { notifications, markNotificationsRead } = useEcosystem();
  const [filter, setFilter] = useState<'All' | 'WhatsApp' | 'SMS' | 'App'>('All');

  const items =
    filter === 'All'
      ? notifications
      : notifications.filter((n) => n.channel === filter);

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#111315]">
            Notification &amp; Communication Centre
          </h1>
          <p className="text-xs text-[#475467] mt-0.5">
            Simulated WhatsApp Cloud API templates, SMS OTP alerts, and workflow status updates
          </p>
        </div>
        <button
          type="button"
          onClick={markNotificationsRead}
          className="min-h-[40px] px-3.5 rounded-xl border border-[#D0D5DD] bg-white hover:bg-[#F7F8FA] text-xs font-semibold text-[#111315] inline-flex items-center gap-1.5 self-start"
        >
          <CheckCheck className="w-4 h-4 text-[#15803D]" />
          <span>Mark All Read</span>
        </button>
      </div>

      <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#E4E7EC]/70 w-fit">
        {(['All', 'WhatsApp', 'SMS', 'App'] as const).map((ch) => (
          <button
            key={ch}
            type="button"
            onClick={() => setFilter(ch)}
            className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold transition-colors ${
              filter === ch ? 'bg-white text-[#111315] shadow-xs' : 'text-[#475467]'
            }`}
          >
            {ch}
          </button>
        ))}
      </div>

      <div className="rounded-2xl bg-white border border-[#E4E7EC] divide-y divide-[#F2F4F7] overflow-hidden">
        {items.map((item) => (
          <div
            key={item.id}
            className={`p-4 flex items-start justify-between gap-3 ${
              item.read ? 'bg-white' : 'bg-[#F7F8FA]'
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  item.channel === 'WhatsApp'
                    ? 'bg-[#F0FDF4] text-[#15803D]'
                    : item.channel === 'SMS'
                    ? 'bg-[#FEF2F2] text-[#D71920]'
                    : 'bg-[#F2F4F7] text-[#111315]'
                }`}
              >
                {item.channel === 'WhatsApp' ? (
                  <MessageCircle className="w-4 h-4" />
                ) : item.channel === 'SMS' ? (
                  <Smartphone className="w-4 h-4" />
                ) : (
                  <Bell className="w-4 h-4" />
                )}
              </div>
              <div>
                <p className="text-xs text-[#667085]">
                  {item.channel} <span aria-hidden="true">·</span> {item.audience}{' '}
                  <span aria-hidden="true">·</span> {item.timestamp}
                </p>
                <p className="text-sm font-bold text-[#111315] mt-0.5">{item.title}</p>
                <p className="text-xs text-[#475467] mt-0.5">{item.message}</p>
              </div>
            </div>
            {!item.read && (
              <span className="text-[11px] font-semibold text-[#D71920] shrink-0">New</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
