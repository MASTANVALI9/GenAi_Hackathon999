import React from 'react';

export function Input({ className = '', ...rest }) {
  return (
    <input
      className={`h-10 w-full rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`}
      {...rest}
    />
  );
}

export default Input;


