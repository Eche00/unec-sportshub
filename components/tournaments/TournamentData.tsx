"use client";

import { useMemo } from "react";
import { useParams } from "next/navigation";
import useTournamentInfo from "@/utils/logics/tournaments/useTournamentInfo";
import TopScorers from "../ui/TopScorers";
import NoTopScorers from "../ui/NoTopScorers";
import { statIcons } from "./AdminData";

interface TournamentDataProps {
  teams: number;
  matchdays: number | string;
  goals: number;
  assists: number;
}

const normalize = (s?: string) => (s ?? "").trim().replace(/\s+/g, " ").toLowerCase();

function TournamentData({ teams, matchdays, goals, assists }: TournamentDataProps) {
  const params = useParams<{ name: string }>();
  const { tournaments } = useTournamentInfo();
  const tournament = tournaments.find((item) => normalize(item.name) === normalize(decodeURIComponent(params.name)));

  // top 5 by goals, then assists
  const topPlayers = useMemo(
    () =>
      (tournament?.topScorers ?? [])
        .map((p) => ({ ...p, assists: p.assists ?? 0, yellowCards: p.yellowCards ?? 0, redCards: p.redCards ?? 0 }))
        .sort((a, b) => b.goals - a.goals || b.assists - a.assists || a.playerName.localeCompare(b.playerName))
        .slice(0, 5),
    [tournament?.topScorers],
  );

  const cards = [
    { label: "Teams", value: teams, icon: statIcons.teams },
    { label: "Matchdays", value: matchdays, icon: statIcons.matchdays },
    { label: "Goals", value: goals, icon: statIcons.goals },
    { label: "Assists", value: assists, icon: statIcons.assists },
  ];

  return (
    <>
      <section className="w-[90%] mx-auto grid grid-cols-2 gap-[8px] mb-4">
        {cards.map(({ label, value, icon }) => (
          <div key={label} className="w-full min-h-[122px] bg-[#141414] border border-[#18191B] rounded-lg flex flex-col gap-[12px] p-[12px]">
            <svg width={icon.size} height={icon.size} viewBox={`0 0 ${icon.size} ${icon.size}`} fill="none" aria-hidden="true">
              <path d={icon.circle} fill="var(--primary)" fillOpacity="0.1" />
              {icon.paths.map((d) => (
                <path key={d} d={d} stroke="var(--primary)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              ))}
            </svg>
            <p className="text-[20px] text-white">{value}</p>
            <span className="text-[12px] text-[var(--muted)]">{label}</span>
          </div>
        ))}
      </section>

      <section className="w-[90%] mx-auto">{topPlayers.some((p) => p.goals > 0) ? <TopScorers sortedPlayers={topPlayers} /> : <NoTopScorers />}</section>
    </>
  );
}

export default TournamentData;
