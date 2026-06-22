// components/Badge.tsx
import React from 'react';
import clsx from 'clsx';

export type Status = 'success' | 'error' | 'warning' | 'info' | 'default';

interface BadgeProps {
  status: Status;
  children: React.ReactNode;
}

const getStatusColor = (status: Status) => {
  switch (status) {
    case 'success':
      return 'bg-[#DFF1DF] text-[#2E8C2C]';
    case 'error':
      return 'bg-[#FFE8E8] text-[#CC1A07]';
    case 'warning':
      return 'bg-yellow-100 text-yellow-800';
    case 'info':
      return 'bg-[#DBEAFE] text-[#3656C3]';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export const Badge: React.FC<BadgeProps> = ({ status, children }) => (
  <span
    className={clsx(
      'inline-flex items-center py-[5px] px-[8px] rounded text-[13px] font-medium',
      getStatusColor(status)
    )}
  >
    {children}
  </span>
);

export default Badge;
