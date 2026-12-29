"use client";

import React from "react";
import type { Matches } from "@/utils/logics/matches/useMatchesInfo";
import { buildLayout, cleanLineup, getName, useFormation } from "@/utils/logics/useFormation";
import { Avatar, EmptySlot, PitchPlayer } from "./FormationPitch";
import Loader from "@/components/ui/Loader";
import NoFormation from "../ui/emptycomponents/NoFormation";

type TeamData = ReturnType<typeof useFormation>;

// works out who is on the pitch and who is on the bench; null if nothing is saved
function getSquad({ players, saved, failed }: TeamData) {
  if (failed || !saved || players.length === 0) return null;

  const lineup = cleanLineup(saved.name, saved.lineup || {}, players);
  const placed = new Set(Object.values(lineup));

  return { formation: saved.name, players, lineup, bench: players.filter((p) => !placed.has(p.id!)) };
}

type Squad = ReturnType<typeof getSquad>;

// one team's players, in its half of the pitch
function Half({ squad, name, away = false }: { squad: Squad; name: string; away?: boolean }) {
  if (!squad) {
    return <div className="flex h-1/2 items-center justify-center px-6 text-center text-[13px] text-white">No formation for {name}</div>;
  }

  // the away side is mirrored both ways: goalkeeper at the bottom, left and right swapped
  return (
    <div className={`flex h-1/2 justify-between px-2 ${away ? "flex-col-reverse pb-4 pt-3" : "flex-col pt-4 pb-3"}`}>
      {buildLayout(squad.formation).map((line, i) => (
        <div key={`${squad.formation}-${i}`} className={`flex items-start justify-around ${away ? "flex-row-reverse" : ""}`}>
          {line.keys.map((key) => {
            const player = squad.players.find((p) => p.id === squad.lineup[key]);
            return (
              <div key={key} className="flex min-w-0 max-w-16 flex-1 flex-col items-center gap-0.5 text-center">
                {player ? <PitchPlayer player={player} /> : <EmptySlot role={line.role} />}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function TeamHeader({ squad, name }: { squad: Squad; name: string }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-[#18191B] bg-[#141414] px-4 py-3 text-[14px]">
      <span className="truncate text-white">{name}</span>
      {squad && <span className="text-[var(--muted)]">{squad.formation}</span>}
    </div>
  );
}

function Bench({ squad, name }: { squad: Squad; name: string }) {
  if (!squad || squad.bench.length === 0) return null;

  return (
    <section className="flex flex-col gap-2">
      <p className="text-[14px] text-[var(--muted)]">{name} substitutes</p>
      <div className="flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {squad.bench.map((player) => (
          <div key={player.id} className="flex w-20 shrink-0 flex-col items-center gap-1 rounded-xl border border-[#18191B] bg-[#141414] px-2 py-3">
            <Avatar player={player} className="h-9 w-9" />
            <span className="w-full truncate text-center text-[12px] text-white">{getName(player)}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function PitchMarkings() {
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 300 600" fill="none">
      <g stroke="white" strokeOpacity="0.7" strokeWidth="2">
        <rect x="8" y="8" width="284" height="584" />
        <path d="M8 300H292" />
        <circle cx="150" cy="300" r="36" />
        <rect x="40" y="8" width="220" height="90" />
        <rect x="120" y="8" width="60" height="35" />
        <path d="M118.3 98A48 48 0 0 0 181.7 98" />
        <rect x="40" y="502" width="220" height="90" />
        <rect x="120" y="557" width="60" height="35" />
        <path d="M118.3 502A48 48 0 0 1 181.7 502" />
        <path d="M18 8A10 10 0 0 1 8 18M282 8A10 10 0 0 0 292 18M18 592A10 10 0 0 0 8 582M282 592A10 10 0 0 1 292 582" />
      </g>
    </svg>
  );
}

function MatchPitch({ teamAId, teamBId, teamA, teamB }: { teamAId: string; teamBId: string; teamA: string; teamB: string }) {
  const dataA = useFormation(teamAId);
  const dataB = useFormation(teamBId);

  if (dataA.loading || dataB.loading) return <Loader />;

  const squadA = getSquad(dataA);
  const squadB = getSquad(dataB);

  if (!squadA && !squadB) return <NoFormation />;

  return (
    <div className="flex w-full flex-col gap-3 pb-10">
      <TeamHeader squad={squadA} name={teamA} />
      <Bench squad={squadA} name={teamA} />

      <div className="relative mx-auto aspect-[1/2] w-full max-w-md overflow-hidden rounded-sm" style={{ background: "repeating-linear-gradient(to bottom, #4A9A64 0%, #4A9A64 10%, #428F5B 10%, #428F5B 20%)" }}>
        <PitchMarkings />
        <div className="absolute inset-0 flex flex-col">
          <Half squad={squadA} name={teamA} />
          <Half squad={squadB} name={teamB} away />
        </div>
      </div>

      <TeamHeader squad={squadB} name={teamB} />
      <Bench squad={squadB} name={teamB} />
    </div>
  );
}

function TeamsFormations({ match }: { match: Matches }) {
  if (!match.teamAId || !match.teamBId) return <NoFormation />;

  return <MatchPitch key={`${match.teamAId}-${match.teamBId}`} teamAId={match.teamAId} teamBId={match.teamBId} teamA={match.teamA} teamB={match.teamB} />;
}

export default TeamsFormations;
