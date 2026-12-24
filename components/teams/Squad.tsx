"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { collection, documentId, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import useTeamInfo, { type Team } from "@/utils/logics/useteaminfo";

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

function Squad({ team }: SquadProps) {
  const router = useRouter();
  const { getTeamPlayers } = useTeamInfo();

  const [players, setPlayers] = useState<SquadPlayer[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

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
  }, [team.id, team.playerIds, getTeamPlayers]);

  // shared by the header and every row so they stay aligned
  const columns = "grid grid-cols-[32px_minmax(0,1fr)_48px] items-center gap-3";

  const emptyState = (title: string, message: string) => (
    <div className="w-full min-w-0 pt-20 flex flex-col items-center justify-center text-center">
      <p className="text-[14px] text-[var(--foreground)]">{title}</p>
      <p className="text-[12px] text-[var(--muted)] mt-1">{message}</p>
    </div>
  );

  return (
    <section className="pb-5">
      <div className="bg-[var(--background)] flex items-center justify-between">
        <p className="text-[var(--muted)] text-[14px] uppercase">Players ({players.length})</p>
      </div>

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
    </section>
  );
}

export default Squad;
