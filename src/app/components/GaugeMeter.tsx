import React from 'react';

interface GaugeMeterProps {
  value: number; // 0-100
  size?: number;
  label?: string;
  showValue?: boolean;
}

export function GaugeMeter({ value, size = 200, label, showValue = true }: GaugeMeterProps) {
  const strokeWidth = 14; // Slightly thicker
  const radius = (size - strokeWidth) / 2 - 8; // Adjust for glow padding
  const circumference = Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  // Determine color based on value
  const getColor = () => {
    if (value >= 70) return 'url(#redGradient)';
    if (value >= 40) return 'url(#amberGradient)';
    return 'url(#greenGradient)';
  };

  const getStatusColor = () => {
    if (value >= 70) return 'text-rose-500';
    if (value >= 40) return 'text-amber-500';
    return 'text-emerald-500';
  };

  const getStatusText = () => {
    if (value >= 70) return 'Critical';
    if (value >= 40) return 'Moderate';
    return 'Healthy';
  };

  return (
    <div className="flex flex-col items-center relative">
      {/* Container with extra overflow for glow */}
      <svg width={size} height={size * 0.65} className="overflow-visible filter drop-shadow-xl">
        <defs>
          {/* Glowing Shadow Filter */}
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>

          {/* Green Gradient */}
          <linearGradient id="greenGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#10B981" />
            <stop offset="50%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
          
          {/* Amber Gradient */}
          <linearGradient id="amberGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="50%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
          
          {/* Red Gradient */}
          <linearGradient id="redGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#EF4444" />
            <stop offset="50%" stopColor="#F87171" />
            <stop offset="100%" stopColor="#DC2626" />
          </linearGradient>
        </defs>

        {/* Background Arc */}
        <path
          d={`M ${strokeWidth/2 + 8} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - strokeWidth/2 - 8} ${size / 2}`}
          fill="none"
          stroke="#E5E7EB"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          className="dark:stroke-slate-800/80 stroke-opacity-50"
        />

        {/* Foreground Arc with Glow */}
        <path
          d={`M ${strokeWidth/2 + 8} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - strokeWidth/2 - 8} ${size / 2}`}
          fill="none"
          stroke={getColor()}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          filter="url(#glow)"
          style={{
            transition: 'stroke-dashoffset 1.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
          }}
        />

        {/* Center Value */}
        {showValue && (
          <>
            <text
              x={size / 2}
              y={size / 2 - 15}
              textAnchor="middle"
              className="text-4xl sm:text-5xl fill-slate-900 dark:fill-white font-bold tracking-tighter"
              style={{ fontWeight: 700 }}
            >
              {Math.round(value)}<tspan fontSize="20" dy="-12" className="fill-slate-500">%</tspan>
            </text>
            <text
              x={size / 2}
              y={size / 2 + 15}
              textAnchor="middle"
              className={`text-sm sm:text-base font-semibold tracking-wide uppercase ${getStatusColor()}`}
              style={{ fontWeight: 600 }}
            >
              {getStatusText()}
            </text>
          </>
        )}
      </svg>
      
      {label && (
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-2 text-center tracking-wide uppercase">{label}</p>
      )}
    </div>
  );
}
