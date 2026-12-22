"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import useTeamInfo from "@/utils/logics/useteaminfo";
import Loader from "@/components/ui/Loader";
import NoTeam from "@/components/ui/NoTeam";
import { useUserInfo } from "@/utils/logics/userinfo";
import CreateTeamCta from "@/app/(public)/teams/CreateTeamCta";

function AdminTeams() {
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
      {/* cta  */}
      {userInfo?.role === "admin" && (
        <section className=" flex flex-col gap-4">
          <div className="w-[90%] mx-auto">
            <CreateTeamCta />
          </div>
          <div className="w-[90%] mx-auto flex items-center justify-between pb-1">
            <p className="text-[var(--muted)] text-[14px] uppercase">MY Team </p>
            <span onClick={() => setShowTeam(!showTeam)} className={`${showTeam ? "rotate-0" : "rotate-180"}`}>
              <svg width="8" height="5" viewBox="0 0 8 5" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M7.49997 4C7.49997 4 4.92228 0.500006 3.99997 0.5C3.07766 0.499994 0.5 4 0.5 4" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
              </svg>
            </span>
          </div>

          {
            <div className="flex items-center gap-[8px] overflow-x-auto w-full px-[20px]">
              {showTeam &&
                myTeams.map((team) => (
                  <div onClick={() => router.push(`/teams/${encodeURIComponent(team.name)}`)} className="relative w-[145px] shrink-0 border border-[#18191B] overflow-hidden rounded-xl">
                    <img src={team.logo || "/logo.png"} alt="" className="h-[204px] w-full object-cover " />
                    <div className=" absolute bottom-0 left-0 p-2 w-full flex flex-col gap-[4px]">
                      <p className="text-white text-[12px] z-20">{team.name}</p>
                      <span className="text-[var(--muted)] text-[10px] z-20">{team.shortName}</span>
                      <div className="absolute inset-0 bg-linear-to-b from-transparent via-transparent to-90% backdrop-blur-xs to-[var(--background)] [mask-image:linear-gradient(to_bottom,transparent,var(--background)_40%)] z-10" />
                    </div>
                  </div>
                ))}
            </div>
          }
        </section>
      )}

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

export default AdminTeams;
