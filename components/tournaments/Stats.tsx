"use client";

import React, { useEffect, useState } from "react";
import type { Matches } from "@/utils/logics/matches/useMatchesInfo";
import type { Tournament, TopScorer } from "@/utils/logics/tournaments/useTournamentInfo";
import { getName, useFormation, type SquadPlayer } from "@/utils/logics/useFormation";
import { Avatar } from "@/components/formation/FormationPitch";

type StatKey = "goals" | "assists" | "yellowCards" | "redCards";

const tabs: { key: StatKey; label: string }[] = [
  { key: "goals", label: "Goals" },
  { key: "assists", label: "Assists" },
  { key: "yellowCards", label: "Yellow cards" },
  { key: "redCards", label: "Red cards" },
];

const card = "rounded-xl border border-[#18191B] bg-[#141414]";

// adds up every player's numbers from the events of the tournament's matches
const countStats = (matches: Matches[]) => {
  const players = new Map<string, TopScorer>();

  matches.forEach((match) => {
    (match.events ?? []).forEach((event) => {
      if (!event.team) return;

      const teamId = (event.team === "A" ? match.teamAId : match.teamBId) ?? "";
      const teamName = event.team === "A" ? match.teamA : match.teamB;

      const add = (playerId: string | undefined, playerName: string | undefined, key: StatKey) => {
        if (!playerName) return;
        const id = `${teamId}:${playerId || playerName}`;
        const player = players.get(id) ?? { id, playerName, teamId, teamName, goals: 0, assists: 0, yellowCards: 0, redCards: 0 };
        players.set(id, { ...player, [key]: (player[key] ?? 0) + 1 });
      };

      // an own goal counts for the score, not for the player
      if (event.type === "goal" && event.goalType !== "owngoal") {
        add(event.playerId, event.player, "goals");
        add(event.assistId, event.assist, "assists");
      }
      if (event.type === "yellow") add(event.playerId, event.player, "yellowCards");
      if (event.type === "red") add(event.playerId, event.player, "redCards");
    });
  });

  return [...players.values()];
};

type Rosters = Record<string, { signature: string; players: SquadPlayer[] }>;

// loads one team's players (a hook can't be called in a loop, so each team gets its own)
function Roster({ teamId, setRosters }: { teamId: string; setRosters: React.Dispatch<React.SetStateAction<Rosters>> }) {
  const { players, loading } = useFormation(teamId);
  const signature = players.map((p) => `${p.id}-${getName(p)}-${p.profileImage ?? ""}`).join("|");

  useEffect(() => {
    if (loading) return;
    setRosters((prev) => (prev[teamId]?.signature === signature ? prev : { ...prev, [teamId]: { signature, players } }));
  }, [teamId, loading, signature]);

  return null;
}

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

function Stats({ tournament, matches }: { tournament: Tournament | null | undefined; matches: Matches[] }) {
  const [stat, setStat] = useState<StatKey | "all">("all");
  const [rosters, setRosters] = useState<Rosters>({});
  const teams = tournament?.teams ?? [];
  const counted = countStats(matches);
  const showAll = stat === "all";
  const label = tabs.find((t) => t.key === stat)?.label ?? "Position";

  const total = (key: StatKey) => counted.reduce((sum, p) => sum + (p[key] ?? 0), 0);

  // every squad player, with their numbers (zero if they have none)
  const used = new Set<string>();
  const squadRows = teams.flatMap((team) =>
    (rosters[team.id]?.players ?? []).map((player) => {
      const name = getName(player);
      // match on id first, then on name within the same team
      const found = counted.find((c) => c.id === `${team.id}:${player.id}`) ?? counted.find((c) => c.teamId === team.id && same(c.playerName, name));
      if (found) used.add(found.id);

      return { key: `${team.id}:${player.id}`, name, team: team.name, player: player as SquadPlayer | null, value: showAll ? 0 : (found?.[stat] ?? 0) };
    }),
  );
  // keeps numbers for anyone who has since left a squad
  const otherRows = counted.filter((c) => !used.has(c.id)).map((c) => ({ key: c.id, name: c.playerName, team: c.teamName, player: null, value: showAll ? 0 : (c[stat] ?? 0) }));

  const number = (player: SquadPlayer | null) => Number(player?.shirtNumber || 999);
  const position = (player: SquadPlayer | null) => (player as { position?: string } | null)?.position || "-";

  // the normal list keeps teams together in shirt number order; stat views are highest first
  const rows = showAll
    ? [...squadRows].sort((a, b) => a.team.localeCompare(b.team) || number(a.player) - number(b.player) || a.name.localeCompare(b.name))
    : [...squadRows, ...otherRows].sort((a, b) => b.value - a.value || a.name.localeCompare(b.name));
  const loading = teams.some((team) => !rosters[team.id]);

  return (
    <div className="w-[90%] mx-auto flex flex-col gap-4 pb-10">
      {teams.map((team) => (
        <Roster key={team.id} teamId={team.id} setRosters={setRosters} />
      ))}

      <button type="button" aria-pressed={showAll} onClick={() => setStat("all")} className={`cursor-pointer rounded-xl border bg-[#141414] py-3 text-[13px] text-white ${showAll ? "border-[var(--primary)]" : "border-[#18191B]"}`}>
        All players ({squadRows.length})
      </button>

      {/* totals, which also pick what the table shows */}
      <div className="grid grid-cols-4 gap-2">
        {tabs.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            aria-pressed={stat === key}
            onClick={() => setStat(key)}
            className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl border bg-[#141414] px-1 py-3 ${stat === key ? "border-[var(--primary)]" : "border-[#18191B]"}`}>
            <span className="text-[18px] font-semibold text-white">{total(key)}</span>
            <span className="text-center text-[10px] text-[var(--muted)]">{label}</span>
          </button>
        ))}
      </div>

      <section className={`${card} px-4 py-2`}>
        <table className="w-full table-fixed text-left">
          <thead>
            <tr className="text-[11px] text-[var(--muted)]">
              <th className="w-8 py-2 font-medium">{showAll ? "No." : "#"}</th>
              <th className="py-2 font-medium">Player</th>
              <th className="w-24 py-2 text-right font-medium">{label}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key} className="border-t border-[#FFFFFF0D]">
                {/* level players share a position */}
                <td className="py-3 text-[12px] text-[var(--muted)]">{showAll ? row.player?.shirtNumber || "-" : row.value ? rows.findIndex((r) => r.value === row.value) + 1 : "-"}</td>
                <td className="py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    {row.player && <Avatar player={row.player} className="h-8 w-8 shrink-0" />}
                    <div className="min-w-0">
                      <p className="truncate text-[13px] text-white">{row.name}</p>
                      <p className="truncate text-[11px] text-[#8A8A8A]">{row.team}</p>
                    </div>
                  </div>
                </td>
                <td className="py-3 text-right text-[15px] font-semibold text-white">{showAll ? position(row.player) : row.value}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {(loading || rows.length === 0) && <p className="py-6 text-center text-[12px] text-[#71717A]">{loading ? "Loading players..." : "No players in this tournament yet."}</p>}
      </section>
    </div>
  );
}

export default Stats;
