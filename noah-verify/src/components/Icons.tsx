import React from "react";

export const Check: React.FC<{ color: string; size?: number }> = ({ color, size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="11" fill={color} opacity={0.18} />
    <path d="M6.5 12.5l3.5 3.5 7.5-8" stroke={color} strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Flag: React.FC<{ color: string; size?: number }> = ({ color, size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="11" fill={color} opacity={0.18} />
    <path d="M8 18V6m0 0h8l-2 3 2 3H8" stroke={color} strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Warn: React.FC<{ color: string; size?: number }> = ({ color, size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="11" fill={color} opacity={0.18} />
    <path d="M12 7v6M12 16.5v.5" stroke={color} strokeWidth={2.6} fill="none" strokeLinecap="round" />
  </svg>
);

export const Search: React.FC<{ color: string; size?: number }> = ({ color, size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <circle cx="10.5" cy="10.5" r="6.5" stroke={color} strokeWidth={2.2} fill="none" />
    <path d="M15.5 15.5L20 20" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
  </svg>
);
