"use client";

import React, { useMemo } from "react";
import { useUserInfo, type PlayerProfile } from "@/utils/logics/userinfo";
import useMatchesInfo from "@/utils/logics/matches/useMatchesInfo";
import useTeamInfo from "@/utils/logics/useteaminfo";
import NoMatches from "./emptycomponents/NoMatches";
import PlayerMatchCard from "../match/PlayerMatchCard";
import MatchCard from "../match/MatchCard";

interface PlayerStatsProps {
  player: PlayerProfile;
}

function PlayerStats({ player }: PlayerStatsProps) {
  const { userInfo } = useUserInfo();
  const { filteredMatches, getMatchTime } = useMatchesInfo();
  const { teams, isLoading: teamsLoading } = useTeamInfo();

  const calculateRating = () => {
    const appearances = player.statistics?.appearances ?? 0;
    const goals = player.statistics?.goalsScored ?? 0;
    const assists = player.statistics?.assists ?? 0;

    const appearanceScore = Math.min(appearances / 100, 1) * 2;
    const goalsScore = Math.min(goals / 100, 1) * 4;
    const assistsScore = Math.min(assists / 100, 1) * 3;

    return (appearances === 0 ? 0 : Math.min(appearanceScore + goalsScore + assistsScore, 9)).toFixed(1);
  };
  const playerTeams = useMemo(() => teams.filter((team) => team.playerIds.includes(player.uid)), [teams, player.uid]);

  const allPlayerMatches = useMemo(() => {
    const normalize = (value?: string) => value?.trim().toLowerCase() ?? "";

    const playerTeamNames = new Set(playerTeams.flatMap((team) => [normalize(team.name), normalize(team.shortName)]).filter(Boolean));

    return filteredMatches.filter((match) => playerTeamNames.has(normalize(match.teamA)) || playerTeamNames.has(normalize(match.teamB)));
  }, [playerTeams, filteredMatches]);

  // live and upcoming
  const playerMatches = allPlayerMatches.filter((match) => match.status === "live" || match.status === "upcoming");

  // finished, newest first
  const pastMatches = allPlayerMatches.filter((match) => match.status === "finished").sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <main className="font-medium mb-10">
      <div className="pt-6" key={player.uid}>
        {/* stats */}
        <section className="flex items-center justify-center gap-[8px] py-[12px]">
          <div className="min-w-[88px] flex flex-col items-center gap-[4px]">
            <p className="text-[14px] text-[var(--muted)]">Appearance</p>
            <span className="text-[24px] text-white">{player.statistics?.appearances ?? 0}</span>
          </div>
          <hr className="h-[50px] w-[1px] bg-[#3C3C3C] border-none" />
          <div className="w-[88px] flex flex-col items-center gap-[4px]">
            <p className="text-[14px] text-[var(--muted)]">Goals</p>
            <span className="text-[24px] text-white">{player.statistics?.goalsScored}</span>
          </div>
          <hr className="h-[50px] w-[1px] bg-[#3C3C3C] border-none" />
          <div className="w-[88px] flex flex-col items-center gap-[4px]">
            <p className="text-[14px] text-[var(--muted)]">Assist</p>
            <span className="text-[24px] text-white">{player.statistics?.assists}</span>
          </div>
        </section>

        <hr className="h-[1px] w-[90%] mx-auto bg-[#141414] border-none" />

        {/* player details */}
        <section className="w-[90%] mx-auto flex items-center justify-center gap-[22px] py-[12px]">
          <div className="flex items-center gap-[12px]">
            <img src="/football.png" alt="" className="w-[20px] h-[20px] object-cover" />
            <span className="text-[18px] text-white">{player.position || "N/A"}</span>
          </div>

          <div className="flex items-center">
            {playerTeams.length > 0 ? (
              <div tabIndex={0} className="group relative cursor-pointer outline-none">
                {/* stacked logos */}
                <div className="flex items-center -space-x-4">
                  {playerTeams.map((team) => (
                    <img key={team.id} src={team.logo || "/logo.png"} alt={team.name} className="relative h-8 w-8 shrink-0 rounded-full object-cover drop-shadow-md" />
                  ))}
                </div>

                {/* team names */}
                <div
                  role="tooltip"
                  className="pointer-events-none invisible absolute bottom-full left-1/2 z-20 mb-2 flex w-max max-w-[70vw] -translate-x-1/2 translate-y-1 flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-full border border-white/10 bg-[#141414] px-3 py-1.5 text-xs text-white opacity-0 shadow-lg transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus:visible group-focus:translate-y-0 group-focus:opacity-100">
                  {playerTeams.map((team, index) => (
                    <span key={team.id} className="flex items-center gap-2 whitespace-nowrap">
                      {index > 0 && <span className="h-1 w-1 rounded-full bg-white/30" />}
                      {team.name}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <span className="text-[18px] text-white">{teamsLoading ? "…" : "N/A"}</span>
            )}
          </div>

          <div className="flex items-center gap-[12px]">
            <span>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <g clipPath="url(#clip0_680_50701)">
                  <path
                    d="M12.2875 1.875C12.2875 1.875 11.3977 2.1875 10 2.1875C8.60234 2.1875 7.7125 1.875 7.7125 1.875C7.5719 1.87505 7.43231 1.89882 7.29961 1.94531L1.25 4.0625L1.89961 7.5L3.80898 7.71563C4.04281 7.74209 4.25814 7.85552 4.4122 8.03339C4.56627 8.21126 4.6478 8.44057 4.64062 8.67578L4.375 18.125H15.625L15.3594 8.67578C15.3522 8.44057 15.4337 8.21126 15.5878 8.03339C15.7419 7.85552 15.9572 7.74209 16.191 7.71563L18.1004 7.5L18.75 4.0625L12.7004 1.94531C12.5677 1.89882 12.4281 1.87505 12.2875 1.875Z"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    stroke="white"
                  />
                  <path
                    d="M13.0198 2.05664C12.8427 2.72233 12.4506 3.31084 11.9044 3.73066C11.3583 4.15048 10.6888 4.37809 9.9999 4.37809C9.31105 4.37809 8.6415 4.15048 8.09537 3.73066C7.54923 3.31084 7.15711 2.72233 6.97998 2.05664"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    stroke="white"
                  />
                </g>
                <defs>
                  <clipPath id="clip0_680_50701">
                    <rect width="20" height="20" fill="white" />
                  </clipPath>
                </defs>
              </svg>
            </span>
            <span className="text-[18px] text-white">{player.shirtNumber || "N/A"}</span>
          </div>

          <div className="flex items-center gap-[12px]">
            <span>
              <svg width="17" height="17" viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M9.773 1.20348L11.2395 4.16073C11.4395 4.57239 11.9727 4.96725 12.4227 5.04286L15.0808 5.48812C16.7806 5.77377 17.1806 7.01716 15.9557 8.24375L13.8893 10.3272C13.5393 10.6801 13.3477 11.3606 13.4559 11.8479L14.0476 14.4271C14.5142 16.4686 13.4392 17.2583 11.6478 16.1913L9.15642 14.7043C8.7065 14.4355 7.96492 14.4355 7.50658 14.7043L5.01522 16.1913C3.23208 17.2583 2.14887 16.4602 2.61549 14.4271L3.20709 11.8479C3.31541 11.3606 3.12377 10.6801 2.7738 10.3272L0.707366 8.24375C-0.509167 7.01716 -0.117542 5.77377 1.58227 5.48812L4.24031 5.04286C4.68192 4.96725 5.2152 4.57239 5.41517 4.16073L6.88167 1.20348C7.68158 -0.40116 8.98142 -0.40116 9.773 1.20348Z"
                  fill="#FFC400"
                />
              </svg>
            </span>
            <span className="text-[18px] text-white">{calculateRating()}</span>
          </div>
        </section>

        <hr className="h-[1px] w-[90%] mx-auto bg-[#141414] border-none" />

        {/* <div className="flex flex-col gap-[12px] px-[20px]">
          <p className="text-[16px] text-white">Achievements</p>
          <div className="flex items-center gap-[12px] overflow-x-auto w-full">
            {player.achievements?.length
              ? player.achievements.map((achievement) => (
                  <div key={achievement.id} className="bg-[#141414] w-[154px] h-[160px] shrink-0 flex flex-col items-center justify-center gap-[12px] rounded-xl">
                    <img src={achievement.image || "/default-achievement.png"} alt="" className="h-[42px] w-[42px] object-cover" />
                    <div className="flex flex-col gap-[2px]">
                      <p className="text-white text-[18px] z-20">{achievement.title}</p>
                      <span className="text-[var(--muted)] text-[10px] z-20">{achievement.description || ""}</span>
                    </div>
                  </div>
                ))
              : [1, 2, 3].map((i) => <div key={i} className="bg-[#141414] w-[154px] h-[160px] shrink-0 flex flex-col items-center justify-center border border-[#18191B] gap-[12px] rounded-xl" />)}
          </div>
        </div> */}

        {/* <hr className="h-[1px] w-[90%] mx-auto bg-[#141414] border-none" /> */}
        <section className="flex flex-col gap-4 w-[90%] mx-auto mt-4">
          <div className="flex items-center justify-between pb-1">
            <p className="text-[var(--muted)] text-[14px] uppercase">Fixtures</p>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full">
            {playerMatches.map((match) => (
              <div key={match.id} className="shrink-0">
                <PlayerMatchCard {...match} matchMinute={getMatchTime(match)} />
              </div>
            ))}
            {!teamsLoading && playerMatches.length === 0 && <NoMatches />}
          </div>
        </section>

        {/* past matches */}
        {!teamsLoading && pastMatches.length > 0 && (
          <section className="flex flex-col gap-4 w-[90%] mx-auto mt-6">
            <p className="text-[var(--muted)] text-[14px] uppercase">Past matches</p>

            <div className="flex flex-col w-full">
              {pastMatches.map((match) => (
                <MatchCard key={match.id} {...match} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

export default PlayerStats;
