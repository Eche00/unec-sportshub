"use client";

import React from "react";
import type { Team } from "@/utils/logics/useteaminfo";
import { cleanLineup, getName, useFormation } from "@/utils/logics/useFormation";
import FormationPitch, { Avatar, EmptySlot, PitchPlayer } from "./FormationPitch";
import Loader from "@/components/ui/Loader";
import NoFormation from "../ui/emptycomponents/NoFormation";

function DisplayFormation({ team }: { team: Team }) {
  const { players, saved, loading, failed } = useFormation(team.id);

  if (loading) return <Loader />;
  if (failed || !saved || players.length === 0) return <NoFormation />;

  const lineup = cleanLineup(saved.name, saved.lineup || {}, players);
  const placed = new Set(Object.values(lineup));
  const bench = players.filter((p) => !placed.has(p.id!));

  return (
    <div className="flex flex-col gap-4 w-full pb-10">
      <div className="flex items-center justify-between rounded-xl border border-[#18191B] bg-[#141414] px-4 py-4 text-[14px]">
        <span className="text-[var(--muted)]">Formation</span>
        <span className="text-white">{saved.name}</span>
      </div>

      <FormationPitch
        formation={saved.name}
        renderSlot={(key, role) => {
          const player = players.find((p) => p.id === lineup[key]);
          return <div className="flex w-16 flex-col items-center gap-1 py-1 text-center">{player ? <PitchPlayer player={player} /> : <EmptySlot role={role} />}</div>;
        }}
      />

      {bench.length > 0 && (
        <section className="flex flex-col gap-3">
          <p className="text-[var(--muted)] text-[14px] uppercase">Substitutes</p>
          <div className="flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {bench.map((player) => (
              <div key={player.id} className="flex w-24 shrink-0 flex-col items-center gap-2 rounded-xl border border-[#18191B] bg-[#141414] px-2 py-4">
                <Avatar player={player} className="h-10 w-10" />
                <span className="w-full truncate text-center text-[12px] text-white">{getName(player)}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default DisplayFormation;
