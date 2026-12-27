import React from 'react';

interface BrandMarkProps {
  size?: number;
  variant?: 'default' | 'light';
}

export const BrandMark: React.FC<BrandMarkProps> = ({ size = 36, variant = 'default' }) => {
  const isLight = variant === 'light';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
      aria-hidden="true"
    >
      <rect
        width="40"
        height="40"
        rx="11"
        fill={isLight ? 'rgba(255,255,255,0.16)' : '#047857'}
        stroke={isLight ? 'rgba(255,255,255,0.32)' : 'none'}
        strokeWidth="1"
      />
      <path
        d="M11 25.5C11 21.5 14.2 19 20 19C25.8 19 29 16.5 29 12.5"
        stroke="#F59E0B"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M12.5 14.5C14.8 11.8 17.8 10.5 21 10.5C25.8 10.5 29 13.7 29 18.5C29 24.2 24.8 29 19 29C15.4 29 12.5 27.6 11 25.5"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="29" cy="12.5" r="2.6" fill="#00B386" stroke="#FFFFFF" strokeWidth="1.2" />
    </svg>
  );
};
