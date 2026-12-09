"use client";
import Loader from "@/components/ui/Loader";
import { auth } from "@/lib/firebase";
import { usePlayerInfo } from "@/utils/logics/playerinfo";
import { useUserInfo } from "@/utils/logics/userinfo";
import useTeamInfo from "@/utils/logics/useteaminfo";
import { useRouter } from "next/navigation";
import React, { useState } from "react";

function page() {
  const currentUser = auth.currentUser;
  const router = useRouter();
  const [showTeamMates, setShowTeamMates] = useState(true);

  const { players, isLoading, error } = usePlayerInfo();
  const { teams, isLoading: teamsLoading } = useTeamInfo();
  const { userInfo } = useUserInfo();

  // get your player document
  const currentPlayer = players.find((player) => player.uid === currentUser?.uid);

  // get your player document id
  const currentPlayerId = currentPlayer?.uid || "";

  // get teams you belong to
  const myTeams = teams.filter((team) => team.playerIds.includes(currentPlayerId));

  // get all player ids in your teams
  const myTeamPlayerIds = [...new Set(myTeams.flatMap((team) => team.playerIds))];

  // get only your teammates, excluding yourself
  const myTeamMates = players.filter((player) => player.uid !== currentUser?.uid && myTeamPlayerIds.includes(player.uid));

  // all players except yourself (used for the "All players" list and its empty state)
  const otherPlayers = players.filter((player) => player.uid !== currentUser?.uid);

  if (isLoading || teamsLoading) return <Loader />;
  if (error) return <p>{error}</p>;

  return (
    <div className="overflow-x-visible font-medium">
      {/* team mates  */}
      {currentUser && (
        <>
          <div className="px-[20px] pb-2">
            <p className="text-[var(--muted)] text-[14px] uppercase">TEAM MATES</p>
          </div>
          <div className="flex items-center gap-[8px] overflow-x-auto w-full px-[20px]">
            {showTeamMates &&
              (myTeamMates.length > 0 ? (
                myTeamMates.map((player) => (
                  <div onClick={() => router.push(`/profile/${player.userName}`)} key={player.uid} className="relative w-[145px] shrink-0 border border-[#18191B] overflow-hidden rounded-xl">
                    <img src={player?.profileImage || (player?.gender === "male" ? "/male.png" : "/female.png")} alt="" className="h-[204px] w-full object-cover" />

                    <div className="absolute bottom-0 left-0 p-2 w-full flex flex-col gap-[4px]">
                      <p className="text-white text-[18px] z-20">{player.shirtNumber}</p>
                      <p className="text-white text-[12px] z-20">{player.fullName}</p>
                      <span className="text-[var(--muted)] text-[10px] z-20">{player.position}</span>
                      <div className="absolute inset-0 bg-linear-to-b from-transparent via-transparent to-90% backdrop-blur-xs to-[var(--background)] [mask-image:linear-gradient(to_bottom,transparent,var(--background)_40%)] z-10" />
                    </div>
                  </div>
                ))
              ) : (
                <div className="w-full py-8 flex flex-col items-center justify-center text-center">
                  <p className="text-[14px] text-[var(--foreground)]">No teammates yet</p>
                  <p className="text-[12px] text-[var(--muted)] mt-1">Join a team to connect with other players.</p>
                </div>
              ))}
          </div>
        </>
      )}
      {/* players  */}
      <section className="w-[90%] mx-auto pb-5">
        <div className="sticky top-[60px] bg-[var(--background)] flex items-center justify-between py-5">
          <p className="text-[var(--muted)] text-[14px] uppercase">All players</p>
          <span className="flex items-center gap-[8px] text-[12px] text-[var(--muted)]" onClick={() => router.push("/players/all")}>
            See more
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M10.7915 7H2.9165" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
              <path d="M7.5835 10.5C7.5835 10.5 11.0835 7.92231 11.0835 7C11.0835 6.07763 7.5835 3.5 7.5835 3.5" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
            </svg>
          </span>
        </div>
        <div className="flex flex-col gap-[8px] w-full ">
          {otherPlayers.length === 0 ? (
            <div className="w-full min-w-0 pt-20 flex flex-col items-center justify-center text-center">
              <p className="text-[14px] text-[var(--foreground)]">No players yet</p>
              <p className="text-[12px] text-[var(--muted)] mt-1">Players will show up here once they complete their profiles.</p>
            </div>
          ) : (
            otherPlayers.map((player) => (
              <div onClick={() => router.push(`/profile/${player.userName}`)} key={player.uid} className="p-[12px] bg-[#141414] rounded-xl flex items-center justify-between">
                <div className=" flex items-center  gap-[8px]">
                  <img src={player?.profileImage || (player?.gender === "male" ? "/male.png" : "/female.png")} alt="" className="w-[32px] h-[32px] object-cover rounded-full" />
                  <p className="text-white text-[12px] flex flex-col">
                    {player.fullName}
                    <span className="text-[var(--muted)] text-[10px] ">{player.position}</span>
                  </p>
                </div>
                <div className="relative w-[38px] h-[40px] flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 48 52" fill="none" className="w-full h-full">
                    <path d="M15 4L5 9L1.5 20L10 24L13 18V49H35V18L38 24L46.5 20L43 9L33 4C31 8 28 10 24 10C20 10 17 8 15 4Z" fill="#EA580C" stroke="#FB923C" strokeWidth="1.5" strokeLinejoin="round" />
                    <path d="M15 4C17 8 20 10 24 10C28 10 31 8 33 4" stroke="#FDBA74" strokeWidth="2" />
                    <path d="M13 18V49M35 18V49" stroke="var(--primary)" strokeWidth="1" opacity=".5" />
                  </svg>
                  <span className="absolute text-white text-[13px] font-black italic drop-shadow-md">{player.shirtNumber}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

export default page;
