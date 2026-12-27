import React from 'react';

export default function LogoMark({ className = 'w-9 h-9', spin = false }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={`${className} ${spin ? 'animate-spin-slow' : ''}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="32" cy="32" r="30" fill="#ffffff" fillOpacity="0.15" />
      <path
        d="M27.5 14.5L32 7L39.5 19.5L31.5 24L27.5 14.5Z"
        fill="#4ade80"
        stroke="#16a34a"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M44 25L53 40.5C54.5 43 52.7 46 49.8 46H40V38H46L39.5 27.5L44 25Z"
        fill="#22c55e"
        stroke="#15803d"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M35 46H15.5C12.6 46 10.8 42.9 12.3 40.4L18.5 30L25 34L20.2 42H35V46Z"
        fill="#86efac"
        stroke="#16a34a"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M21 26L14 22L22.5 10.5L29 14.5L21 26Z"
        fill="#4ade80"
        stroke="#15803d"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

