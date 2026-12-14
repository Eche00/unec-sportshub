"use client";

import MatchCard from "@/components/match/MatchCard";
import Loader from "@/components/ui/Loader";
import NoTeam from "@/components/ui/NoTeam";
import NoTournamentData from "@/components/ui/NoTournamentData";
import useMatchesInfo from "@/utils/logics/matches/useMatchesInfo";
import useTournamentInfo from "@/utils/logics/tournaments/useTournamentInfo";
import { useUserInfo } from "@/utils/logics/userinfo";
import useTeamInfo from "@/utils/logics/useteaminfo";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useMemo, useState } from "react";

function page() {
  const { teams, isLoading: teamsLoading } = useTeamInfo();
  const { tournament, filteredTournaments, loading: tournamentsLoading } = useTournamentInfo();
  const { matches, filteredMatches } = useMatchesInfo();

  const { userInfo } = useUserInfo();
  const router = useRouter();

  const myTeams = useMemo(() => {
    if (!userInfo?.uid) return [];
    return teams.filter((team) => team.createdBy === userInfo.uid);
  }, [teams, userInfo?.uid]);

  const totalPlayers = useMemo(() => {
    return myTeams.reduce((total, team) => total + (team.playerIds?.length || 0), 0);
  }, [myTeams]);

  const myTournaments = useMemo(() => {
    if (!userInfo?.uid) return [];
    return filteredTournaments.filter((tournament) => tournament.createdBy === userInfo.uid);
  }, [filteredTournaments, userInfo?.uid]);
  const filteredMatchess = useMemo(() => {
    if (!userInfo?.uid) {
      return [];
    }

    return filteredMatches.filter((match) => match.createdBy === userInfo.uid);
  }, [filteredMatches, userInfo?.uid]);

  const isLoading = teamsLoading || tournamentsLoading;

  if (isLoading) return <Loader />;

  return (
    <div className=" w-[90%] mx-auto pb-10">
      {/* overview data  */}
      <section className=" grid grid-cols-2 gap-[8px] pb-5">
        {/* teams  */}
        <div className=" bg-[#141414] border border-[#18191B] rounded-xl flex flex-col gap-[12px] p-[12px]">
          <span>
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M0 20C0 8.95431 8.95431 0 20 0C31.0457 0 40 8.95431 40 20C40 31.0457 31.0457 40 20 40C8.95431 40 0 31.0457 0 20Z" fill="#008000" fill-opacity="0.1" />
              <path
                d="M26.4995 28.5C26.2663 25.5685 23.8417 23.2477 20.808 23.0521L19.9995 23C19.7107 23.0076 19.4416 23.0178 19.1877 23.0298C16.1808 23.1723 13.7304 25.5974 13.4995 28.5"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke="#34C759"
              />
              <path
                d="M23.2495 17.25C23.2495 19.0449 21.7944 20.5 19.9995 20.5C18.2046 20.5 16.7495 19.0449 16.7495 17.25C16.7495 15.4551 18.2046 14 19.9995 14C21.7944 14 23.2495 15.4551 23.2495 17.25Z"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke="#34C759"
              />
              <path
                d="M13.5026 16.5C13.1792 15.9948 12.9917 15.3943 12.9917 14.75C12.9917 12.9551 14.4468 11.5 16.2417 11.5C16.6876 11.5 17.1126 11.5898 17.4995 11.7524"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke="#34C759"
              />
              <path
                d="M26.4964 16.5C26.8198 15.9948 27.0073 15.3943 27.0073 14.75C27.0073 12.9551 25.5522 11.5 23.7573 11.5C23.3114 11.5 22.8864 11.5898 22.4995 11.7524"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke="#34C759"
              />
              <path d="M30.0007 25.9996C29.8208 23.7374 27.9995 21.5 25.9995 21" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="#34C759" />
              <path d="M9.99927 25.9996C10.1792 23.7374 12.0005 21.5 14.0005 21" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="#34C759" />
            </svg>
          </span>
          <div className=" flex flex-col gap-[4px]">
            <p className=" text-white text-[20px]">{myTeams.length}</p>
            <span className=" text-[12px] text-[var(--muted)]">Teams</span>
          </div>
        </div>

        {/* players  */}
        <div className=" bg-[#141414] border border-[#18191B] rounded-xl flex flex-col gap-[12px] p-[12px]">
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 20C0 8.95431 8.95431 0 20 0C31.0457 0 40 8.95431 40 20C40 31.0457 31.0457 40 20 40C8.95431 40 0 31.0457 0 20Z" fill="#FF6201" fill-opacity="0.1" />
            <path d="M24 15C24 17.2091 22.2091 19 20 19C17.7909 19 16 17.2091 16 15C16 12.7909 17.7909 11 20 11C22.2091 11 24 12.7909 24 15Z" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="#FF6201" />
            <path d="M20 22C15 22 12 24.5 12 27C12 28.1046 12.8954 29 14 29H26C27.1046 29 28 28.1046 28 27C28 24.5 25 22 20 22Z" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="#FF6201" />
          </svg>

          <div className=" flex flex-col gap-[4px]">
            <p className=" text-white text-[20px]">{totalPlayers}</p>
            <span className=" text-[12px] text-[var(--muted)]">Registered Players</span>
          </div>
        </div>

        {/* matches  */}
        <div className=" bg-[#141414] border border-[#18191B] rounded-xl flex flex-col gap-[12px] p-[12px]">
          <span>
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M0 20C0 8.95431 8.95431 0 20 0C31.0457 0 40 8.95431 40 20C40 31.0457 31.0457 40 20 40C8.95431 40 0 31.0457 0 20Z" fill="#0088FF" fill-opacity="0.1" />
              <path
                d="M10 16.5714C10 14.4164 10 13.3389 10.5858 12.6695C11.1716 12 12.1144 12 14 12H26C27.8856 12 28.8284 12 29.4142 12.6695C30 13.3389 30 14.4164 30 16.5714V23.4286C30 25.5836 30 26.6611 29.4142 27.3305C28.8284 28 27.8856 28 26 28H14C12.1144 28 11.1716 28 10.5858 27.3305C10 26.6611 10 25.5836 10 23.4286V16.5714Z"
                stroke-width="1.5"
                stroke-linejoin="round"
                stroke="#0088FF"
              />
              <path d="M22 20C22 21.1046 21.1046 22 20 22C18.8954 22 18 21.1046 18 20C18 18.8954 18.8954 18 20 18C21.1046 18 22 18.8954 22 20Z" stroke-width="1.5" stroke-linejoin="round" stroke="#0088FF" />
              <path d="M20 18V13M20 22V27" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="#0088FF" />
              <path d="M30 17H27.5C26.9477 17 26.5 17.4477 26.5 18V22C26.5 22.5523 26.9477 23 27.5 23H30" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="#0088FF" />
              <path d="M10 17H12.5C13.0523 17 13.5 17.4477 13.5 18V22C13.5 22.5523 13.0523 23 12.5 23H10" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="#0088FF" />
            </svg>
          </span>
          <div className=" flex flex-col gap-[4px]">
            <p className=" text-white text-[20px]">{filteredMatchess.length}</p>
            <span className=" text-[12px] text-[var(--muted)]">Matches</span>
          </div>
        </div>

        {/* tournaments  */}
        <div className=" bg-[#141414] border border-[#18191B] rounded-xl flex flex-col gap-[12px] p-[12px]">
          <span>
            <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M0 18C0 8.05888 8.05888 0 18 0C27.9411 0 36 8.05888 36 18C36 27.9411 27.9411 36 18 36C8.05888 36 0 27.9411 0 18Z" fill="#FF6201" fill-opacity="0.1" />
              <path
                d="M23.4167 13.8333C23.4167 15.6743 21.9242 17.1667 20.0833 17.1667C18.2424 17.1667 16.75 15.6743 16.75 13.8333C16.75 11.9924 18.2424 10.5 20.0833 10.5C21.9242 10.5 23.4167 11.9924 23.4167 13.8333Z"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke="#FF6201"
              />
              <path d="M14.6667 17.1667C13.286 17.1667 12.1667 16.0475 12.1667 14.6667C12.1667 13.286 13.286 12.1667 14.6667 12.1667" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="#FF6201" />
              <path
                d="M20.0833 19.6667C16.177 19.6667 13.8333 21.7501 13.8333 23.8334C13.8333 24.7539 14.5328 25.5001 15.3958 25.5001H24.7708C25.6337 25.5001 26.3333 24.7539 26.3333 23.8334C26.3333 21.7501 23.9895 19.6667 20.0833 19.6667Z"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke="#FF6201"
              />
              <path d="M11.3334 24.666H10.9167C10.2264 24.666 9.66675 24.0264 9.66675 23.2374C9.66675 21.8942 10.7276 20.551 12.5834 19.9678" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="#FF6201" />
            </svg>
          </span>
          <div className=" flex flex-col gap-[4px]">
            <p className=" text-white text-[20px]">{myTournaments.length}</p>
            <span className=" text-[12px] text-[var(--muted)]">Tournaments</span>
          </div>
        </div>
      </section>

      {/* other data  */}
      <div className="flex flex-col gap-4">
        <div className=" bg-[var(--background)] flex items-center justify-between ">
          <p className="text-[var(--muted)] text-[14px] uppercase">TOURNAMENTS</p>
          <span className="flex items-center gap-[8px] text-[12px] text-[var(--muted)]" onClick={() => router.push("/tournaments/all")}>
            See all
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M10.7915 7H2.9165" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
              <path d="M7.5835 10.5C7.5835 10.5 11.0835 7.92231 11.0835 7C11.0835 6.07763 7.5835 3.5 7.5835 3.5" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
            </svg>
          </span>
        </div>
        {myTournaments.length > 0 ? (
          myTournaments.slice(0, 3).map((tournament) => (
            <Link href={`/tournaments/${encodeURIComponent(tournament.name.trim())}`} key={tournament.id} className=" p-4  bg-[#141414] rounded-[24px] border-b border-[#18191B] flex flex-col gap-[12px]">
              <section className=" w-full h-[80px] relative rounded-xl overflow-hidden">
                {/* cover photo  */}
                <img src="/tournament-cover.jpg" alt="" className="absolute inset-0 w-full h-full object-cover " />

                {/* details  */}
                <div className="absolute top-1/2 -translate-y-1/2 left-3 flex items-center gap-4">
                  <img src="/tournament-cover.jpg" alt="" className=" w-[48px] h-[48px] rounded-xl object-cover " />
                  <p className="flex flex-col text-sm font-medium text-gray-200 block capitalize">
                    {tournament.name}
                    <span>{tournament.category}</span>
                  </p>
                </div>

                <div className="absolute top-2 right-2 bg-[#FFFFFF] text-[var(--primary)] text-[12px] px-2 rounded-full flex gap-1 items-center capitalize">
                  <div className="w-1 h-1 rounded-full bg-[var(--primary)]"></div>
                  {tournament.status}
                </div>
              </section>

              <section className="flex flex-col gap-[8px]">
                <p className="flex items-center gap-[10px] text-[12px] text-[var(--muted)]">
                  <span>
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M9.33366 1.16675V3.50008M4.66699 1.16675V3.50008" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
                      <path
                        d="M7.58333 2.33325H6.41667C4.21678 2.33325 3.11684 2.33325 2.43342 3.01667C1.75 3.70009 1.75 4.80003 1.75 6.99992V8.16659C1.75 10.3665 1.75 11.4664 2.43342 12.1498C3.11684 12.8333 4.21678 12.8333 6.41667 12.8333H7.58333C9.7832 12.8333 10.8832 12.8333 11.5666 12.1498C12.25 11.4664 12.25 10.3665 12.25 8.16659V6.99992C12.25 4.80003 12.25 3.70009 11.5666 3.01667C10.8832 2.33325 9.7832 2.33325 7.58333 2.33325Z"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke="#B5B5B5"
                      />
                      <path d="M1.75 5.83325H12.25" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
                      <path d="M6.41699 8.16675H9.33366M4.66699 8.16675H4.67223M7.58366 10.5001H4.66699M9.33366 10.5001H9.32841" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
                    </svg>
                  </span>
                  {tournament.startDate} • {tournament.endDate}
                </p>
                <p className="flex items-center gap-[10px] text-[12px] text-[var(--muted)]">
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
                  {tournament.location}
                </p>
              </section>
            </Link>
          ))
        ) : (
          <>
            <NoTournamentData />
          </>
        )}
      </div>
      {/* all teams */}
      {myTeams.length > 0 && (
        <section className="flex flex-col gap-5">
          <div className="sticky top-[60px] bg-[var(--background)] flex items-center justify-between py-5">
            <p className="text-[var(--muted)] text-[14px] uppercase">All Teams</p>
            <span className="flex items-center gap-[8px] text-[12px] text-[var(--muted)] cursor-pointer" onClick={() => router.push("/teams/all")}>
              See more
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M10.7915 7H2.9165" strokeLinecap="round" strokeLinejoin="round" stroke="#B5B5B5" />
                <path d="M7.5835 10.5C7.5835 10.5 11.0835 7.92231 11.0835 7C11.0835 6.07763 7.5835 3.5 7.5835 3.5" strokeLinecap="round" strokeLinejoin="round" stroke="#B5B5B5" />
              </svg>
            </span>
          </div>

          <div className="flex flex-col gap-[8px] w-full">
            {myTeams.length > 0 ? (
              myTeams.map((team) => (
                <div onClick={() => router.push(`/teams/${encodeURIComponent(team.id)}`)} key={team.id} className="p-[12px] border-b border-[#18191B] flex items-center gap-[16px] cursor-pointer">
                  <img src={team.logo || "/logo.png"} alt="" className="w-[24px] h-[24px] object-cover rounded-full" />
                  <p className="text-white text-[14px] flex flex-col gap-[2px]">
                    {team.name}
                    <span className="text-[var(--muted)] text-[12px]">{team.shortName}</span>
                  </p>
                </div>
              ))
            ) : (
              <>
                <NoTeam />
              </>
            )}
          </div>
        </section>
      )}
      {/* fixtures  */}
      <section>
        <div className=" flex items-center justify-between py-5">
          <p className="text-[var(--muted)] text-[14px] uppercase">Fixtures</p>
          <span className="flex items-center gap-[8px] text-[12px] text-[var(--muted)]" onClick={() => router.push("/fixtures")}>
            See all
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M10.7915 7H2.9165" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
              <path d="M7.5835 10.5C7.5835 10.5 11.0835 7.92231 11.0835 7C11.0835 6.07763 7.5835 3.5 7.5835 3.5" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
            </svg>
          </span>
        </div>
        {filteredMatchess.length > 0 ? (
          filteredMatchess.slice(0, 1).map((match) => <MatchCard key={match.id} {...match} />)
        ) : (
          <>
            <NoTournamentData />
          </>
        )}
      </section>
    </div>
  );
}

export default page;
