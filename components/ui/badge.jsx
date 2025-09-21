import React from 'react';

export function Badge({ children, className = '', variant = 'default' }) {
  const base = 'inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium';
  const variants = {
    default: 'bg-gray-100 text-gray-800 border-gray-200',
    outline: 'bg-transparent text-gray-700 border-gray-300'
  };
  return <span className={`${base} ${variants[variant]} ${className}`}>{children}</span>;
}

export default Badge;


