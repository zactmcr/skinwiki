'use client';

import React from 'react';

interface ProgressRingProps {
  progress: number; // 0 to 100
  size?: number;
  strokeWidth?: number;
  label?: string;
  subLabel?: string;
}

export default function ProgressRing({ 
  progress, 
  size = 160, 
  strokeWidth = 12, 
  label = "Skin Health",
  subLabel = "Daily Completion"
}: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background Ring */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="transparent"
          className="text-stone-100"
        />
        {/* Progress Ring */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={circumference}
          style={{ strokeDashoffset: offset, transition: 'stroke-dashoffset 0.5s ease-in-out' }}
          strokeLinecap="round"
          className="text-teal-500"
        />
      </svg>
      
      {/* Center Labels */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
        <span className="text-[8px] md:text-[9px] font-black uppercase tracking-[0.15em] text-stone-400 mb-0.5 leading-none">
          {label}
        </span>
        <span className="text-2xl md:text-3xl font-black text-stone-900 leading-none tabular-nums">
          {Math.round(progress)}%
        </span>
        <span className="text-[8px] font-bold text-stone-500 mt-1 leading-tight max-w-[80px]">
          {subLabel}
        </span>
      </div>
    </div>
  );
}
