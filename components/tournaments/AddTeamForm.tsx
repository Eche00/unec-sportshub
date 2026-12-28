"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { collection, onSnapshot } from "firebase/firestore";
import { Check, Close } from "@mui/icons-material";
import toast from "react-hot-toast";
import { db } from "@/lib/firebase";
import useUpdateTournament from "@/utils/logics/tournaments/useUpdateTournament";
import useTeamInfo from "@/utils/logics/useteaminfo";
import type { Player, Team, Tournament } from "@/utils/logics/tournaments/useTournamentInfo";

type Props = { onClose: () => void; tournament: Tournament };
// shortName and manager are assumed field names on your team documents
type TeamOption = Pick<Team, "id" | "name" | "logo" | "squad"> & { shortName?: string; manager?: string };

type RawPlayer = { id?: string; uid?: string; fullName?: string; displayName?: string; userName?: string; name?: string; position?: string; shirtNumber?: number | string };

// loads players the same way the Squad tab does, once per team
export function useTeamPlayers(teamIds: string[]) {
  const { getTeamPlayers } = useTeamInfo();
  const [squads, setSquads] = useState<Record<string, Player[] | null>>({});
  const requested = useRef(new Set<string>());
  const key = teamIds.join(",");

  useEffect(() => {
    key.split(",").forEach(async (teamId) => {
      if (!teamId || requested.current.has(teamId)) return;
      requested.current.add(teamId);

      try {
        const result = (await getTeamPlayers(teamId)) as RawPlayer[];
        const unique = new Map<string, Player>();

        result.forEach((p, i) => {
          const id = p.id || p.uid || `player-${i}`;
          if (unique.has(id)) return;

          const number = Number(p.shirtNumber || NaN);
          unique.set(id, {
            id,
            name: p.fullName || p.displayName || p.userName || p.name || "Unknown",
            // Firestore rejects undefined, so only add fields that exist
            ...(Number.isFinite(number) ? { jerseyNumber: number } : {}),
            ...(p.position ? { position: p.position as Player["position"] } : {}),
          });
        });

        setSquads((prev) => ({ ...prev, [teamId]: Array.from(unique.values()) }));
      } catch (error) {
        console.error(error);
        setSquads((prev) => ({ ...prev, [teamId]: null })); // null means it failed
      }
    });
    // getTeamPlayers is left out on purpose: each team is only requested once
  }, [key]);

  const playerCount = (teamId: string) => (squads[teamId] === null ? "–" : (squads[teamId]?.length ?? "…"));

  return { squads, playerCount };
}

// same icon you used for both players and manager
const teamIcon = (
  <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true">
    <circle cx="20" cy="20" r="20" fill="var(--primary)" fillOpacity="0.1" />
    <g stroke="var(--primary)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M26.5 28.5C26.2668 25.5685 23.8422 23.2477 20.8085 23.0521L20 23C19.7112 23.0076 19.4421 23.0178 19.1882 23.0298C16.1812 23.1723 13.7309 25.5974 13.5 28.5" />
      <path d="M23.25 17.25C23.25 19.0449 21.7949 20.5 20 20.5C18.2051 20.5 16.75 19.0449 16.75 17.25C16.75 15.4551 18.2051 14 20 14C21.7949 14 23.25 15.4551 23.25 17.25Z" />
      <path d="M13.5031 16.5C13.1797 15.9948 12.9922 15.3943 12.9922 14.75C12.9922 12.9551 14.4473 11.5 16.2422 11.5C16.6881 11.5 17.1131 11.5898 17.5 11.7524" />
      <path d="M26.4969 16.5C26.8203 15.9948 27.0078 15.3943 27.0078 14.75C27.0078 12.9551 25.5527 11.5 23.7578 11.5C23.3119 11.5 22.8869 11.5898 22.5 11.7524" />
      <path d="M30.0012 25.9996C29.8213 23.7374 28 21.5 26 21" />
      <path d="M10 25.9996C10.18 23.7374 12.0012 21.5 14.0012 21" />
    </g>
  </svg>
);

