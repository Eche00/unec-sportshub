"use client";

import React, { useState } from "react";
import useTeamInfo from "@/utils/logics/useteaminfo";
// adjust this path to where useTournamentInfo lives
import Loader from "@/components/ui/Loader";
import NoTeam from "@/components/ui/NoTeam";
import Button from "../Button";
import useTournamentInfo, { Team } from "@/utils/logics/tournaments/useTournamentInfo";

type Props = { tournamentId: string; onClose: () => void };

function Addteam({ tournamentId, onClose }: Props) {
  const [selected, setSelected] = useState<string[]>([]);
  const { teams, isLoading } = useTeamInfo();
  const { tournaments, editTournament, updating, loading } = useTournamentInfo();

  const tournament = tournaments.find((t) => t.id === tournamentId);
  const current = tournament?.teams || [];
  const addedIds = new Set(current.map((t) => t.id));
  const slotsLeft = (tournament?.settings?.numberOfTeams ?? Infinity) - current.length;
  // skip any picked team that has since been added elsewhere
  const picked = teams.filter((t) => selected.includes(t.id) && !addedIds.has(t.id));

  const toggle = (id: string) => setSelected((list) => (list.includes(id) ? list.filter((x) => x !== id) : list.length < slotsLeft ? [...list, id] : list));

  // all picked teams are saved in ONE write, so they don't overwrite each other
  const confirm = async () => {
    if (!tournament || !picked.length || picked.length > slotsLeft) return;

    const added: Team[] = picked.map((t) => ({ id: t.id, name: t.name, logo: t.logo || "", played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 }));
    const next = [...current, ...added];
    const saved = await editTournament(tournamentId, { teams: next, teamIds: next.map((t) => t.id) }, added.length === 1 ? "Team added" : `${added.length} teams added`);

    if (saved) onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[var(--background)]/5 backdrop-blur-xs">
      <section className="absolute inset-x-0 bottom-0 top-25 flex flex-col bg-[var(--background)] rounded-t-[24px] border border-[#18191B] pb-4">
        <div className="flex justify-center pt-3 pb-[24px]">
          <div className="rounded-full w-[64px] h-[5px] bg-[var(--muted)]" />
        </div>
        <div className="flex items-center justify-between pb-[24px] w-[90%] mx-auto">
          <p className="text-[14px] text-white">Add teams {Number.isFinite(slotsLeft) && <span className="text-[var(--muted)]">({Math.max(0, slotsLeft - picked.length)} slots left)</span>}</p>
          <button type="button" onClick={onClose} aria-label="Close" className="text-white">
            ✕
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto w-[90%] mx-auto space-y-2">
          {isLoading || loading ? (
            <Loader />
          ) : teams.length === 0 ? (
            <NoTeam />
          ) : (
            teams.map((team) => {
              const added = addedIds.has(team.id);
              const active = selected.includes(team.id);

              return (
                <button
                  key={team.id}
                  type="button"
                  disabled={added}
                  onClick={() => toggle(team.id)}
                  className={`w-full p-[12px] rounded-xl flex items-center justify-between text-left border disabled:opacity-50 ${active && !added ? "border-[var(--primary)]" : "border-transparent"}`}>
                  <span className="flex items-center gap-[16px]">
                    <img src={team.logo || "/logo.png"} alt="" className="w-[32px] h-[32px] object-cover rounded-full" />
                    <span className="flex flex-col text-[14px] text-white">
                      {team.name}
                      <span className="text-[12px] text-[var(--muted)]">{team.shortName}</span>
                    </span>
                  </span>
                  {added ? <span className="text-[12px] text-[var(--muted)]">Added</span> : <span className={`w-[14px] h-[14px] rounded-full border border-white/10 ${active ? "bg-[var(--primary)]" : ""}`} />}
                </button>
              );
            })
          )}
        </div>

        <Button type="button" variant="primary" disabled={!picked.length || updating} onClick={confirm} className="!w-[90%] mx-auto mt-4 py-3 flex items-center justify-center">
          {updating ? "Adding..." : "Confirm"}
        </Button>
      </section>
    </div>
  );
}

export default Addteam;
