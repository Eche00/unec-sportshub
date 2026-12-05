"use client";

import React, { useMemo, useState } from "react";
import Loader from "@/components/ui/Loader";
import NoTeam from "@/components/ui/NoTeam";

type Team = { id: string; name: string; shortName?: string; school?: string; logo?: string; playerIds?: string[]; createdByName?: string };

type SelectTeamProps = { teams: Team[]; onClose: () => void; onSelect: (team: Team) => void; excludeTeam?: string };

function SelectTeam({ teams, onClose, onSelect, excludeTeam }: SelectTeamProps) {
  const [search, setSearch] = useState("");

  const filteredTeams = useMemo(
    () =>
      teams
        .filter((team) => team.name.toLowerCase().includes(search.toLowerCase()) || (team.shortName || "").toLowerCase().includes(search.toLowerCase()) || (team.school || "").toLowerCase().includes(search.toLowerCase()))
        .filter((team) => team.name !== excludeTeam),
    [teams, search, excludeTeam],
  );

  return (
    <div className="fixed top-20 left-0 w-full min-h-screen z-[100] bg-[var(--background)]" onClick={onClose}>
      <section onClick={(e) => e.stopPropagation()}>
        <section className="w-[90%] mx-auto pb-5">
          {/* search */}
          <section className="sticky top-0 bg-[var(--background)] flex items-center gap-4 py-3 z-20">
            <span onClick={onClose} className="cursor-pointer rotate-180">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M10.7915 7H2.9165" strokeLinecap="round" strokeLinejoin="round" stroke="#B5B5B5" />
                <path d="M7.5835 10.5C7.5835 10.5 11.0835 7.92231 11.0835 7C11.0835 6.07763 7.5835 3.5 7.5835 3.5" strokeLinecap="round" strokeLinejoin="round" stroke="#B5B5B5" />
              </svg>
            </span>

            <div className="bg-[#141414] flex flex-1 items-center gap-2 px-[16px] h-[42px] rounded-[24px]">
              <span>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M11.3333 11.3333L13.9999 14" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="#8C8C8C" />
                  <path
                    d="M12.6667 7.33333C12.6667 4.38781 10.2789 2 7.33333 2C4.38781 2 2 4.38781 2 7.33333C2 10.2789 4.38781 12.6667 7.33333 12.6667C10.2789 12.6667 12.6667 10.2789 12.6667 7.33333Z"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    stroke="#8C8C8C"
                  />
                </svg>
              </span>

              <input value={search} onChange={(e) => setSearch(e.target.value)} type="text" placeholder="Search for a team ...." className="bg-transparent text-[var(--foreground)] placeholder:text-[var(--muted)] outline-none w-full" />
            </div>
          </section>

          {/* teams */}
          <div className="flex flex-col gap-[8px] w-full">
            {filteredTeams.length === 0 ? (
              <div className="grid min-h-[250px] place-items-center">
                <NoTeam />
              </div>
            ) : (
              filteredTeams.map((team) => (
                <div onClick={() => onSelect(team)} key={team.id} className="p-[12px] bg-[#141414] border border-[#18191B] rounded-xl flex items-start justify-between gap-[12px] cursor-pointer hover:border-[#FFFFFF40] transition-colors">
                  <div className="flex flex-1 items-center gap-[8px]">
                    <img src={team.logo || "/logo.png"} alt="" className="w-[64px] h-[64px] object-cover rounded-full" />

                    <div className="flex flex-1 flex-col gap-[8px]">
                      <p className="text-white text-[14px] flex flex-col">
                        {team.name}
                        <span className="text-[var(--muted)] text-[12px]">{team.shortName}</span>
                      </p>

                      <hr className="w-full h-[1px] border-none bg-[#FFFFFF1A]" />

                      <div className="flex items-center gap-[24px]">
                        <p className="text-[12px] text-[var(--muted)] flex items-center gap-1">
                          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path
                              d="M10.7913 11.9583C10.6553 10.2483 9.24095 8.89449 7.47129 8.78039L6.99967 8.75C6.8312 8.75443 6.67423 8.76038 6.52612 8.76738C4.77206 8.85051 3.34269 10.2652 3.20801 11.9583"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              stroke="#8C8C8C"
                            />
                            <path
                              d="M8.89566 5.39583C8.89566 6.44286 8.04685 7.29167 6.99983 7.29167C5.9528 7.29167 5.104 6.44286 5.104 5.39583C5.104 4.34879 5.9528 3.5 6.99983 3.5C8.04685 3.5 8.89566 4.34879 8.89566 5.39583Z"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              stroke="#8C8C8C"
                            />
                            <path
                              d="M3.20965 4.95866C3.021 4.66399 2.91162 4.31368 2.91162 3.93783C2.91162 2.89078 3.76041 2.04199 4.80745 2.04199C5.06759 2.04199 5.31549 2.09439 5.54118 2.1892"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              stroke="#8C8C8C"
                            />
                            <path
                              d="M10.7895 4.95866C10.9782 4.66399 11.0876 4.31368 11.0876 3.93783C11.0876 2.89078 10.2387 2.04199 9.19172 2.04199C8.93162 2.04199 8.6837 2.09439 8.45801 2.1892"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              stroke="#8C8C8C"
                            />
                            <path d="M12.8335 10.4994C12.7286 9.17982 11.6662 7.87467 10.4995 7.58301" strokeLinecap="round" strokeLinejoin="round" stroke="#8C8C8C" />
                            <path d="M1.16602 10.4994C1.27099 9.17982 2.33339 7.87467 3.50006 7.58301" strokeLinecap="round" strokeLinejoin="round" stroke="#8C8C8C" />
                          </svg>
                          {team.playerIds?.length || 0}
                        </p>

                        <p className="text-[12px] text-[var(--muted)] flex items-center gap-1">{team.createdByName || "Unknown"}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </section>
    </div>
  );
}

export default SelectTeam;
