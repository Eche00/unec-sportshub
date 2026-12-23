"use client";

import React, { useEffect, useMemo, useState } from "react";
import useMatchesInfo from "@/utils/logics/matches/useMatchesInfo";
import useTeamInfo, { type Team } from "@/utils/logics/useteaminfo";
import TeamFixture from "./TeamFixture";
import TopScorers from "../ui/TopScorers";
import NoTopScorers from "../ui/NoTopScorers";
import { TournamentPlayer } from "../ui/TournamentData";
import TeamTopScorer from "./TeamTopScorer";

interface TeamOverviewProps {
  team: Team;
}

function TeamOverview({ team }: TeamOverviewProps) {
  const { filteredMatches } = useMatchesInfo();
  const { getTeamPlayers } = useTeamInfo();

  const [sortedPlayers, setSortedPlayers] = useState<TournamentPlayer[]>([]);
  const [playersLoading, setPlayersLoading] = useState(true);
  const [topScorers, setTopScorers] = useState(false);

  const normalize = (value?: string) => value?.trim().toLowerCase() ?? "";

  // every match this team plays in
  const allTeamMatches = useMemo(() => {
    const teamNames = new Set([normalize(team.name), normalize(team.shortName)].filter(Boolean));

    return filteredMatches.filter((match) => teamNames.has(normalize(match.teamA)) || teamNames.has(normalize(match.teamB)));
  }, [filteredMatches, team.name, team.shortName]);

  // live and upcoming, live first
  const teamMatches = useMemo(() => allTeamMatches.filter((match) => match.status === "live" || match.status === "upcoming").sort((a, b) => Number(b.status === "live") - Number(a.status === "live")), [allTeamMatches]);

  // stats from finished matches only
  const teamStats = useMemo(() => {
    const teamNames = new Set([normalize(team.name), normalize(team.shortName)].filter(Boolean));

    const stats = { trophies: 0, wins: 0, losses: 0, draws: 0, goalsScored: 0, goalsConceded: 0 };

    allTeamMatches
      .filter((match) => match.status === "finished")
      .forEach((match) => {
        const isTeamA = teamNames.has(normalize(match.teamA));

        const scored = Number(isTeamA ? match.scoreA : match.scoreB) || 0;
        const conceded = Number(isTeamA ? match.scoreB : match.scoreA) || 0;

        stats.goalsScored += scored;
        stats.goalsConceded += conceded;

        if (scored > conceded) stats.wins += 1;
        else if (scored < conceded) stats.losses += 1;
        else stats.draws += 1;
      });

    return stats;
  }, [allTeamMatches, team.name, team.shortName]);

  // team players who have scored, highest first
  useEffect(() => {
    let cancelled = false;

    const loadPlayers = async () => {
      setPlayersLoading(true);

      try {
        const players = await getTeamPlayers(team.id);

        const scorers: TournamentPlayer[] = players
          .map((p: any) => ({
            id: p.id,
            playerName: p.displayName || p.userName || p.username || p.fullName || p.name || "Unknown",
            teamName: team.name,
            goals: Number(p.statistics?.goalsScored) || 0,
            assists: Number(p.statistics?.assists) || 0,
            yellowCards: Number(p.statistics?.yellowCards) || 0,
            redCards: Number(p.statistics?.redCards) || 0,
          }))
          .filter((p) => p.goals > 0)
          .sort((a, b) => b.goals - a.goals);

        if (!cancelled) setSortedPlayers(scorers);
      } catch (err) {
        console.error("Error loading team players:", err);
        if (!cancelled) setSortedPlayers([]);
      } finally {
        if (!cancelled) setPlayersLoading(false);
      }
    };

    loadPlayers();

    return () => {
      cancelled = true;
    };
  }, [team.id, team.name, team.playerIds, getTeamPlayers]);

  const played = teamStats.wins + teamStats.draws + teamStats.losses;
  const winRate = played === 0 ? 0 : Math.round((teamStats.wins / played) * 100);

  const statItems = [
    { label: "Trophies", value: teamStats.trophies, icon: "🏆" },
    { label: "Win rate", value: `${winRate}%` },
    { label: "Wins", value: teamStats.wins },
    { label: "Losses", value: teamStats.losses },
    { label: "Goals scored", value: teamStats.goalsScored },
    { label: "Goals against", value: teamStats.goalsConceded },
  ];

  return (
    <div className="mb-10 space-y-4">
      {/* upcoming fixtures  */}
      <TeamFixture myMatches={teamMatches} />

      {/* team stats  */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between pb-1">
          <p className="text-[var(--muted)] text-[14px] uppercase">Team stats</p>
          <span>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M6.99984 6.99967V6.70801M6.99984 2.91634V2.62467M6.99984 11.083V10.7913M7.58317 6.99967C7.58317 6.6775 7.32201 6.41634 6.99984 6.41634C6.67766 6.41634 6.4165 6.6775 6.4165 6.99967C6.4165 7.32185 6.67766 7.58301 6.99984 7.58301C7.32201 7.58301 7.58317 7.32185 7.58317 6.99967ZM7.58317 2.91634C7.58317 2.59418 7.32201 2.33301 6.99984 2.33301C6.67766 2.33301 6.4165 2.59418 6.4165 2.91634C6.4165 3.2385 6.67766 3.49967 6.99984 3.49967C7.32201 3.49967 7.58317 3.2385 7.58317 2.91634ZM7.58317 11.083C7.58317 10.7608 7.32201 10.4997 6.99984 10.4997C6.67766 10.4997 6.4165 10.7608 6.4165 11.083C6.4165 11.4052 6.67766 11.6663 6.99984 11.6663C7.32201 11.6663 7.58317 11.4052 7.58317 11.083Z"
                strokeLinecap="round"
                strokeLinejoin="round"
                stroke="#B5B5B5"
              />
            </svg>
          </span>
        </div>

        <div className="grid grid-cols-3 gap-x-4 gap-y-6 w-full bg-[#141414] border border-[#18191B] rounded-xl p-4">
          {statItems.map((stat) => (
            <div key={stat.label} className="flex flex-col gap-1">
              <p className="text-[14px] text-[var(--muted)]">{stat.label}</p>
              <span className="flex items-center gap-1 text-[24px] text-white">
                {stat.icon}
                {stat.value}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* top scorers  */}
      <section>
        <div className="flex items-center justify-between pb-1">
          <p className="text-[var(--muted)] text-[14px] uppercase">Top Scorers</p>
          <span className=" text-[var(--muted)] text-[12px] flex items-center gap-2" onClick={() => setTopScorers(true)}>
            See all
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M10.7915 7H2.9165" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
              <path d="M7.5835 10.5C7.5835 10.5 11.0835 7.92231 11.0835 7C11.0835 6.07763 7.5835 3.5 7.5835 3.5" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
            </svg>
          </span>
        </div>

        {!playersLoading && (sortedPlayers.length > 0 ? <TopScorers sortedPlayers={sortedPlayers} /> : <NoTopScorers />)}
      </section>
      {topScorers && <TeamTopScorer sortedPlayers={sortedPlayers} loading={playersLoading} onClose={() => setTopScorers(false)} />}
    </div>
  );
}

export default TeamOverview;
