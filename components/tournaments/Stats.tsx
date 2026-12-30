"use client";

import React, { useState } from "react";
import type { Tournament } from "@/utils/logics/tournaments/useTournamentInfo";

type StatKey = "goals" | "assists" | "yellowCards" | "redCards";

const tabs: { key: StatKey; label: string }[] = [
  { key: "goals", label: "Goals" },
  { key: "assists", label: "Assists" },
  { key: "yellowCards", label: "Yellow cards" },
  { key: "redCards", label: "Red cards" },
];

const card = "rounded-xl border border-[#18191B] bg-[#141414]";

function Stats({ tournament }: { tournament: Tournament | null | undefined }) {
  const [stat, setStat] = useState<StatKey>("goals");
  const players = tournament?.topScorers ?? [];
  const label = tabs.find((t) => t.key === stat)!.label;

  const total = (key: StatKey) => players.reduce((sum, p) => sum + (p[key] ?? 0), 0);

  // only players with at least one, highest first
  const ranked = players.filter((p) => (p[stat] ?? 0) > 0).sort((a, b) => (b[stat] ?? 0) - (a[stat] ?? 0) || a.playerName.localeCompare(b.playerName));

  return (
    <div className="flex w-full flex-col gap-4 pb-10">
      {/* totals, which also pick the leaderboard */}
      <div className="grid grid-cols-4 gap-2">
        {tabs.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            aria-pressed={stat === key}
            onClick={() => setStat(key)}
            className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl border px-1 py-3 ${stat === key ? "border-[var(--primary)] bg-[#141414]" : "border-[#18191B] bg-[#141414]"}`}>
            <span className="text-[18px] font-semibold text-white">{total(key)}</span>
            <span className="text-center text-[10px] text-[var(--muted)]">{label}</span>
          </button>
        ))}
      </div>

      <section className={`${card} p-4`}>
        <h2 className="mb-3 text-[13px] text-white">{label}</h2>

        {ranked.length === 0 ? (
          <p className="py-8 text-center text-[12px] text-[#71717A]">No {label.toLowerCase()} recorded yet.</p>
        ) : (
          <ol className="flex flex-col divide-y divide-[#FFFFFF0D]">
            {ranked.map((player, index) => {
              const logo = tournament?.teams?.find((t) => t.id === player.teamId)?.logo;
              // players level on the same number share a position
              const position = ranked.findIndex((p) => p[stat] === player[stat]) + 1;

              return (
                <li key={player.id ?? index} className="flex items-center gap-3 py-3">
                  <span className="w-5 text-[12px] text-[var(--muted)]">{position}</span>
                  {logo ? (
                    <img src={logo} alt="" className="h-8 w-8 rounded-full object-cover" />
                  ) : (
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FFFFFF0D] text-[11px] uppercase text-white">{player.teamName?.slice(0, 2)}</span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] text-white">{player.playerName}</p>
                    <p className="truncate text-[11px] text-[#8A8A8A]">{player.teamName}</p>
                  </div>
                  <span className="text-[15px] font-semibold text-white">{player[stat]}</span>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
}

export default Stats;
