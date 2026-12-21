"use client";

import React from "react";

import { AnimatePresence } from "framer-motion";
import useMatchesInfo, { Matches } from "@/utils/logics/matches/useMatchesInfo";

type MatchCardProps = Matches & { onAdminClick?: (id: string) => void; matchMinute?: string };

const PlayerMatchCard: React.FC<MatchCardProps> = ({ id, teamA, teamB, teamALogo, teamBLogo, scoreA, scoreB, status, date, time, matchMinute }) => {
  const { handleClick } = useMatchesInfo();

  return (
    <div className=" flex flex-1 flex-col w-full shrink-0 min-w-[320px] basis-full">
      {/* match card */}
      <section onClick={() => handleClick(id)} className="cursor-pointer rounded-xl border border-[#18191B] bg-[#141414] p-5 mb-4 transition-all duration-300 relative flex flex-col gap-2">
        {/* score */}
        <div className="relative flex items-center justify-between text-[14px] font-medium">
          <span className="flex flex-col gap-2">
            <img src={teamALogo || "/teamA.png"} alt="" className=" w-[32px] h-[32px]  object-cover rounded-full" />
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

          <span className="flex flex-col gap-2 text-right items-end">
            <img src={teamBLogo || "/teamB.png"} alt="" className=" w-[32px] h-[32px]  object-cover bg-white rounded-full" />
            {teamB}
          </span>
        </div>
      </section>
    </div>
  );
};

export default PlayerMatchCard;
