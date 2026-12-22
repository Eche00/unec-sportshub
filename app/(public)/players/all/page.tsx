"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { usePlayerInfo } from "@/utils/logics/playerinfo";
import useTeamInfo from "@/utils/logics/useteaminfo";
import Loader from "@/components/ui/Loader";
import { auth } from "@/lib/firebase";

function page() {
  const currentUser = auth.currentUser;
  const router = useRouter();
  const { filteredPlayers, isLoading, error, filters, setFilters } = usePlayerInfo();
  const { teams, isLoading: teamsLoading } = useTeamInfo();

  // players to show (excluding yourself), used for the list and its empty state
  const visiblePlayers = filteredPlayers.filter((player) => player.uid !== currentUser?.uid);
  const isSearching = Boolean(filters.search?.trim());

  if (isLoading || teamsLoading) return <Loader />;
  if (error) return <p>{error}</p>;
  return (
    <section className="w-[90%] mx-auto pb-5">
      {/* search  */}
      <section className="sticky top-0 z-30 bg-[var(--background)] flex items-center gap-4 py-3">
        <span onClick={() => router.push("/players")} className=" rotate-180">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M10.7915 7H2.9165" strokeLinecap="round" strokeLinejoin="round" stroke="#B5B5B5" />
            <path d="M7.5835 10.5C7.5835 10.5 11.0835 7.92231 11.0835 7C11.0835 6.07763 7.5835 3.5 7.5835 3.5" strokeLinecap="round" strokeLinejoin="round" stroke="#B5B5B5" />
          </svg>
        </span>
        <div className=" bg-[#141414] flex flex-1 items-center gap-2 px-[16px] h-[42px] rounded-[24px] ">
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
          <input
            value={filters.search || ""}
            onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
            type="text"
            placeholder="Search for a player ...."
            className="bg-transparent text-[var(--foreground)] placeholder:text-[var(--muted)] outline-none w-full"
          />
        </div>
      </section>
      {/* players  */}
      <div className="flex flex-col gap-[8px] w-full">
        {visiblePlayers.length === 0 ? (
          <div className="w-full min-w-0 pt-20 flex flex-col items-center justify-center text-center">
            <p className="text-[14px] text-[var(--foreground)]">{isSearching ? "No players found" : "No players yet"}</p>
            <p className="text-[12px] text-[var(--muted)] mt-1">{isSearching ? "Try a different name." : "Players will show up here once they complete their profiles."}</p>
          </div>
        ) : (
          visiblePlayers.map((player) => {
            const playerTeams = teams.filter((team) => team.playerIds?.includes(player.uid));

            return (
              <div onClick={() => router.push(`/profile/${player.userName}`)} key={player.uid} className="p-[12px] bg-[#141414] rounded-xl flex items-center justify-between">
                <div className=" flex items-center  gap-[8px]">
                  <img src={player?.profileImage || (player?.gender === "male" ? "/male.png" : "/female.png")} alt="" className="w-[32px] h-[32px] object-cover rounded-full" />

                  <p className="text-white text-[12px] flex flex-col">
                    {player.fullName}
                    <span className="text-[var(--muted)] text-[10px] ">{player.position}</span>
                  </p>
                </div>

                {/* team logos, names show on hover or tap */}
                {playerTeams.length > 0 ? (
                  <div tabIndex={0} onClick={(e) => e.stopPropagation()} className="group relative shrink-0 cursor-pointer outline-none">
                    <div className="flex items-center -space-x-4">
                      {playerTeams.map((team) => (
                        <img key={team.id} src={team.logo || "/logo.png"} alt={team.name} className="relative h-8 w-8 shrink-0 rounded-full object-cover drop-shadow-md" />
                      ))}
                    </div>

                    <div
                      role="tooltip"
                      className="pointer-events-none invisible absolute bottom-full right-0 z-20 mb-2 flex w-max max-w-[70vw] translate-y-1 flex-wrap items-center justify-end gap-x-2 gap-y-1 rounded-full border border-white/10 bg-[#141414] px-3 py-1.5 text-xs text-white opacity-0 shadow-lg transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus:visible group-focus:translate-y-0 group-focus:opacity-100">
                      {playerTeams.map((team, index) => (
                        <span key={team.id} className="flex items-center gap-2 whitespace-nowrap">
                          {index > 0 && <span className="h-1 w-1 rounded-full bg-white/30" />}
                          {team.name}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : (
                  <span className="text-[12px] text-[var(--muted)]">N/A</span>
                )}
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}

export default page;
