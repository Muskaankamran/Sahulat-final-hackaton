import React from 'react';

export default function BrandLogo({ size = 'w-9 h-9', textSize = 'text-xl' }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={`${size} inline-flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-rose-950 text-white shadow-sm`}
      >
        <svg
          viewBox="0 0 40 40"
          className="h-[72%] w-[72%]"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M7 17.5 20 7l13 10.5M11 15v16h18V15"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.7"
          />
          <path
            d="m16 23 3.2 3.2L26 19"
            stroke="#EACFDC"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.7"
          />
        </svg>
      </span>
      <span className={`${textSize} font-extrabold tracking-tight text-slate-900`}>Sahulat</span>
    </span>
  );
}
