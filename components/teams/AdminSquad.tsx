"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { collection, documentId, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import useTeamInfo, { type Team } from "@/utils/logics/useteaminfo";
import { usePlayerInfo } from "@/utils/logics/playerinfo";
import toast from "react-hot-toast";

interface SquadProps {
  team: Team;
}

export interface SquadPlayer {
  id?: string;
  uid?: string;
  userId?: string;
  userName?: string;
  username?: string;
  displayName?: string;
  fullName?: string;
  name?: string;
  profileImage?: string | null;
  gender?: string;
  position?: string;
  shirtNumber?: number | string;
}

/* players/{id}.userId -> users/{userId}: that is where userName, profileImage and gender live */
const attachUserProfiles = async (players: SquadPlayer[]): Promise<SquadPlayer[]> => {
  const userIds = Array.from(new Set(players.map((p) => p.userId || p.uid || p.id).filter(Boolean) as string[]));
  if (!userIds.length) return players;

  const profiles = new Map<string, Record<string, any>>();

  try {
    const chunks: string[][] = [];
    for (let i = 0; i < userIds.length; i += 30) chunks.push(userIds.slice(i, i + 30));

    const snapshots = await Promise.all(chunks.map((ids) => getDocs(query(collection(db, "users"), where(documentId(), "in", ids)))));
    snapshots.forEach((snap) => snap.docs.forEach((d) => profiles.set(d.id, d.data())));
  } catch (err) {
    // rows still show, just with full names and default avatars
    console.error("Error loading player profiles:", err);
    return players;
  }

  return players.map((p) => {
    const user = profiles.get(p.userId || p.uid || p.id || "");
    if (!user) return p;

    return { ...p, userName: user.userName || user.username || p.userName, profileImage: user.profileImage || p.profileImage || null, gender: p.gender || user.gender, fullName: p.fullName || user.fullName };
  });
};

