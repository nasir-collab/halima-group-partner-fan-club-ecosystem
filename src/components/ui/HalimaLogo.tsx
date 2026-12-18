import React from 'react';

interface HalimaLogoProps {
  compact?: boolean;
  inverted?: boolean;
}

export function HalimaLogo({ compact = false, inverted = false }: HalimaLogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        width={compact ? 28 : 34}
        height={compact ? 28 : 34}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="36" height="36" rx="8" fill="#D71920" />
        <path
          d="M9.5 9.5H14V15.75H22V9.5H26.5V26.5H22V20.25H14V26.5H9.5V9.5Z"
          fill="#FFFFFF"
        />
        <rect x="14" y="16.5" width="8" height="3" fill="#111315" />
      </svg>
      <span
        className={`font-display font-bold tracking-tight ${
          compact ? 'text-base' : 'text-lg'
        } ${inverted ? 'text-white' : 'text-[#111315]'}`}
      >
        Halima <span className="text-[#D71920]">Group</span>
      </span>
    </span>
  );
}
