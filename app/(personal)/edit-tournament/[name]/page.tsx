"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Loader from "@/components/ui/Loader";
import Empty from "@/components/ui/Empty";
import AdminData from "@/components/tournaments/AdminData";
import useTournamentInfo from "@/utils/logics/tournaments/useTournamentInfo";
import NoTournamentData from "@/components/ui/NoTournamentData";

type TeamTab = "overview" | "fixtures" | "format" | "teams" | "stats";

const teamTabs: { label: string; value: TeamTab }[] = [
  { label: "Overview", value: "overview" },
  { label: "Fixtures", value: "fixtures" },
  { label: "Format", value: "format" },
  { label: "Teams", value: "teams" },
  { label: "Stats", value: "stats" },
];

const normalize = (s?: string) => (s ?? "").trim().replace(/\s+/g, " ").toLowerCase();

export default function EditTournamentPage() {
  const params = useParams<{ name: string }>();
  const tournamentName = decodeURIComponent(params.name);
  const [tab, setTab] = useState<TeamTab>("overview");
  const { tournaments, loading } = useTournamentInfo();

  if (loading) return <Loader />;

  const tournament = tournaments.find((item) => normalize(item.name) === normalize(tournamentName));
  if (!tournament) return <Empty />;

  // goals and assists for players who are in a squad
  const recordedStats = tournament.topScorers ?? [];
  let goals = 0;
  let assists = 0;

  tournament.teams.forEach((team) => {
    (team.squad ?? []).forEach((player) => {
      const stats = recordedStats.find((stat) => (stat.id && stat.id === player.id) || ("playerId" in stat && stat.playerId && stat.playerId === player.id) || (stat.playerName && normalize(stat.playerName) === normalize(player.name)));
      goals += Number(stats?.goals ?? 0);
      assists += Number(stats?.assists ?? 0);
    });
  });

  const matchdays = tournament.startDate && tournament.endDate ? Math.ceil((new Date(tournament.endDate).getTime() - new Date(tournament.startDate).getTime()) / 86_400_000) + 1 : "--";

  const navButton = "flex items-center justify-center rounded-full bg-[#0B0B0B]/10 backdrop-blur-xl";

  return (
    <div className="min-h-screen pb-10 flex flex-col font-medium">
      {/* cover section */}
      <section className="relative w-full h-[270px] mb-4">
        <img src={tournament.coverImage || "/default-cover.png"} alt="" className="absolute inset-0 w-full h-[222px] object-cover" />
        <div className="absolute inset-0 bg-linear-to-b from-transparent via-transparent backdrop-blur-xs to-[var(--background)] [mask-image:linear-gradient(to_bottom,transparent,var(--background)_40%)]" />

        {/* navigation */}
        <div className="relative w-[90%] h-[130px] mx-auto flex items-center justify-between z-20">
          <Link href={`/tournaments/${encodeURIComponent(tournament.name)}`} aria-label="Back to tournament" className={`${navButton} w-10 h-10`}>
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M13.5 20.002H27" />
              <path d="M18.9999 26.002C18.9999 26.002 13 21.583 13 20.0019C13 18.4208 19 14.002 19 14.002" />
            </svg>
          </Link>
          <Link href="/" aria-label="Rules" className={`${navButton} w-8 h-8`}>
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 11H20" />
              <path d="M12 15H16" />
              <path d="M17 25.5V25C17 22.1716 17 20.7574 17.8787 19.8787C18.7574 19 20.1716 19 23 19H23.5M24 17.3431V14C24 10.2288 24 8.34315 22.8284 7.17157C21.6569 6 19.7712 6 16 6C12.2288 6 10.3431 6 9.17157 7.17157C8 8.34314 8 10.2288 8 14V18.5442C8 21.7892 8 23.4117 8.88607 24.5107C9.06508 24.7327 9.26731 24.9349 9.48933 25.1139C10.5883 26 12.2108 26 15.4558 26C16.1614 26 16.5141 26 16.8372 25.886C16.9044 25.8623 16.9702 25.835 17.0345 25.8043C17.3436 25.6564 17.593 25.407 18.0919 24.9081L22.8284 20.1716C23.4065 19.5935 23.6955 19.3045 23.8478 18.9369C24 18.5694 24 18.1606 24 17.3431Z" />
            </svg>
          </Link>
        </div>

        {/* profile information */}
        <section className="absolute -bottom-5 left-1/2 -translate-x-1/2 flex flex-col items-center text-center w-[90%] py-[24px]">
          <img src={tournament.logo || "/logo.png"} alt="" className="w-[80px] h-[80px] rounded-full object-cover bg-[var(--background)]" />
          <p className="text-[18px] text-nowrap">{tournament.name}</p>

          <p className="flex items-center gap-[10px] text-[14px] text-[var(--muted)] capitalize pb-4">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="#B5B5B5" strokeLinecap="round" aria-hidden="true">
              <path d="M8.75 5.54175C8.75 6.50827 7.96652 7.29175 7 7.29175C6.03347 7.29175 5.25 6.50827 5.25 5.54175C5.25 4.57525 6.03347 3.79175 7 3.79175C7.96652 3.79175 8.75 4.57525 8.75 5.54175Z" />
              <path d="M7 1.16675C9.36763 1.16675 11.375 3.16643 11.375 5.59244C11.375 8.05708 9.33497 9.78666 7.45062 10.9628C7.31331 11.0418 7.15802 11.0834 7 11.0834C6.84197 11.0834 6.68669 11.0418 6.54937 10.9628C4.66856 9.77517 2.625 8.0656 2.625 5.59244C2.625 3.16643 4.63237 1.16675 7 1.16675Z" />
              <path d="M10.5 11.6667C10.5 12.3111 8.93299 12.8334 7 12.8334C5.067 12.8334 3.5 12.3111 3.5 11.6667" />
            </svg>
            {tournament.location}
          </p>

          {/* tabs */}
          <nav className="flex justify-center gap-2 px-5 text-[14px] border-b border-[#18191B]">
            {teamTabs.map(({ label, value }) => (
              <button key={value} type="button" onClick={() => setTab(value)} className={`relative shrink-0 whitespace-nowrap px-2 py-3 transition-colors ${tab === value ? "text-white" : "text-[var(--muted)]"}`}>
                {label}
                {tab === value && <span className="absolute bottom-0 left-1/2 h-0.5 w-[80%] -translate-x-1/2 rounded-full bg-[var(--primary)]" />}
              </button>
            ))}
          </nav>
        </section>
      </section>
      {tab === "overview" ? <AdminData tournamentId={tournament.id} teams={tournament.teams.length} matchdays={matchdays} goals={goals} assists={assists} /> : <NoTournamentData />}
      {/* {tab === "fixtures" ? <AdminData teams={tournament.teams.length} matchdays={matchdays} goals={goals} assists={assists} /> : <NoTournamentData />} */}
      {/* {tab === "format" ? <AdminData teams={tournament.teams.length} matchdays={matchdays} goals={goals} assists={assists} /> : <NoTournamentData />} */}
      {/* {tab === "teams" ? <AdminData teams={tournament.teams.length} matchdays={matchdays} goals={goals} assists={assists} /> : <NoTournamentData />} */}
      {/* {tab === "stats" ? <AdminData teams={tournament.teams.length} matchdays={matchdays} goals={goals} assists={assists} /> : <NoTournamentData />} */}
    </div>
  );
}
