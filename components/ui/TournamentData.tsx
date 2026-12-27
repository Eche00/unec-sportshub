"use client";

import { useRouter } from "next/navigation";
import React, { useState } from "react";
import MatchCard from "../match/MatchCard";
import TopScorers from "./TopScorers";
import NoTopScorers from "./NoTopScorers";

export interface TournamentPlayer {
  id: string;
  playerName: string;
  teamName: string;
  goals: number;
  assists: number;
  yellowCards: number;
  redCards: number;
}

interface tournamentProps {
  sortedPlayers: TournamentPlayer[];
}

function TournamentData({ sortedPlayers }: tournamentProps) {
  const router = useRouter();
  const hasScorers = sortedPlayers.some((player) => Number(player.goals) > 0);
  const [showAll, setShowAll] = useState(false);
  const visiblePlayers = showAll ? sortedPlayers : sortedPlayers.slice(0, 5);
  return (
    <div>
      {/* fixtures  */}
      <section className="w-[90%] mx-auto pb-5">
        <div className=" flex items-center justify-between py-5">
          <p className="text-[var(--muted)] text-[14px] uppercase">Fixtures</p>
        </div>
      </section>

      {/* top scorers  */}
      <section className="w-[90%] mx-auto pb-5">
        <div className="flex items-center justify-between py-5">
          <p className="text-[var(--muted)] text-[14px] uppercase">Top scorers</p>

          {hasScorers && sortedPlayers.length > 5 && (
            <button type="button" className="flex items-center gap-[8px] text-[12px] text-[var(--muted)]" onClick={() => setShowAll((prev) => !prev)}>
              {showAll ? "Show less" : "See all"}
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" stroke="#B5B5B5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10.7915 7H2.9165" />
                <path d="M7.5835 10.5C7.5835 10.5 11.0835 7.92231 11.0835 7C11.0835 6.07763 7.5835 3.5 7.5835 3.5" />
              </svg>
            </button>
          )}
        </div>

        {hasScorers ? <TopScorers sortedPlayers={visiblePlayers} /> : <NoTopScorers />}
      </section>
    </div>
  );
}

export default TournamentData;
