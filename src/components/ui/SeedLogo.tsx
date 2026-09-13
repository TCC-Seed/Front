"use client";

export default function SeedLogo({ size = 40 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="20" cy="20" r="19" stroke="#4ade80" strokeWidth="1.5" />
      <path
        d="M20 32 C20 32 20 20 20 16 C20 10 14 8 14 8 C14 8 14 16 20 20 C26 16 26 8 26 8 C26 8 20 10 20 16"
        fill="#4ade80"
        opacity="0.9"
      />
      <path
        d="M20 32 C20 32 20 26 16 23 C13 21 11 22 11 22 C11 22 13 26 18 28"
        fill="#22c55e"
        opacity="0.7"
      />
      <path
        d="M20 32 C20 32 20 26 24 23 C27 21 29 22 29 22 C29 22 27 26 22 28"
        fill="#22c55e"
        opacity="0.7"
      />
    </svg>
  );
}
