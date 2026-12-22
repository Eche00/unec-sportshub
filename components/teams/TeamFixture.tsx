"use client";

import React, { useMemo } from "react";
import { type Matches } from "@/utils/logics/matches/useMatchesInfo";
import NoMatches from "../ui/emptycomponents/NoMatches";
import PlayerMatchCard from "../match/PlayerMatchCard";

interface FixtureProps {
  myMatches: Matches[];
}

function TeamFixture({ myMatches }: FixtureProps) {
  const nextMatches = useMemo(() => myMatches.filter((match) => match.status === "upcoming").sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()), [myMatches]);

  return (
    <>
      {nextMatches.length > 0 && (
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between pb-1">
            <p className="text-[var(--muted)] text-[14px] uppercase">Next Matches</p>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full">
            {nextMatches.map((match) => (
              <div key={match.id} className="shrink-0">
                <PlayerMatchCard {...match} />
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

export default TeamFixture;
