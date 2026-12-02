import React from 'react';

interface InitialsAvatarProps {
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  role?: 'customer' | 'technician' | 'admin';
}

const BG_COLORS = [
  'bg-blue-600 text-white',
  'bg-emerald-600 text-white',
  'bg-indigo-600 text-white',
  'bg-amber-600 text-white',
  'bg-purple-600 text-white',
  'bg-sky-600 text-white',
  'bg-teal-600 text-white',
];

export const getInitials = (name: string): string => {
  if (!name || typeof name !== 'string') return 'LR';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export const InitialsAvatar: React.FC<InitialsAvatarProps> = ({
  name,
  size = 'md',
  className = '',
  role,
}) => {
  const initials = getInitials(name);

  // Generate deterministic color based on name
  let hash = 0;
  for (let i = 0; i < (name || '').length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const colorIndex = Math.abs(hash) % BG_COLORS.length;
  const colorClass = BG_COLORS[colorIndex];

  const sizeClasses = {
    sm: 'w-8 h-8 text-xs font-bold',
    md: 'w-11 h-11 text-sm font-extrabold',
    lg: 'w-14 h-14 text-base font-extrabold',
    xl: 'w-20 h-20 text-xl font-black',
  };

  return (
    <div
      className={`rounded-2xl flex items-center justify-center select-none shadow-xs shrink-0 transition-transform ${sizeClasses[size]} ${colorClass} ${className}`}
      aria-label={name}
      title={name}
    >
      <span className="tracking-tight">{initials}</span>
    </div>
  );
};
