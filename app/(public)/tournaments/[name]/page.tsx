"use client";

import React, { useState } from "react";
import { ArrowDropDown, Close, EmojiEvents, EventBusy } from "@mui/icons-material";
import { motion } from "framer-motion";
import { useParams, useRouter } from "next/navigation";
import Loader from "@/components/ui/Loader";
import MatchCard from "@/components/match/MatchCard";
import Empty from "@/components/ui/Empty";
import Link from "next/link";
import NoTournamentData from "@/components/ui/NoTournamentData";
import TournamentData from "@/components/ui/TournamentData";
import useMatchesInfo from "@/utils/logics/matches/useMatchesInfo";
import useTournamentInfo, { DrawMatch } from "@/utils/logics/tournaments/useTournamentInfo";
import { useUserInfo } from "@/utils/logics/userinfo";

function page() {
  const params = useParams<{ name: string }>();
  const router = useRouter();
  const tournamentName = decodeURIComponent(params.name).trim();
  const { userInfo } = useUserInfo();

  // hooks

  const { tournaments, loading } = useTournamentInfo();
  const { matches, statusStyles } = useMatchesInfo();

  const [activeTab, setActiveTab] = useState<"teams" | "standings" | "live" | "upcoming" | "past" | "stats">("teams");

  const [statView, setStatView] = useState<"goals" | "assists" | "yellowCards" | "redCards">("goals");

  const [openTeam, setOpenTeam] = useState<string | null>(null);

  // data

  const normalize = (s?: string) => (s ?? "").trim().replace(/\s+/g, " ").toLowerCase();

  const tournament = tournaments.find((item) => normalize(item.name) === normalize(tournamentName));
  const tournamentMatches = matches.filter((m) => m.tournamentId === tournament?.id);
  const upcomingMatches = tournamentMatches.filter((m) => m.status === "upcoming");
  const liveMatches = tournamentMatches.filter((m) => m.status === "live" || m.status === "halftime");
  const pastMatches = tournamentMatches.filter((m) => m.status === "finished");

  // tournament-dependent data
  const statLabels = { goals: "Goals", assists: "Assists", yellowCards: "Yellow Cards", redCards: "Red Cards" };
  const isMyTournament = !!userInfo?.uid && tournament?.createdBy === userInfo.uid;
  const ROUND_ORDER: DrawMatch["round"][] = ["Round of 32", "Round of 16", "Quarter Final", "Semi Final", "Third Place", "Final"];

  const allTournamentPlayers = React.useMemo(() => {
    if (!tournament?.teams?.length) return [];

    const recordedStats = tournament.topScorers ?? [];

    return tournament.teams.flatMap((team) =>
      (team.squad ?? []).map((player) => {
        // find the player's stats
        const stats = recordedStats.find((stat) => {
          // check id first
          if (stat.id && player.id && stat.id === player.id) return true;

          // check playerId
          if ("playerId" in stat && stat.playerId && stat.playerId === player.id) return true;

          // fallback to player name
          if (stat.playerName && player.name && stat.playerName.toLowerCase().trim() === player.name.toLowerCase().trim()) return true;

          return false;
        });

        return { id: player.id, playerName: player.name, teamName: team.name, goals: stats?.goals ?? 0, assists: stats?.assists ?? 0, yellowCards: stats?.yellowCards ?? 0, redCards: stats?.redCards ?? 0 };
      }),
    );
  }, [tournament?.teams, tournament?.topScorers]);

  const sortedPlayers = React.useMemo(() => {
    return [...allTournamentPlayers].sort((a, b) => {
      // Primary: highest selected stat first
      if (b[statView] !== a[statView]) {
        return b[statView] - a[statView];
      }

      // Tiebreaker: highest assists first
      if (b.assists !== a.assists) {
        return b.assists - a.assists;
      }

      // Optional second tiebreaker: fewer red cards first
      if (b.redCards !== a.redCards) {
        return a.redCards - b.redCards;
      }

      // Final tiebreaker: alphabetical name
      return a.playerName.localeCompare(b.playerName);
    });
  }, [allTournamentPlayers, statView]);

  // conditional returns
  if (loading) return <Loader />;
  if (!tournament) return <Empty />;

  return (
    <div className="min-h-screen pb-10 flex flex-col font-medium">
      {/*  cover section  */}
      <section className="sticky top-0 w-full h-[350px] z-20">
        <img src={tournament.coverImage || "/default-cover.png"} alt="" className="absolute inset-0 w-full h-[222px] object-cover" />
        <div className="absolute inset-0 bg-linear-to-b from-transparent via-transparent backdrop-blur-xs to-[var(--background)] [mask-image:linear-gradient(to_bottom,transparent,var(--background)_40%)]" />

        {/* navigation */}
        <div className="relative w-[90%] h-[130px] mx-auto flex items-center justify-between overflow-hidden z-20">
          {/* Back Button */}
          <Link href="/tournaments">
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              <foreignObject x="-50" y="-50" width="140" height="140">
                <div style={{ backdropFilter: "blur(25px)", clipPath: "url(#bgblur_0_480_69723_clip_path)", height: "100%", width: "100%" }}></div>
              </foreignObject>
              <g data-figma-bg-blur-radius="50">
                <path d="M0 20C0 8.95431 8.95431 0 20 0C31.0457 0 40 8.95431 40 20C40 31.0457 31.0457 40 20 40C8.95431 40 0 31.0457 0 20Z" fill="#0B0B0B" fill-opacity="0.1" />
                <path d="M13.5 20.002H27" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="white" />
                <path d="M18.9999 26.002C18.9999 26.002 13 21.583 13 20.0019C13 18.4208 19 14.002 19 14.002" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="white" />
              </g>
              <defs>
                <clipPath id="bgblur_0_480_69723_clip_path" transform="translate(50 50)">
                  <path d="M0 20C0 8.95431 8.95431 0 20 0C31.0457 0 40 8.95431 40 20C40 31.0457 31.0457 40 20 40C8.95431 40 0 31.0457 0 20Z" />
                </clipPath>
              </defs>
            </svg>
          </Link>
          {/* Rules Button */}
          {/* Settings Button */}
          {isMyTournament ? (
            <Link href={`/edit-tournament/${tournament?.name}`}>
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                <foreignObject x="-50" y="-50" width="140" height="140">
                  <div style={{ backdropFilter: "blur(25px)", clipPath: "url(#bgblur_0_480_69723_clip_path)", height: "100%", width: "100%" }}></div>
                </foreignObject>
                <g data-figma-bg-blur-radius="50">
                  <path d="M0 20C0 8.95431 8.95431 0 20 0C31.0457 0 40 8.95431 40 20C40 31.0457 31.0457 40 20 40C8.95431 40 0 31.0457 0 20Z" fill="#0B0B0B" fill-opacity="0.1" />
                  <path d="M23.5 20C23.5 21.933 21.933 23.5 20 23.5C18.067 23.5 16.5 21.933 16.5 20C16.5 18.067 18.067 16.5 20 16.5C21.933 16.5 23.5 18.067 23.5 20Z" stroke-width="1.5" stroke="white" />
                  <path
                    d="M29.011 22.0968C29.5329 21.9561 29.7939 21.8857 29.8969 21.7511C30 21.6166 30 21.4001 30 20.9672V19.0335C30 18.6006 30 18.3841 29.8969 18.2496C29.7938 18.115 29.5329 18.0446 29.011 17.9039C27.0606 17.3779 25.8399 15.3388 26.3433 13.4012C26.4817 12.8683 26.5509 12.6019 26.4848 12.4456C26.4187 12.2893 26.2291 12.1817 25.8497 11.9663L24.125 10.987C23.7528 10.7757 23.5667 10.67 23.3997 10.6925C23.2326 10.715 23.0442 10.903 22.6672 11.279C21.208 12.7348 18.7936 12.7347 17.3343 11.279C16.9574 10.9029 16.769 10.7149 16.6019 10.6924C16.4349 10.6699 16.2488 10.7756 15.8765 10.9869L14.1518 11.9662C13.7725 12.1815 13.5829 12.2892 13.5168 12.4455C13.4507 12.6017 13.5199 12.8682 13.6582 13.4011C14.1614 15.3388 12.9397 17.3779 10.989 17.9039C10.4671 18.0446 10.2062 18.115 10.1031 18.2495C10 18.3841 10 18.6006 10.1031 18.7511C10.2062 21.8857 10.4671 21.9561 10.989 22.0968C12.9394 22.6228 14.1601 24.6619 13.6567 26.5995C13.5183 27.1324 13.4491 27.3988 13.5152 27.5551C13.5813 27.7114 13.7709 27.8191 14.1502 28.0344L15.8749 29.0137C16.2472 29.225 16.4333 29.3307 16.6004 29.3082C16.7675 29.2857 16.9559 29.0976 17.3327 28.7216C18.7927 27.2647 21.2088 27.2646 22.6689 28.7215C23.0457 29.0976 23.2341 29.2856 23.4012 29.3081C23.5682 29.3306 23.7544 29.2249 24.1266 29.0136L25.8513 28.0343C26.2307 27.819 26.4204 27.7113 26.4864 27.555C26.5525 27.3987 26.4833 27.1323 26.3448 26.5994C25.8412 24.6619 27.0609 22.6229 29.011 22.0968Z"
                    stroke-width="1.5"
                    stroke-linecap="round"
                    stroke="white"
                  />
                </g>
                <defs>
                  <clipPath id="bgblur_0_69725_clip_path" transform="translate(50 50)">
                    <path d="M0 20C0 8.95431 8.95431 0 20 0C31.0457 0 40 8.95431 40 20C40 31.0457 31.0457 40 20 40C8.95431 40 0 31.0457 0 20Z" />
                  </clipPath>
                </defs>
              </svg>
            </Link>
          ) : (
            <Link href="/">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <foreignObject x="-50" y="-50" width="132" height="132">
                  <div style={{ backdropFilter: "blur(25px)", clipPath: "url(#bgblur_0_806_32599_clip_path)", height: "100%", width: "100%" }}></div>
                </foreignObject>
                <g data-figma-bg-blur-radius="50">
                  <path d="M0 16C0 7.16344 7.16344 0 16 0C24.8366 0 32 7.16344 32 16C32 24.8366 24.8366 32 16 32C7.16344 32 0 24.8366 0 16Z" fill="#0B0B0B" fill-opacity="0.1" />
                  <path d="M12 11H20" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="white" />
                  <path d="M12 15H16" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="white" />
                  <path
                    d="M17 25.5V25C17 22.1716 17 20.7574 17.8787 19.8787C18.7574 19 20.1716 19 23 19H23.5M24 17.3431V14C24 10.2288 24 8.34315 22.8284 7.17157C21.6569 6 19.7712 6 16 6C12.2288 6 10.3431 6 9.17157 7.17157C8 8.34314 8 10.2288 8 14V18.5442C8 21.7892 8 23.4117 8.88607 24.5107C9.06508 24.7327 9.26731 24.9349 9.48933 25.1139C10.5883 26 12.2108 26 15.4558 26C16.1614 26 16.5141 26 16.8372 25.886C16.9044 25.8623 16.9702 25.835 17.0345 25.8043C17.3436 25.6564 17.593 25.407 18.0919 24.9081L22.8284 20.1716C23.4065 19.5935 23.6955 19.3045 23.8478 18.9369C24 18.5694 24 18.1606 24 17.3431Z"
                    stroke-width="1.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke="white"
                  />
                </g>
                <defs>
                  <clipPath id="bgblur_0_806_32599_clip_path" transform="translate(50 50)">
                    <path d="M0 16C0 7.16344 7.16344 0 16 0C24.8366 0 32 7.16344 32 16C32 24.8366 24.8366 32 16 32C7.16344 32 0 24.8366 0 16Z" />
                  </clipPath>
                </defs>
              </svg>
            </Link>
          )}
        </div>

        {/*  profile information  */}
        <section className="absolute -bottom-5 left-1/2 -translate-x-1/2 flex flex-col items-center justify-center text-center w-[90%] mx-auto py-[24px]">
          {/* profile image */}
          <img src={tournament.logo || "/logo.png"} alt="" className="w-[80px] h-[80px] rounded-full object-cover bg-[var(--background)]" />

          {/*  name  */}
          <p className="flex items-center justify-center gap-[8px] text-[18px] text-nowrap">{tournament?.name || "Tournament"}</p>

          {/* location*/}
          <p className="flex items-center gap-[10px] text-[14px] text-[var(--muted)] capitalize pb-4">
            <span>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M8.75 5.54175C8.75 6.50827 7.96652 7.29175 7 7.29175C6.03347 7.29175 5.25 6.50827 5.25 5.54175C5.25 4.57525 6.03347 3.79175 7 3.79175C7.96652 3.79175 8.75 4.57525 8.75 5.54175Z" stroke="#B5B5B5" />
                <path
                  d="M7 1.16675C9.36763 1.16675 11.375 3.16643 11.375 5.59244C11.375 8.05708 9.33497 9.78666 7.45062 10.9628C7.31331 11.0418 7.15802 11.0834 7 11.0834C6.84197 11.0834 6.68669 11.0418 6.54937 10.9628C4.66856 9.77517 2.625 8.0656 2.625 5.59244C2.625 3.16643 4.63237 1.16675 7 1.16675Z"
                  stroke="#B5B5B5"
                />
                <path d="M10.5 11.6667C10.5 12.3111 8.93299 12.8334 7 12.8334C5.067 12.8334 3.5 12.3111 3.5 11.6667" stroke-linecap="round" stroke="#B5B5B5" />
              </svg>
            </span>
            {tournament?.location}
          </p>

          {/* stats */}
          <section className="flex items-center justify-center gap-[8px] py-[12px] border-y border-[#141414]">
            <div className="min-w-[88px] flex flex-col items-center gap-[4px]">
              <p className="text-[14px] text-[var(--muted)]">Matches played</p>
              <span className="text-[24px] text-white">0</span>
            </div>
            <hr className="h-[50px] w-[1px] bg-[#3C3C3C] border-none" />
            <div className="w-[88px] flex flex-col items-center gap-[4px]">
              <p className="text-[14px] text-[var(--muted)]">Teams</p>
              <span className="text-[24px] text-white">{tournament.teams.length}</span>
            </div>
            <hr className="h-[50px] w-[1px] bg-[#3C3C3C] border-none" />
            <div className="w-[88px] flex flex-col items-center gap-[4px]">
              <p className="text-[14px] text-[var(--muted)]">Matchdays</p>
              <span className="text-[24px] text-white"> {tournament.startDate && tournament.endDate ? Math.ceil((new Date(tournament.endDate).getTime() - new Date(tournament.startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1 : "--"}</span>
            </div>
          </section>
        </section>
      </section>

      {/* tournament details section  */}
      <section>
        <div className=" py-[12px] px-[20px]">
          <p className="text-[var(--muted)] text-[14px] uppercase">Teams</p>
        </div>
        <div className="flex items-center  gap-[8px] overflow-x-auto w-full px-[20px]">
          {tournament.teams.map((team) => (
            <div key={team.id} className="relative shrink-0 flex flex-col items-center justify-center w-[74px] h-[74px] rounded-sm bg-[#141414] border border-[#18191B] gap-[8px]">
              <img src={team.logo || "/tournamentTeam.png"} alt="" className="w-8 h-8 object-cover bg-white rounded-full" />
              <h3 className="text-[8px] font-medium text-white">{team.name}</h3>
            </div>
          ))}
        </div>
      </section>
      {/* {tournament?.startDate && new Date(tournament.startDate).getTime() > Date.now() ? (
        <section className="w-[90%] mx-auto flex-1 h-full flex items-center justify-center">
          <NoTournamentData />
        </section>
      ) : (
        <TournamentData sortedPlayers={sortedPlayers} />
      )} */}
      <TournamentData sortedPlayers={sortedPlayers} />
    </div>
  );
}

export default page;
