"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import useTeamInfo, { type Team } from "@/utils/logics/useteaminfo";

interface SquadProps {
  team: Team;
}

interface SquadPlayer {
  id?: string;
  uid?: string;
  userName?: string;
  username?: string;
  displayName?: string;
  fullName?: string;
  name?: string;
  profileImage?: string;
  gender?: string;
  position?: string;
  shirtNumber?: number | string;
}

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
        if (!cancelled) setPlayers(result);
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
  const columns = "grid grid-cols-[32px_minmax(0,1fr)_48px] items-center gap-[12px]";

  const emptyState = (title: string, message: string) => (
    <div className="w-full min-w-0 pt-20 flex flex-col items-center justify-center text-center">
      <p className="text-[14px] text-[var(--foreground)]">{title}</p>
      <p className="text-[12px] text-[var(--muted)] mt-1">{message}</p>
    </div>
  );

  return (
    <section className="pb-5">
      <div className=" bg-[var(--background)] flex items-center justify-between">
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
                <div className="h-[24px] bg-[#141414] rounded animate-pulse" />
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
                    <div key={player.uid || player.id} onClick={() => handle && router.push(`/profile/${handle}`)} className={`${columns} py-3 border-b border-[#18191B] text-[14px] text-white cursor-pointer`}>
                      <span className="text-center text-[var(--muted)]">{index + 1}</span>
                      <div className="flex items-center gap-[12px] min-w-0">
                        <img src={player.profileImage || (player.gender === "male" ? "/male.png" : "/female.png")} alt="" className="w-[24px] h-[24px] object-cover rounded-full shrink-0" />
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
