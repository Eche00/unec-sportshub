import { useRouter } from "next/navigation";
import React from "react";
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
  return (
    <div>
      {/* fixtures  */}
      <section className="w-[90%] mx-auto pb-5">
        <div className=" flex items-center justify-between py-5">
          <p className="text-[var(--muted)] text-[14px] uppercase">Fixtures</p>
          <span className="flex items-center gap-[8px] text-[12px] text-[var(--muted)]" onClick={() => router.push("/fixtures")}>
            See all
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M10.7915 7H2.9165" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
              <path d="M7.5835 10.5C7.5835 10.5 11.0835 7.92231 11.0835 7C11.0835 6.07763 7.5835 3.5 7.5835 3.5" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
            </svg>
          </span>
        </div>
      </section>

      {/* top scorers  */}
      <section className="w-[90%] mx-auto pb-5">
        <div className=" flex items-center justify-between py-5">
          <p className="text-[var(--muted)] text-[14px] uppercase">Top scorers</p>
          <span className="flex items-center gap-[8px] text-[12px] text-[var(--muted)]" onClick={() => router.push("/top-scorers")}>
            See all
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M10.7915 7H2.9165" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
              <path d="M7.5835 10.5C7.5835 10.5 11.0835 7.92231 11.0835 7C11.0835 6.07763 7.5835 3.5 7.5835 3.5" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
            </svg>
          </span>
        </div>

        {hasScorers ? <TopScorers sortedPlayers={sortedPlayers} /> : <NoTopScorers />}
      </section>
    </div>
  );
}

export default TournamentData;
