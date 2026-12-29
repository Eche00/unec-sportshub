"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Tournament } from "@/utils/logics/tournaments/useTournamentInfo";
import NoTournamentData from "../ui/NoTournamentData";
import { useTeamPlayers } from "./AddTeamForm";

export default function TournamentTeams({ tournament }: { tournament: Tournament }) {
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
  return (
    <div className="w-[90%] max-w-xl mx-auto">
      <div className="flex items-center justify-between">
        <h2 className="text-[var(--muted)] text-[14px] uppercase">
          {teams.length}
          {limit ? ` of ${limit}` : ""} teams
        </h2>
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
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
