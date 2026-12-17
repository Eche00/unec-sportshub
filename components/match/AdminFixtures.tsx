"use client";

import React, { useMemo, useState } from "react";
import useMatchesInfo, { Matches } from "@/utils/logics/matches/useMatchesInfo";
import MatchCard from "./MatchCard";
import NoMatches from "../ui/emptycomponents/NoMatches";

interface FixtureProps {
  myMatches: Matches[];
}

function AdminFixtures({ myMatches }: FixtureProps) {
  const [activeTab, setActiveTab] = useState("Fixtures");

  const displayedMatches = useMemo(() => {
    return myMatches.filter((match) => (activeTab === "Fixtures" ? match.status === "upcoming" || match.status === "live" : match.status === "finished"));
  }, [myMatches, activeTab]);
  const { statusStyles, handleClick } = useMatchesInfo();

  return (
    <div className="flex flex-col gap-4 w-full bg-[#141414] border border-[#18191B] rounded-xl p-[12px]">
      <div className="flex items-center gap-6 border-b border-[var(--border)]">
        {["Fixtures", "Recent matches"].map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)} className={`relative pb-3 text-[14px] font-medium transition-colors ${activeTab === tab ? "text-white" : "text-[var(--muted)] hover:text-[var(--foreground)]"}`}>
            {tab}
            {activeTab === tab && <span className="absolute bottom-0 left-0 h-[2px] w-full rounded-full bg-[var(--primary)]" />}
          </button>
        ))}
      </div>

      <section className="flex flex-col gap-3 w-full">
        {displayedMatches.length > 0 ? (
          displayedMatches.map((match) => (
            <div key={match.id} className="w-full">
              <section onClick={() => handleClick(match.id)} className="cursor-pointer border-b border-[var(--border)]  pt-10 px-5 pb-[8px] mb-4 transition-all duration-300 relative flex flex-col gap-2">
                {/* score */}
                <div className="relative flex items-center justify-between text-[14px] font-medium">
                  <span className="flex flex-col gap-2">
                    <img src={match.teamALogo || "/teamA.png"} alt="" className=" w-[32px] h-[32px]  object-cover rounded-full" />
                    {match.teamA}
                  </span>

                  <div className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center justify-center text-center">
                    {match.status === "live" ||
                      (match.status === "finished" && (
                        <div className=" text-xl font-bold text-[24px] font-bold">
                          {match.scoreA} : {match.scoreB}
                        </div>
                      ))}
                    {match.status === "upcoming" && (
                      <p className="flex flex-col items-center gap-1 tex-[16px] text-white">
                        {match.time}
                        <span className=" text-[var(--muted)] text-[8px]">{new Date(match.date).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}</span>
                      </p>
                    )}
                    {match.status === "finished" && <span className="flex items-center gap-1 text-[14px]">FT</span>}
                  </div>

                  <span className="flex flex-col gap-2 text-right items-end">
                    <img src={match.teamBLogo || "/teamB.png"} alt="" className=" w-[32px] h-[32px]  object-cover bg-white rounded-full" />
                    {match.teamB}
                  </span>
                </div>

                {/* footer */}
                <section className="flex justify-center items-center w-full">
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
                    {match.location}
                  </p>
                </section>
              </section>
            </div>
          ))
        ) : (
          <NoMatches />
        )}
      </section>
    </div>
  );
}

export default AdminFixtures;
