import React from 'react';

interface GrabLogoProps {
  variant?: 'color' | 'white';
  showDriverTag?: boolean;
  className?: string;
}

/**
 * Custom crisp vector Grab Driver wordmark inspired by the Grab double-line geometric identity.
 */
export const GrabLogo: React.FC<GrabLogoProps> = ({
  variant = 'color',
  showDriverTag = true,
  className = '',
}) => {
  const primaryFill = variant === 'white' ? '#FFFFFF' : '#00B14F';
  const accentFill = variant === 'white' ? 'rgba(255,255,255,0.85)' : '#00873C';
  const driverTextColor = variant === 'white' ? 'text-white/90' : 'text-[#111C16]';

  return (
    <div className={`inline-flex items-center gap-2 select-none shrink-0 ${className}`}>
      <svg
        width="74"
        height="28"
        viewBox="0 0 112 42"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Grab"
        className="h-7 w-auto shrink-0"
      >
        {/* Stylized double-stroke Grab geometric emblem + wordmark */}
        <path
          d="M22.5 8.5C14.2 8.5 8 14.3 8 21.8C8 29.4 14 35 22.2 35C28.8 35 34.4 31.3 35.4 24.4V20.5H21.8V25.2H29.4C28.5 28.4 25.8 30.1 22.3 30.1C17.1 30.1 13.7 26.7 13.7 21.8C13.7 16.9 17.2 13.4 22.5 13.4C25.9 13.4 28.4 14.9 30 17.2L34.3 13.9C31.7 10.4 27.6 8.5 22.5 8.5Z"
          fill={primaryFill}
        />
        <path
          d="M22.5 11C15.8 11 10.8 15.6 10.8 21.8C10.8 28 15.6 32.5 22.2 32.5"
          stroke={variant === 'white' ? '#00B14F' : '#FFFFFF'}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* r */}
        <path
          d="M40.2 15.2H45.4V18.8C46.8 16.1 49.4 14.8 52.6 14.8V20.2C48.3 19.9 45.8 22 45.8 26.2V34.5H40.2V15.2Z"
          fill={primaryFill}
        />
        {/* a */}
        <path
          d="M65.8 14.8C61.3 14.8 57.6 16.5 55.6 19.3L59.5 22.1C60.8 20.4 62.9 19.5 65.4 19.5C68.2 19.5 69.9 20.8 69.9 22.8V23.3H63.5C57.9 23.3 54.4 25.9 54.4 29.8C54.4 33.4 57.4 35.3 61.9 35.3C65.2 35.3 68 34 69.7 31.8V34.5H75.1V23.1C75.1 17.8 71.5 14.8 65.8 14.8ZM69.9 27.6C69.9 29.9 67.4 31.3 63.7 31.3C61.3 31.3 59.9 30.5 59.9 29.2C59.9 27.7 61.5 26.8 64.4 26.8H69.9V27.6Z"
          fill={primaryFill}
        />
        {/* b */}
        <path
          d="M80.5 7.5H86.1V17.4C87.9 15.6 90.4 14.8 93.2 14.8C98.9 14.8 103.5 19.2 103.5 25C103.5 30.8 98.9 35.2 93.2 35.2C90.3 35.2 87.8 34.2 86.1 32.3V34.5H80.5V7.5ZM92 30.4C95.4 30.4 97.8 28.2 97.8 25C97.8 21.8 95.4 19.6 92 19.6C88.5 19.6 86 21.8 86 25C86 28.2 88.5 30.4 92 30.4Z"
          fill={primaryFill}
        />
        {/* Signature speed dot accent */}
        <circle cx="107.5" cy="31.5" r="2.8" fill={accentFill} />
      </svg>
      {showDriverTag && (
        <span
          className={`text-sm font-bold tracking-tight whitespace-nowrap ${driverTextColor}`}
        >
          Driver
        </span>
      )}
    </div>
  );
};
