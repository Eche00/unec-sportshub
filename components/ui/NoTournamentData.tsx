import React from "react";

function NoTournamentData() {
  return (
    <div className="flex flex-col items-center justify-center text-center gap-[12px]">
      <span>
        <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M3 12.8571C3 9.62466 3 8.00841 3.87868 7.0042C4.75735 6 6.17157 6 9 6H27C29.8284 6 31.2426 6 32.1213 7.0042C33 8.00841 33 9.62466 33 12.8571V23.1429C33 26.3754 33 27.9916 32.1213 28.9957C31.2426 30 29.8284 30 27 30H9C6.17157 30 4.75735 30 3.87868 28.9957C3 27.9916 3 26.3754 3 23.1429V12.8571Z"
            stroke-width="1.5"
            stroke-linejoin="round"
            stroke="#B5B5B5"
          />
          <path d="M21 18C21 19.6569 19.6569 21 18 21C16.3431 21 15 19.6569 15 18C15 16.3431 16.3431 15 18 15C19.6569 15 21 16.3431 21 18Z" stroke-width="1.5" stroke-linejoin="round" stroke="#B5B5B5" />
          <path d="M18 15V7.5M18 21V28.5" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
          <path d="M33 13.5H29.25C28.4216 13.5 27.75 14.1716 27.75 15V21C27.75 21.8284 28.4216 22.5 29.25 22.5H33" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
          <path d="M3 13.5H6.75C7.57842 13.5 8.25 14.1716 8.25 15V21C8.25 21.8284 7.57842 22.5 6.75 22.5H3" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
        </svg>
      </span>
      <div className="flex flex-col gap-[4px]">
        <p className=" text-[20px] text-white">Nothing to show yet</p>
        <span className="text-[14px] text-[var(--muted)]">All league details will be displayed here</span>
      </div>
    </div>
  );
}

export default NoTournamentData;
