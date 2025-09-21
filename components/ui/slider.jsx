import React from 'react';

export function Slider({ value = [50], onValueChange = () => {}, max = 100, step = 1, className = '' }) {
  const v = Array.isArray(value) ? value[0] : Number(value) || 0;
  const handle = (e) => {
    const num = Number(e.target.value);
    onValueChange([num]);
  };
  return (
    <input
      type="range"
      min={0}
      max={max}
      step={step}
      value={v}
      onChange={handle}
      className={`w-full ${className}`}
    />
  );
}

export default Slider;


