import React from "react";

function NoMatches() {
  //   <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  // <path d="M0 6C0 2.68629 2.68629 0 6 0H18C21.3137 0 24 2.68629 24 6V18C24 21.3137 21.3137 24 18 24H6C2.68629 24 0 21.3137 0 18V6Z" fill="white" fill-opacity="0.1"/>
  // <path d="M16.6663 7.33325L8 16.0023" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="white"/>
  // <path d="M18 11.4555V9.52011C18 8.42678 18 7.8801 17.7306 7.52344C17.4612 7.16678 16.8521 6.99363 15.6338 6.64732C14.8015 6.41072 14.0677 6.12567 13.4815 5.86545C12.6823 5.51065 12.2827 5.33325 12 5.33325C11.7173 5.33325 11.3177 5.51065 10.5185 5.86545C9.93226 6.12567 9.19856 6.41071 8.36622 6.64732C7.14795 6.99363 6.53881 7.16678 6.26941 7.52344C6 7.8801 6 8.42678 6 9.52011V11.4555C6 15.2056 9.37518 17.4556 11.0627 18.3462C11.4674 18.5598 11.6697 18.6666 12 18.6666C12.3303 18.6666 12.5326 18.5598 12.9373 18.3462C14.6248 17.4556 18 15.2056 18 11.4555Z" stroke-width="1.5" stroke-linecap="round" stroke="white"/>
  // </svg>

  return (
    <div className=" flex flex-col items-center justify-center text-center gap-[12px">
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

      <p className="text-[20px] text-white">No matches</p>
      <span className="text-[14px] text-[var(--muted)]">All your team recent matches and fixtures will be displayed here</span>
    </div>
  );
}

export default NoMatches;
