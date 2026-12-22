"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import useTeamInfo from "@/utils/logics/useteaminfo";
import Loader from "@/components/ui/Loader";
import NoTeam from "@/components/ui/NoTeam";
import { useUserInfo } from "@/utils/logics/userinfo";
import CreateTeamCta from "@/app/(public)/teams/CreateTeamCta";

function PlayerTeams() {
  const router = useRouter();
  const [showTeam, setShowTeam] = useState<boolean>(true);
  const { teams, isLoading } = useTeamInfo();
  const { userInfo } = useUserInfo();

  const myTeams = useMemo(() => {
    if (!userInfo?.uid) return [];
    return teams.filter((team) => team.createdBy === userInfo.uid);
  }, [teams, userInfo?.uid]);
  return (
    <main className="relative min-h-screen text-white">
      {/* all teams  */}
      <section className=" max-w-[90%] mx-auto flex flex-col gap-5">
        <div className="sticky top-[60px] bg-[var(--background)] flex items-center justify-between py-5">
          <p className="text-[var(--muted)] text-[14px] uppercase">All Teams</p>
          <span className="flex items-center gap-[8px] text-[12px] text-[var(--muted)]" onClick={() => router.push("/teams/all")}>
            See more
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M10.7915 7H2.9165" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
              <path d="M7.5835 10.5C7.5835 10.5 11.0835 7.92231 11.0835 7C11.0835 6.07763 7.5835 3.5 7.5835 3.5" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
            </svg>
          </span>
        </div>
        <div className="flex flex-col gap-[8px] w-full">
          {isLoading ? (
            <Loader />
          ) : teams.length === 0 ? (
            <div className="w-full min-w-0 pt-20">
              <NoTeam />
            </div>
          ) : (
            teams.map((team) => (
              <div onClick={() => router.push(`/teams/${encodeURIComponent(team.name)}`)} key={team.id} className="p-[12px] border-b border-[#18191B] flex items-center gap-[16px] cursor-pointer">
                <img src={team.logo || "/logo.png"} alt="" className="w-[24px] h-[24px] object-cover rounded-full" />
                <p className="text-white text-[14px] flex flex-col gap-[2px]">
                  {team.name}
                  <span className="text-[var(--muted)] text-[12px]">{team.shortName}</span>
                </p>
              </div>
            ))
          )}
        </div>
      </section>
    </main>
  );
}

export default PlayerTeams;
