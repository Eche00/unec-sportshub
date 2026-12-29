"use client";

import React from "react";
import type { Matches } from "@/utils/logics/matches/useMatchesInfo";
import { buildLayout, cleanLineup, getName, useFormation, type SquadPlayer } from "@/utils/logics/useFormation";
import { Avatar } from "./FormationPitch";
import Loader from "@/components/ui/Loader";

type Row = { player: SquadPlayer; role?: string };
type TeamInfo = { name: string; logo: string };

// splits a team's players into starters (from the saved formation) and the rest
function splitSquad({ players, saved }: ReturnType<typeof useFormation>) {
  const lineup = saved ? cleanLineup(saved.name, saved.lineup || {}, players) : {};

  // buildLayout starts at the keeper, so reverse it to list the keeper last
  const starters: Row[] = (saved ? buildLayout(saved.name) : [])
    .flatMap((line) => line.keys.map((key) => ({ player: players.find((p) => p.id === lineup[key]), role: line.role as string })))
    .filter((row): row is { player: SquadPlayer; role: string } => Boolean(row.player))
    .reverse();

  const placed = new Set(starters.map((row) => row.player.id));
  const bench: Row[] = players.filter((p) => !placed.has(p.id)).map((player) => ({ player }));

  return { starters, bench };
}

function PlayerRow({ player, role }: Row) {
  const position = (player as { position?: string }).position || role;
  const hasNumber = player.shirtNumber !== undefined && player.shirtNumber !== "";

  return (
    <li className="flex min-w-0 items-center gap-3">
      <Avatar player={player} className="h-7 w-7 shrink-0" />
      <div className="min-w-0">
        <p className="truncate text-[13px] text-white">{getName(player)}</p>
        <p className="truncate text-[11px] text-[#8A8A8A]">{[hasNumber ? `#${player.shirtNumber}` : "", position].filter(Boolean).join(" ")}</p>
      </div>
    </li>
  );
}

function Card({ title, teams, columns, empty }: { title: string; teams: TeamInfo[]; columns: Row[][]; empty: string }) {
  return (
    <section className="rounded-2xl border border-[#18191B] bg-[#141414] p-4">
      <h2 className="mb-4 text-[13px] text-white">{title}</h2>
      {/* team names, in the same order as the columns below */}
      <div className="mb-4 grid grid-cols-2 gap-4 border-b border-[#FFFFFF1A] pb-3">
        {teams.map((team, side) => (
          <div key={side} className="flex min-w-0 items-center gap-3">
            <img src={team.logo} alt="" className="h-7 w-7 shrink-0 rounded-full object-contain" />
            <span className="truncate text-[13px] font-semibold text-white">{team.name}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {columns.map((rows, side) =>
          rows.length > 0 ? (
            <ul key={side} className="flex min-w-0 flex-col gap-4">
              {rows.map((row) => (
                <PlayerRow key={row.player.id} {...row} />
              ))}
            </ul>
          ) : (
            <p key={side} className="text-[12px] text-[#71717A]">
              {empty}
            </p>
          ),
        )}
      </div>
    </section>
  );
}

function LineupCards({ teamAId, teamBId, teams }: { teamAId: string; teamBId: string; teams: TeamInfo[] }) {
  const dataA = useFormation(teamAId);
  const dataB = useFormation(teamBId);

  if (dataA.loading || dataB.loading) return <Loader />;

  const teamA = splitSquad(dataA);
  const teamB = splitSquad(dataB);

  return (
    <div className="flex w-full flex-col gap-4 pb-10 pt-5">
      <Card title="Starting Lineups" teams={teams} columns={[teamA.starters, teamB.starters]} empty="No lineup set yet" />
      <Card title="Substitutes" teams={teams} columns={[teamA.bench, teamB.bench]} empty="No substitutes" />
    </div>
  );
}

function Lineup({ match }: { match: Matches }) {
  if (!match.teamAId || !match.teamBId) return <p className="py-8 text-center text-sm text-[#71717A]">No lineup available</p>;

  const teams = [
    { name: match.teamA, logo: match.teamALogo || "/teamA.png" },
    { name: match.teamB, logo: match.teamBLogo || "/teamB.png" },
  ];

  return <LineupCards key={`${match.teamAId}-${match.teamBId}`} teamAId={match.teamAId} teamBId={match.teamBId} teams={teams} />;
}

export default Lineup;
