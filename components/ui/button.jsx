import React from 'react';

export function Button({ children, className = '', variant = 'default', size = 'md', disabled = false, ...rest }) {
  const base = 'inline-flex items-center justify-center rounded-md border text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none';
  const variants = {
    default: 'bg-gray-900 text-white hover:bg-gray-800 border-transparent',
    outline: 'bg-transparent text-gray-800 border-gray-300 hover:bg-gray-50',
    ghost: 'bg-transparent text-gray-700 hover:bg-gray-100 border-transparent'
  };
  const sizes = { sm: 'h-8 px-3', md: 'h-10 px-4', lg: 'h-12 px-6' };
  return (
    <button disabled={disabled} className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...rest}>
      {children}
    </button>
  );
}

export default Button;


