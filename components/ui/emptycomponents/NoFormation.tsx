import React from "react";

function NoFormation() {
  return (
    <div className="flex flex-col items-center justify-center text-center gap-[12px]">
      {/* shown at 36px, so strokeWidth 0.67 renders as the same 1.5px line as NoMatches */}
      <svg width="36" height="36" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="#E8E8E8" strokeWidth="0.67" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M1.3335 5.71437C1.3335 4.27771 1.3335 3.55937 1.72402 3.11306C2.11454 2.66675 2.74308 2.66675 4.00016 2.66675H12.0002C13.2572 2.66675 13.8858 2.66675 14.2763 3.11306C14.6668 3.55937 14.6668 4.27771 14.6668 5.71437V10.2858C14.6668 11.7225 14.6668 12.4408 14.2763 12.8871C13.8858 13.3334 13.2572 13.3334 12.0002 13.3334H4.00016C2.74308 13.3334 2.11454 13.3334 1.72402 12.8871C1.3335 12.4408 1.3335 11.7225 1.3335 10.2858V5.71437Z" />
        <path d="M9.33317 8.00008C9.33317 8.73646 8.73622 9.33341 7.99984 9.33341C7.26346 9.33341 6.6665 8.73646 6.6665 8.00008C6.6665 7.2637 7.26346 6.66675 7.99984 6.66675C8.73622 6.66675 9.33317 7.2637 9.33317 8.00008Z" />
        <path d="M8 6.66659V3.33325M8 9.33325V12.6666" />
        <path d="M14.6668 6H13.0002C12.632 6 12.3335 6.29848 12.3335 6.66667V9.33333C12.3335 9.70153 12.632 10 13.0002 10H14.6668" />
        <path d="M1.3335 6H3.00016C3.36835 6 3.66683 6.29848 3.66683 6.66667V9.33333C3.66683 9.70153 3.36835 10 3.00016 10H1.3335" />
      </svg>

      <p className="text-[20px] text-white">No formation yet</p>
      <span className="text-[14px] text-[var(--muted)]">Your team formation and lineup will be displayed here</span>
    </div>
  );
}

export default NoFormation;
