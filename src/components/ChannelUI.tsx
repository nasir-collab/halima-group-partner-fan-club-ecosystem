import React, { useEffect } from 'react';
import { ArrowLeft, Bell, Menu, X } from 'lucide-react';
import halimaLogo from '../assets/images/halima-group-logo.png';

export function ChannelBadge({
  tone,
  label,
}: {
  tone: 'crimson' | 'green' | 'amber' | 'neutral';
  label: string;
}) {
  const styles = {
    crimson: 'bg-[#FEECEC] text-[#E30606] border-[#FBCACA]',
    green: 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]',
    amber: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
    neutral: 'bg-[#F3F4F6] text-[#374151] border-[#E5E7EB]',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-semibold whitespace-nowrap ${styles[tone]}`}
    >
      {label}
    </span>
  );
}

export function ChannelAppBar({
  title,
  showBack,
  onBack,
  onOpenMenu,
  unreadCount,
  onOpenNotifications,
}: {
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
  onOpenMenu?: () => void;
  unreadCount: number;
  onOpenNotifications: () => void;
}) {
  return (
    <header
      className="sticky top-0 z-20 h-16 px-4 text-white flex items-center justify-between gap-2 shrink-0"
      style={{
        backgroundImage:
          'linear-gradient(166deg, #B50505 0%, #E30606 45%, #8F0404 100%)',
      }}
    >
      {showBack ? (
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="min-h-[44px] min-w-[44px] -ml-2 rounded-xl hover:bg-white/10 flex items-center justify-center shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
      ) : (
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open more menu"
          className="min-h-[44px] min-w-[44px] -ml-2 rounded-xl hover:bg-white/10 flex items-center justify-center shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>
      )}

      <div className="flex-1 flex items-center justify-center min-w-0">
        {title ? (
          <p className="font-display font-semibold text-[15px] text-white truncate">{title}</p>
        ) : (
          <img
            src={halimaLogo}
            alt="Halima Group"
            className="h-8 w-auto object-contain select-none"
          />
        )}
      </div>

      <button
        type="button"
        onClick={onOpenNotifications}
        aria-label="Notifications"
        className="relative min-h-[44px] min-w-[44px] -mr-2 rounded-xl hover:bg-white/10 flex items-center justify-center shrink-0"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-2 right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-white text-[#E30606] text-[10px] font-mono font-bold flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>
    </header>
  );
}

export function ChannelSheetModal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[420px] bg-white rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] max-h-[86vh] flex flex-col overflow-hidden shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden w-10 h-1.5 bg-[#D1D5DB] rounded-full mx-auto mt-3" />
        <div className="px-5 py-3.5 border-b border-[#E5E7EB] flex items-center justify-between gap-3">
          <h3 className="font-display font-bold text-base text-[#202124] truncate">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-h-[40px] min-w-[40px] -mr-2 flex items-center justify-center rounded-xl text-[#6B7280] hover:bg-[#F3F4F6]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4 sm:p-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
