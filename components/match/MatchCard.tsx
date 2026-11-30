"use client";

import React from "react";

import { AnimatePresence } from "framer-motion";

import ManageMatches from "../table/ManageMatches";

import useMatchesInfo, { Matches } from "@/utils/logics/usematchesinfo";

type MatchCardProps = Matches & { onAdminClick?: (id: string) => void; matchMinute?: string };

const MatchCard: React.FC<MatchCardProps> = ({ id, teamA, teamB, scoreA, scoreB, status, date, time, location, tournamentId, matchMinute }) => {
  const { manageMatches, setManageMatches, statusStyles, handleClick } = useMatchesInfo();

  return (
    <>
      <div className=" flex flex-col w-full">
        {/* match card */}
        <section onClick={() => handleClick(id)} className="cursor-pointer rounded-xl border border-[#18191B] bg-[#141414] pt-10 px-5 pb-[8px] mb-4 transition-all duration-300 relative flex flex-col gap-2">
          <span className={`absolute top-2 left-1/2 -translate-x-1/2 text-[12px] px-3 py-1 rounded-full ${statusStyles[status]} flex items-center gap-2`}>
            {status.toUpperCase()}
            {status === "live" && (
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#EF0107] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#EF0107]"></span>
              </span>
            )}
          </span>

          {/* score */}
          <div className="relative flex items-center justify-between text-[14px] font-medium">
            <span className="flex flex-col gap-2">
              <img src="/teamA.png" alt="" className=" w-[32px] h-[32px]  object-cover " />
              {teamA}
            </span>

            <div className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center justify-center text-center">
              {status === "live" ||
                (status === "finished" && (
                  <div className=" text-xl font-bold text-[24px] font-bold">
                    {scoreA} : {scoreB}
                  </div>
                ))}
              {status === "upcoming" && (
                <span className="flex items-center gap-1">
                  {new Date(date).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })} <br /> {time}
                </span>
              )}
              {status === "finished" && <span className="flex items-center gap-1 text-[14px]">FT</span>}
              {status === "live" && <span className="text-[#FB831C] text-xs font-medium mb-1">{matchMinute || "0′"}</span>}
            </div>

            <span className="flex flex-col gap-2 text-right">
              <img src="/teamB.png" alt="" className=" w-[32px] h-[32px]  object-cover bg-white rounded-full" />
              {teamB}
            </span>
          </div>

          {/* divider */}
          <div className="h-px max-w-75.5 w-full mx-auto bg-[#FFFFFF1A] to-transparent opacity-40 " />

          {/* footer */}
          <section className="grid grid-cols-[1fr_1px_1fr] items-center w-full">
            <p className="flex justify-center text-[12px] text-[#B5B5B5] gap-2">
              <span>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M10.6673 1.33325V3.99992M5.33398 1.33325V3.99992" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
                  <path
                    d="M8.66667 2.66675H7.33333C4.81917 2.66675 3.5621 2.66675 2.78105 3.44779C2 4.22885 2 5.48592 2 8.00008V9.33341C2 11.8475 2 13.1047 2.78105 13.8857C3.5621 14.6667 4.81917 14.6667 7.33333 14.6667H8.66667C11.1808 14.6667 12.4379 14.6667 13.2189 13.8857C14 13.1047 14 11.8475 14 9.33341V8.00008C14 5.48592 14 4.22885 13.2189 3.44779C12.4379 2.66675 11.1808 2.66675 8.66667 2.66675Z"
                    stroke-width="1.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke="#B5B5B5"
                  />
                  <path d="M2 6.66675H14" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
                  <path d="M7.33398 9.33325H10.6673M5.33398 9.33325H5.33997M8.66732 11.9999H5.33398M10.6673 11.9999H10.6613" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
                </svg>
              </span>{" "}
              {new Date(date).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
            </p>
            <hr className="h-4 w-px shrink-0 self-center border-none bg-[#FFFFFF1A]" />
            <p className="flex justify-center text-[12px] text-[#B5B5B5] gap-2">
              <span>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M4.66602 12C3.44673 12.2745 2.66602 12.6962 2.66602 13.1691C2.66602 13.9962 5.05383 14.6667 7.99935 14.6667C10.9449 14.6667 13.3327 13.9962 13.3327 13.1691C13.3327 12.6962 12.5519 12.2745 11.3327 12"
                    stroke-width="1.5"
                    stroke-linecap="round"
                    stroke="#B5B5B5"
                  />
                  <path
                    d="M9.66732 5.99992C9.66732 6.92039 8.92112 7.66659 8.00065 7.66659C7.08018 7.66659 6.33398 6.92039 6.33398 5.99992C6.33398 5.07945 7.08018 4.33325 8.00065 4.33325C8.92112 4.33325 9.66732 5.07945 9.66732 5.99992Z"
                    stroke-width="1.5"
                    stroke="#B5B5B5"
                  />
                  <path
                    d="M8.83892 11.6623C8.61405 11.8789 8.31352 11.9999 8.00078 11.9999C7.68798 11.9999 7.38745 11.8789 7.16258 11.6623C5.10352 9.66712 2.34411 7.43825 3.68979 4.20241C4.41738 2.4528 6.16394 1.33325 8.00078 1.33325C9.83758 1.33325 11.5841 2.45281 12.3117 4.20241C13.6557 7.43418 10.9031 9.67399 8.83892 11.6623Z"
                    stroke-width="1.5"
                    stroke="#B5B5B5"
                  />
                </svg>
              </span>{" "}
              {location}
            </p>
          </section>
        </section>
      </div>

      <AnimatePresence>{manageMatches && <ManageMatches matchId={id} onClose={() => setManageMatches(false)} />}</AnimatePresence>
    </>
  );
};

export default MatchCard;
