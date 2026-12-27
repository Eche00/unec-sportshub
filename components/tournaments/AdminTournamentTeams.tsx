"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import useUpdateTournament from "@/utils/logics/tournaments/useUpdateTournament";
import type { Team, Tournament } from "@/utils/logics/tournaments/useTournamentInfo";
import NoTournamentData from "../ui/NoTournamentData";
import AddTeamForm, { useTeamPlayers } from "./AddTeamForm";
import { Close } from "@mui/icons-material";

export default function AdminTournamentTeams({ tournament }: { tournament: Tournament }) {
  const { deleteTeam, updating } = useUpdateTournament([tournament]);
  const [adding, setAdding] = useState(false);
  const router = useRouter();

  // shortName and manager live on the team documents, not on the tournament's copy
  const [details, setDetails] = useState<Record<string, { shortName?: string; manager?: string }>>({});

  useEffect(
    () =>
      onSnapshot(
        collection(db, "teams"),
        (snapshot) => setDetails(Object.fromEntries(snapshot.docs.map((item) => [item.id, item.data()]))),
        (error) => console.error(error),
      ),
    [],
  );

  const teams = tournament.teams ?? [];
  const limit = tournament.settings?.numberOfTeams;
  const full = limit !== undefined && teams.length >= limit;
  const { playerCount } = useTeamPlayers(teams.map((t) => t.id));

  const remove = (team: Team) => {
    if (window.confirm(`Remove ${team.name} from this tournament?`)) deleteTeam(tournament.id, team.id);
  };

  return (
    <div className="w-[90%] max-w-xl mx-auto">
      <div className="flex items-center justify-between">
        <h2 className="text-[var(--muted)] text-[14px] uppercase">
          {teams.length}
          {limit ? ` of ${limit}` : ""} teams
        </h2>
        <button type="button" onClick={() => setAdding(true)} disabled={full} className="rounded-full bg-[var(--primary)] px-4 py-2 text-[14px] text-white disabled:opacity-40">
          {full ? "Tournament full" : "Add teams"}
        </button>
      </div>

      {teams.length === 0 ? (
        <NoTournamentData />
      ) : (
        <div>
          {teams.map((team) => (
            <div key={team.id} onClick={() => router.push(`/teams/${encodeURIComponent(team.name)}`)} className="p-[12px] border-b border-[#18191B] flex items-center gap-[16px] cursor-pointer">
              <img src={team.logo || "/logo.png"} alt="" className="w-[24px] h-[24px] shrink-0 object-cover rounded-full" />
              <p className="min-w-0 flex-1 text-white text-[14px] flex flex-col gap-[2px]">
                <span className="truncate">{team.name}</span>
                <span className="text-[var(--muted)] text-[12px]">{details[team.id]?.shortName}</span>
                <span className="text-[var(--muted)] text-[12px] flex gap-[16px]">
                  <span className="shrink-0">{playerCount(team.id)} players</span>
                  {details[team.id]?.manager && <span className="truncate">Manager: {details[team.id].manager}</span>}
                </span>
              </p>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation(); // don't open the team page
                  remove(team);
                }}
                disabled={updating}
                aria-label={`Remove ${team.name}`}
                className="text-[12px] text-red-500 bg-red-500/10 p-1 rounded-full disabled:opacity-40">
                <Close />
              </button>
            </div>
          ))}
        </div>
      )}

      {adding && <AddTeamForm onClose={() => setAdding(false)} tournament={tournament} />}
    </div>
  );
}
