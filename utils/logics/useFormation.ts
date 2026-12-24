"use client";

import { useCallback, useEffect, useState } from "react";
import { collection, doc, documentId, getDocs, onSnapshot, query, serverTimestamp, updateDoc, where } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { db } from "@/lib/firebase";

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

export type Role = "GK" | "DEF" | "MID" | "FWD";
export type Lineup = Record<string, string>; // slot key -> player id
export interface Formation {
  name: string;
  lineup: Lineup;
}

export const FORMATIONS = ["4-4-2", "4-3-3", "4-2-3-1", "4-1-4-1", "3-5-2", "3-4-3", "5-3-2"];
export const DEFAULT_FORMATION: Formation = { name: "4-3-3", lineup: {} };

export const getName = (p: SquadPlayer) => p.userName || p.username || p.displayName || p.fullName || p.name || "Unknown";

export const buildLayout = (formation: string): { role: Role; keys: string[] }[] => {
  const numbers = formation.split("-").map(Number);
  const lines: { role: Role; count: number }[] = [{ role: "GK", count: 1 }, ...numbers.map((count, i) => ({ role: (i === 0 ? "DEF" : i === numbers.length - 1 ? "FWD" : "MID") as Role, count }))];
  return lines.map(({ role, count }, line) => ({ role, keys: Array.from({ length: count }, (_, slot) => `${line}-${slot}`) }));
};

/* drop slots the formation doesn't have, and players no longer in the squad */
export const cleanLineup = (formation: string, lineup: Lineup, players: SquadPlayer[]): Lineup => {
  const keys = new Set(buildLayout(formation).flatMap((line) => line.keys));
  const ids = new Set(players.map((p) => p.id));
  return Object.fromEntries(Object.entries(lineup).filter(([key, id]) => keys.has(key) && ids.has(id)));
};

/* Firestore "in" queries take at most 30 ids */
const fetchByIds = async (name: string, ids: string[]) => {
  const chunks: string[][] = [];
  for (let i = 0; i < ids.length; i += 30) chunks.push(ids.slice(i, i + 30));
  const snaps = await Promise.all(chunks.map((c) => getDocs(query(collection(db, name), where(documentId(), "in", c)))));
  return new Map(snaps.flatMap((s) => s.docs.map((d) => [d.id, d.data() as Record<string, any>] as const)));
};

const fetchSquad = async (playerIds: string[]): Promise<SquadPlayer[]> => {
  const docs = await fetchByIds("players", playerIds);
  const players: SquadPlayer[] = playerIds.filter((id) => docs.has(id)).map((id) => ({ ...docs.get(id), id }));
  const userIdOf = (p: SquadPlayer) => p.userId || p.uid || p.id!;

  try {
    const users = await fetchByIds("users", Array.from(new Set(players.map(userIdOf))));
    return players.map((p) => {
      const user = users.get(userIdOf(p));
      if (!user) return p;
      return { ...p, userName: user.userName || user.username || p.userName, profileImage: user.profileImage || p.profileImage || null, fullName: p.fullName || user.fullName };
    });
  } catch (err) {
    console.error("Error loading player profiles:", err);
    return players; // still usable without pictures
  }
};

/* live saved formation + squad for one team, shared by the editor and the view */
export function useFormation(teamId: string) {
  const [team, setTeam] = useState<{ teamId: string; playerKey: string; saved: Formation | null } | null>(null);
  const [squad, setSquad] = useState<{ teamId: string; players: SquadPlayer[] } | null>(null);
  const [failedId, setFailedId] = useState("");

  useEffect(() => {
    setFailedId("");
    return onSnapshot(
      doc(db, "teams", teamId),
      (snap) => {
        const data = snap.data();
        const ids = Array.from(new Set<string>(data?.playerIds || []));
        setTeam({ teamId, playerKey: ids.join(","), saved: data?.formation || null });
      },
      (err) => {
        console.error("Error loading formation:", err);
        setFailedId(teamId);
      },
    );
  }, [teamId]);

  const loadedId = team?.teamId;
  const playerKey = team?.playerKey;

  // reload players only when the squad changes, not on every formation save
  useEffect(() => {
    if (loadedId !== teamId || playerKey === undefined) return;
    let cancelled = false;

    fetchSquad(playerKey ? playerKey.split(",") : [])
      .then((players) => !cancelled && setSquad({ teamId, players }))
      .catch((err) => {
        console.error("Error loading squad:", err);
        if (!cancelled) setFailedId(teamId);
      });

    return () => {
      cancelled = true;
    };
  }, [teamId, loadedId, playerKey]);

  const saveFormation = useCallback(
    async ({ name, lineup }: Formation) => {
      const uid = getAuth().currentUser?.uid;
      if (!uid) throw new Error("You must be logged in to save a formation.");

      // updateDoc replaces the whole "formation" field, so removed players don't linger
      await updateDoc(doc(db, "teams", teamId), { formation: { name, lineup, updatedBy: uid, updatedAt: serverTimestamp() }, updatedAt: serverTimestamp() });
    },
    [teamId],
  );

  const failed = failedId === teamId;
  const loading = !failed && (team?.teamId !== teamId || squad?.teamId !== teamId);

  return { players: squad?.teamId === teamId ? squad.players : [], saved: team?.teamId === teamId ? team.saved : null, loading, failed, saveFormation };
}