function AdminSquad({ team }: SquadProps) {
  const router = useRouter();
  const { getTeamPlayers, addPlayersToTeam } = useTeamInfo();
  const { filteredPlayers, isLoading, error, filters, setFilters } = usePlayerInfo();

  const [players, setPlayers] = useState<SquadPlayer[]>([]);
  const [addPlayers, setAddPlayers] = useState(false);
  const [selectedPlayers, setSelectedPlayers] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  // a string only changes when the ids change, unlike the array itself
  const playerIdsKey = (team.playerIds || []).join(",");

  useEffect(() => {
    let cancelled = false;

    const loadPlayers = async () => {
      setLoading(true);
      setFailed(false);

      try {
        const result = (await getTeamPlayers(team.id)) as SquadPlayer[];

        // remove duplicate players, give everyone an id
        const seen = new Set<string>();
        const unique: SquadPlayer[] = [];
        result.forEach((p, i) => {
          const id = p.id || p.uid || `player-${i}`;
          if (seen.has(id)) return;
          seen.add(id);
          unique.push({ ...p, id });
        });

        const withProfiles = await attachUserProfiles(unique);

        if (!cancelled) setPlayers(withProfiles);
      } catch (err) {
        console.error("Error loading squad:", err);
        if (!cancelled) {
          setPlayers([]);
          setFailed(true);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadPlayers();

    return () => {
      cancelled = true;
    };
    // getTeamPlayers is left out so a new function on each render can't cause a refetch loop
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [team.id, playerIdsKey, reloadKey]);

  // shared by the header and every row so they stay aligned
  const columns = "grid grid-cols-[32px_minmax(0,1fr)_48px] items-center gap-3";

  // don't offer players who are already in the squad
  const squadIds = new Set([...(team.playerIds || []), ...players.flatMap((p) => [p.id, p.uid, p.userId])]);
  const availablePlayers = filteredPlayers.filter((p) => !squadIds.has(p.uid));

  const togglePlayer = (playerId: string) => {
    setSelectedPlayers((prev) => (prev.includes(playerId) ? prev.filter((id) => id !== playerId) : [...prev, playerId]));
  };

  const closePicker = () => {
    setAddPlayers(false);
    setSelectedPlayers([]);
    setFilters((prev) => ({ ...prev, search: "" }));
  };

  const emptyState = (title: string, message: string) => (
    <div className="w-full min-w-0 pt-20 flex flex-col items-center justify-center text-center">
      <p className="text-[14px] text-[var(--foreground)]">{title}</p>
      <p className="text-[12px] text-[var(--muted)] mt-1">{message}</p>
    </div>
  );

  const handleAddPlayers = async () => {
    if (!selectedPlayers.length || saving) return;
    setSaving(true);

    try {
      await addPlayersToTeam(team.id, selectedPlayers);
      toast.success(selectedPlayers.length === 1 ? "Player added" : "Players added");
      closePicker();
      setReloadKey((key) => key + 1);
    } catch (err) {
      console.error("Error adding players:", err);
      toast.error(err instanceof Error ? err.message : "Unable to add players.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="pb-5">
      <div className="bg-[var(--background)] flex items-center justify-between">
        <p className="text-[var(--muted)] text-[14px] uppercase">Players ({players.length})</p>
        <button
          type="button"
          onClick={() => (addPlayers ? closePicker() : setAddPlayers(true))}
          disabled={saving}
          className="w-fit px-4 py-2 rounded-lg flex items-center justify-center bg-[var(--primary)] text-white text-[12px] font-medium cursor-pointer flex items-center gap-[8px]">
          {addPlayers ? "Cancel" : "Add Player"}
        </button>
      </div>

      {addPlayers ? (
        <section className="pb-20">
          {/* search  */}
          <div className=" bg-[#141414] flex flex-1 items-center gap-2 px-[16px] h-[42px] rounded-[24px] my-3">
            <span>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M11.3333 11.3333L13.9999 14" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="#8C8C8C" />
                <path
                  d="M12.6667 7.33333C12.6667 4.38781 10.2789 2 7.33333 2C4.38781 2 2 4.38781 2 7.33333C2 10.2789 4.38781 12.6667 7.33333 12.6667C10.2789 12.6667 12.6667 10.2789 12.6667 7.33333Z"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  stroke="#8C8C8C"
                />
              </svg>
            </span>
            <input
              value={filters.search || ""}
              onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
              type="text"
              placeholder="Search ..."
              className="bg-transparent text-[var(--foreground)] placeholder:text-[var(--muted)] outline-none w-full"
            />
          </div>
          {/* players  */}
          <div className="flex flex-col gap-[8px] w-full">
            {isLoading
              ? [0, 1, 2, 3].map((i) => <div key={i} className="h-[58px] bg-[#141414] rounded-xl animate-pulse" />)
              : error
                ? emptyState("Couldn't load players", "Check your connection and try again.")
                : availablePlayers.length === 0
                  ? emptyState("No players found", "Try a different search.")
                  : availablePlayers.map((player) => (
                      <div
                        onClick={() => togglePlayer(player.uid)}
                        key={player.uid}
                        className={`p-[12px] bg-[#141414] rounded-xl flex items-center justify-between cursor-pointer ${selectedPlayers.includes(player.uid) ? "border border-[var(--primary)]" : "border border-transparent"}`}>
                        <div className=" flex items-center  gap-[8px]">
                          <img src={player.profileImage || (player.gender === "male" ? "/male.png" : "/female.png")} alt="" className="w-[32px] h-[32px] object-cover rounded-full" />
                          <p className="text-white text-[18px] ">{player.shirtNumber}</p>
                          <p className="text-white text-[12px] flex flex-col">
                            {player.fullName}
                            <span className="text-[var(--muted)] text-[10px] ">{player.position}</span>
                          </p>
                        </div>
                        <div>
                          {selectedPlayers.includes(player.uid) ? (
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path
                                d="M7.33301 12.8395L9.05689 14.6379C9.50134 15.1016 9.72356 15.3334 9.9997 15.3334C10.2758 15.3334 10.4981 15.1016 10.9425 14.6379L16.6663 8.66675"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                stroke="#008000"
                              />
                            </svg>
                          ) : (
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M12.001 7.33325V16.6679" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="white" />
                              <path d="M16.6677 12.0012H7.33301" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="white" />
                            </svg>
                          )}
                        </div>
                      </div>
                    ))}
          </div>

          {selectedPlayers.length > 0 && (
            <button type="button" onClick={handleAddPlayers} disabled={saving} className="w-full h-[42px] mt-4 rounded-[24px] bg-[var(--primary)] text-white text-[14px] disabled:opacity-50">
              {saving ? "Adding..." : `Add ${selectedPlayers.length} ${selectedPlayers.length === 1 ? "player" : "players"}`}
            </button>
          )}
        </section>
      ) : (
        <div className="w-full">
          <div className={`${columns} py-3 text-[14px] text-[var(--muted)] border-b border-[#18191B]`}>
            <span className="text-center">#</span>
            <span>Name</span>
            <span className="text-center">NO</span>
          </div>

          {loading
            ? [0, 1, 2, 3].map((i) => (
                <div key={i} className="py-3 border-b border-[#18191B]">
                  <div className="h-6 bg-[#141414] rounded animate-pulse" />
                </div>
              ))
            : failed
              ? emptyState("Couldn't load players", "Check your connection and open this tab again.")
              : players.length === 0
                ? emptyState("No players yet", "Players will show up here once they complete their profiles.")
                : players.map((player, index) => {
                    const handle = player.userName || player.username;
                    const playerName = player.fullName || player.displayName || handle || player.name || "Unknown";

                    return (
                      <div key={player.id} onClick={() => handle && router.push(`/profile/${encodeURIComponent(handle)}`)} className={`${columns} py-3 border-b border-[#18191B] text-[14px] text-white ${handle ? "cursor-pointer" : "cursor-default"}`}>
                        <span className="text-center text-[var(--muted)]">{index + 1}</span>
                        <div className="flex items-center gap-3 min-w-0">
                          <img src={player.profileImage || (player.gender === "male" ? "/male.png" : "/female.png")} alt="" className="w-6 h-6 object-cover rounded-full shrink-0" />
                          <span className="truncate">{playerName}</span>
                        </div>
                        <span className="text-center">{player.shirtNumber != null && player.shirtNumber !== "" ? `#${player.shirtNumber}` : "-"}</span>
                      </div>
                    );
                  })}
        </div>
      )}
    </section>
  );
}

export default AdminSquad;
