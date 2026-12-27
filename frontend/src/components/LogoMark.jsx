import React from 'react';

export default function LogoMark({ className = 'w-9 h-9' }) {
  return (
    <img
      src="/logo-tps3r.png"
      alt="Logo TPS 3R Jembarmanah"
      className={`${className} rounded-xl object-cover shadow-xs bg-white`}
    />
  );
}
