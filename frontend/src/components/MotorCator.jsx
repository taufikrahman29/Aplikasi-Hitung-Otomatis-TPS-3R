import React from 'react';
import { motion } from 'framer-motion';

/**
 * Custom 3-wheeled Motor Cator illustration for JEMBARMANAH 3R.
 * Supports subtle wheel rotation and suspension bounce for loading & empty states.
 */
export default function MotorCator({ className = 'w-28 h-20', rolling = true }) {
  return (
    <motion.svg
      viewBox="0 0 150 92"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      animate={rolling ? { y: [0, -1.5, 0] } : undefined}
      transition={rolling ? { duration: 1.6, repeat: Infinity, ease: 'easeInOut' } : undefined}
    >
      {/* Ground shadow */}
      <ellipse cx="75" cy="83" rx="58" ry="5" fill="#0f172a" fillOpacity="0.12" />

      {/* Rear Cargo Box (Bak Motor Cator) */}
      <rect
        x="14"
        y="24"
        width="66"
        height="38"
        rx="5"
        fill="#16a34a"
        stroke="#14532d"
        strokeWidth="2.5"
      />
      <rect x="20" y="29" width="54" height="27" rx="3" fill="#4ade80" fillOpacity="0.35" />

      {/* Recycle badge on cargo box */}
      <circle cx="47" cy="42.5" r="10.5" fill="#ffffff" fillOpacity="0.92" />
      <path d="M47 35L52 44H42L47 35Z" fill="#16a34a" />
      <circle cx="47" cy="44" r="2.6" fill="#22c55e" />

      {/* Frame & Rider Seat */}
      <path
        d="M80 48H98L108 32H118"
        stroke="#1e293b"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Seat */}
      <rect x="82" y="42" width="16" height="6" rx="3" fill="#334155" />
      {/* Handlebar & Windshield */}
      <path d="M108 32L116 20H122" stroke="#0d3e80" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="122" cy="36" r="4.5" fill="#facc15" stroke="#ca8a04" strokeWidth="1.5" />

      {/* Rear Wheel (Left) */}
      <motion.g
        style={{ originX: '34px', originY: '69px' }}
        animate={rolling ? { rotate: 360 } : undefined}
        transition={rolling ? { duration: 2.2, repeat: Infinity, ease: 'linear' } : undefined}
      >
        <circle cx="34" cy="69" r="11" fill="#1e293b" />
        <circle cx="34" cy="69" r="5" fill="#e2e8f0" />
        <line x1="34" y1="59" x2="34" y2="79" stroke="#64748b" strokeWidth="1.5" />
        <line x1="24" y1="69" x2="44" y2="69" stroke="#64748b" strokeWidth="1.5" />
      </motion.g>

      {/* Rear Inner Wheel (3rd wheel depth cue) */}
      <circle cx="62" cy="69" r="10" fill="#334155" />
      <circle cx="62" cy="69" r="4.5" fill="#cbd5e1" />

      {/* Front Wheel */}
      <motion.g
        style={{ originX: '116px', originY: '69px' }}
        animate={rolling ? { rotate: 360 } : undefined}
        transition={rolling ? { duration: 2.2, repeat: Infinity, ease: 'linear' } : undefined}
      >
        <circle cx="116" cy="69" r="11" fill="#1e293b" />
        <circle cx="116" cy="69" r="5" fill="#e2e8f0" />
        <line x1="116" y1="59" x2="116" y2="79" stroke="#64748b" strokeWidth="1.5" />
        <line x1="106" y1="69" x2="126" y2="69" stroke="#64748b" strokeWidth="1.5" />
      </motion.g>
    </motion.svg>
  );
}