export default function AddTeamForm({ onClose, tournament }: Props) {
  const { editTournament, updating } = useUpdateTournament([tournament]);
  const [allTeams, setAllTeams] = useState<TeamOption[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(
    () =>
      onSnapshot(
        collection(db, "teams"),
        (snapshot) => {
          setAllTeams(snapshot.docs.map((item) => ({ ...item.data(), id: item.id }) as TeamOption));
          setError(false);
          setLoading(false);
        },
        (err) => {
          console.error(err);
          setError(true);
          setLoading(false);
        },
      ),
    [],
  );

  const teams = tournament.teams ?? [];
  const limit = tournament.settings?.numberOfTeams ?? Infinity;
  const addedIds = new Set(teams.map((t) => t.id));
  const picked = allTeams.filter((t) => selected.includes(t.id) && !addedIds.has(t.id));
  const text = search.trim().toLowerCase();
  const available = allTeams.filter((t) => !addedIds.has(t.id) && `${t.name ?? ""} ${t.shortName ?? ""}`.toLowerCase().includes(text));
  const { squads, playerCount } = useTeamPlayers(allTeams.map((t) => t.id));
  const waiting = picked.some((t) => squads[t.id] === undefined);

  const toggleTeam = (id: string) => {
    if (selected.includes(id)) return setSelected((prev) => prev.filter((x) => x !== id));
    if (teams.length + picked.length >= limit) return void toast.error("Team limit reached");

    setSelected((prev) => [...prev, id]);
  };

  // all picked teams are saved in one write, so none overwrites another
  const handleSaveTeams = async () => {
    const newTeams: Team[] = picked.map((t) => ({ id: t.id, name: t.name, logo: t.logo || "", squad: squads[t.id] ?? [], played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 }));
    const updatedTeams = [...teams, ...newTeams];

    const saved = await editTournament(tournament.id, { teams: updatedTeams, teamIds: updatedTeams.map((t) => t.id) }, "Teams saved");

    if (saved) onClose();
  };

  const message = error ? "Couldn't load teams. Check your connection." : text ? "No team matches your search." : "There are no more teams to add.";

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70" onClick={onClose}>
      <motion.section initial={{ y: "100%" }} animate={{ y: 0 }} transition={{ duration: 0.3 }} onClick={(e) => e.stopPropagation()} className="flex h-[90dvh] w-full max-w-xl flex-col rounded-t-[24px] bg-[#0B0B0B] px-5 pt-2">
        <span className="mx-auto h-[5px] w-16 shrink-0 rounded-full bg-[#8C8C8C]" />

        <div className="flex items-center justify-between py-4">
          <h2 className="text-[14px] text-white">Teams ({teams.length + picked.length})</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-white">
            <Close />
          </button>
        </div>

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          type="text"
          placeholder="Search teams"
          aria-label="Search teams"
          className="h-[40px] w-full shrink-0 rounded-[20px] border border-[#FFFFFF1A] bg-transparent px-3 text-[16px] text-white outline-none placeholder:text-[var(--muted)] focus:border-[var(--primary)]"
        />

        <div className="mt-4 flex min-h-0 flex-1 flex-col gap-[6px] overflow-y-auto pb-4">
          {loading ? (
            [0, 1].map((i) => <div key={i} className="h-[94px] shrink-0 animate-pulse rounded-2xl bg-[#141414]" />)
          ) : error || available.length === 0 ? (
            <p className="py-10 text-center text-[13px] text-[var(--muted)]">{message}</p>
          ) : (
            available.map((team) => {
              const isSelected = selected.includes(team.id);

              return (
                <button
                  key={team.id}
                  type="button"
                  onClick={() => toggleTeam(team.id)}
                  aria-pressed={isSelected}
                  className={`flex w-full shrink-0 items-center gap-3 rounded-2xl border bg-[#101010] p-3 text-left ${isSelected ? "border-[var(--primary)]" : "border-[#FFFFFF0D]"}`}>
                  <img src={team.logo || "/logo.png"} alt="" className="h-16 w-16 shrink-0 object-contain rounded-full" />

                  <span className="min-w-0 flex-1">
                    <span className="flex items-start gap-2">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[14px] uppercase text-white">{team.name}</span>
                        <span className="block text-[12px] uppercase text-[var(--muted)]">{team.shortName}</span>
                      </span>
                      <span className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border ${isSelected ? "border-[var(--primary)] bg-[var(--primary)]" : "border-[#FFFFFF26]"}`}>
                        {isSelected && <Check className="text-white" />}
                      </span>
                    </span>

                    <span className="mt-2 flex items-center gap-6 border-t border-[#FFFFFF1A] pt-2 text-[12px] text-[var(--muted)]">
                      <span className="flex shrink-0 items-center gap-1.5">
                        <span>{teamIcon}</span>
                        {playerCount(team.id)} Players
                      </span>
                      {team.manager && (
                        <span className="flex min-w-0 items-center gap-1.5">
                          <span>{teamIcon}</span>
                          <span className="truncate">{team.manager}</span>
                        </span>
                      )}
                    </span>
                  </span>
                </button>
              );
            })
          )}
        </div>

        {picked.length > 0 && (
          <button type="button" onClick={handleSaveTeams} disabled={updating || waiting} className="mb-[calc(16px+env(safe-area-inset-bottom))] h-[42px] w-full shrink-0 rounded-[24px] bg-[var(--primary)] text-[14px] text-white disabled:opacity-50">
            {updating ? "Adding..." : `Add ${picked.length} ${picked.length === 1 ? "team" : "teams"}`}
          </button>
        )}
      </motion.section>
    </div>
  );
}
