"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { SportsSoccer } from "@mui/icons-material";
import Loader from "@/components/ui/Loader";
import Empty from "@/components/ui/Empty";
// change this path if TeamsFormations lives somewhere else
import useMatchesInfo from "@/utils/logics/matches/useMatchesInfo";
import useTournamentInfo from "@/utils/logics/tournaments/useTournamentInfo";
import TeamsFormations from "@/components/formation/TeamsFormations";
import Lineup from "@/components/formation/Lineup";
import MatchEvents from "@/components/match/MatchEvents";
import { useUserInfo } from "@/utils/logics/userinfo";

// "2026-12-29" -> "Tue, Dec 29" (T00:00 keeps it in local time)
const formatDate = (date: string) => new Date(`${date}T00:00`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

const cardIcon = (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M8 13.5H16M8 8.5H12" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path
      d="M6.09881 19C4.7987 18.8721 3.82475 18.4816 3.17157 17.8284C2 16.6569 2 14.7712 2 11V10.5C2 6.72876 2 4.84315 3.17157 3.67157C4.34315 2.5 6.22876 2.5 10 2.5H14C17.7712 2.5 19.6569 2.5 20.8284 3.67157C22 4.84315 22 6.72876 22 10.5V11C22 14.7712 22 16.6569 20.8284 17.8284C19.6569 19 14 19 14 19C13.4395 19.0125 12.9931 19.0551 12.5546 19.155C11.3562 19.4309 10.2465 20.0441 9.14987 20.5789C7.58729 21.3408 6.806 21.7218 6.31569 21.3651C5.37769 20.6665 6.29454 18.5019 6.5 17.5"
      stroke="white"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

export default function Page() {
  const params = useParams();
  const id = params?.id as string;
  const { userInfo } = useUserInfo();

  const { match, statusStyles, getMatchById, getMatchTime } = useMatchesInfo();
  const { tournaments } = useTournamentInfo();

  const [activeTab, setActiveTab] = useState("Formation");

  // fetch match on load, and stop listening on leave
  useEffect(() => {
    if (!id) return;
    return getMatchById(id);
  }, [id]);

  if (!match) return <Loader />;

  const tabs = ["Formation", "Lineups", "Events"];
  const tournament = tournaments.find((tournament) => tournament.id === match.tournamentId);

  const isMyMatch = !!userInfo?.uid && match?.createdBy === userInfo.uid;

  return (
    <main className="min-h-screen text-white pb-8 z-20">
      <section className="w-full h-[350px] sticky top-0 z-20">
        <img src="/default-cover.png" alt="" className="absolute inset-0 w-full h-[150px] object-cover" />
        <div className="absolute inset-0 bg-linear-to-b from-transparent via-transparent backdrop-blur-xs to-[var(--background)] [mask-image:linear-gradient(to_bottom,transparent,var(--background)_40%)]" />

        {/* navigation */}
        <div className="relative w-[90%] h-[130px] mx-auto flex items-center justify-between overflow-hidden z-20">
          {/* Back Button */}
          <Link href="/">
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M0 20C0 8.95431 8.95431 0 20 0C31.0457 0 40 8.95431 40 20C40 31.0457 31.0457 40 20 40C8.95431 40 0 31.0457 0 20Z" fill="#0B0B0B" fillOpacity="0.1" />
              <path d="M13.5 20.002H27" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="white" />
              <path d="M18.9999 26.002C18.9999 26.002 13 21.583 13 20.0019C13 18.4208 19 14.002 19 14.002" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="white" />
            </svg>
          </Link>

          {/* Settings Button */}
          {isMyMatch && (
            <Link href="/settings">
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M0 20C0 8.95431 8.95431 0 20 0C31.0457 0 40 8.95431 40 20C40 31.0457 31.0457 40 20 40C8.95431 40 0 31.0457 0 20Z" fill="#0B0B0B" fillOpacity="0.1" />
                <path d="M23.5 20C23.5 21.933 21.933 23.5 20 23.5C18.067 23.5 16.5 21.933 16.5 20C16.5 18.067 18.067 16.5 20 16.5C21.933 16.5 23.5 18.067 23.5 20Z" strokeWidth="1.5" stroke="white" />
                <path
                  d="M29.011 22.0968C29.5329 21.9561 29.7939 21.8857 29.8969 21.7511C30 21.6166 30 21.4001 30 20.9672V19.0335C30 18.6006 30 18.3841 29.8969 18.2496C29.7938 18.115 29.5329 18.0446 29.011 17.9039C27.0606 17.3779 25.8399 15.3388 26.3433 13.4012C26.4817 12.8683 26.5509 12.6019 26.4848 12.4456C26.4187 12.2893 26.2291 12.1817 25.8497 11.9663L24.125 10.987C23.7528 10.7757 23.5667 10.67 23.3997 10.6925C23.2326 10.715 23.0442 10.903 22.6672 11.279C21.208 12.7348 18.7936 12.7347 17.3343 11.279C16.9574 10.9029 16.769 10.7149 16.6019 10.6924C16.4349 10.6699 16.2488 10.7756 15.8765 10.9869L14.1518 11.9662C13.7725 12.1815 13.5829 12.2892 13.5168 12.4455C13.4507 12.6017 13.5199 12.8682 13.6582 13.4011C14.1614 15.3388 12.9397 17.3779 10.989 17.9039C10.4671 18.0446 10.2062 18.115 10.1031 18.2495C10 18.3841 10 18.6006 10.1031 18.7511C10.2062 21.8857 10.4671 21.9561 10.989 22.0968C12.9394 22.6228 14.1601 24.6619 13.6567 26.5995C13.5183 27.1324 13.4491 27.3988 13.5152 27.5551C13.5813 27.7114 13.7709 27.8191 14.1502 28.0344L15.8749 29.0137C16.2472 29.225 16.4333 29.3307 16.6004 29.3082C16.7675 29.2857 16.9559 29.0976 17.3327 28.7216C18.7927 27.2647 21.2088 27.2646 22.6689 28.7215C23.0457 29.0976 23.2341 29.2856 23.4012 29.3081C23.5682 29.3306 23.7544 29.2249 24.1266 29.0136L25.8513 28.0343C26.2307 27.819 26.4204 27.7113 26.4864 27.555C26.5525 27.3987 26.4833 27.1323 26.3448 26.5994C25.8412 24.6619 27.0609 22.6229 29.011 22.0968Z"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  stroke="white"
                />
              </svg>
            </Link>
          )}
        </div>

        {/*  match information  */}
        <section className="absolute -bottom-5 left-1/2 -translate-x-1/2 flex flex-col items-center justify-center text-center w-[90%] mx-auto py-[24px]">
          <div className="min-w-[90%] w-full space-y-6">
            {/* hero match card */}
            <section className=" relative flex flex-col gap-2 w-full">
              <span className={`absolute top-0 left-1/2 -translate-x-1/2 text-[12px] px-3 py-1 rounded-b-sm ${statusStyles[match.status]} flex items-center gap-2`}>
                {match.status.toUpperCase()}
                {match.status === "live" && (
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#EF0107] opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#EF0107]"></span>
                  </span>
                )}
              </span>

              {/* score */}
              <div className="relative flex items-center justify-between text-[14px] font-medium bg-[#0B0B0B33] rounded-xl border border-[#FFFFFF0D] backdrop-blur-2md p-[20px]">
                <span className="flex flex-col items-start gap-2">
                  <img src={match.teamALogo || "/teamA.png"} alt={match.teamA} className="w-[32px] h-[32px] object-contain rounded-full" />
                  {match.teamA}
                </span>

                <div className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center justify-center text-center">
                  {match.status === "upcoming" ? (
                    <span>
                      {formatDate(match.date)} <br /> {match.time}
                    </span>
                  ) : (
                    <div className="text-[24px] font-bold">
                      {match.scoreA} : {match.scoreB}
                    </div>
                  )}
                  {match.status === "finished" && <span className="text-[14px]">FT</span>}
                  {match.status === "halftime" && <span className="text-[14px]">HT</span>}
                  {match.status === "live" && <span className="text-[#FB831C] text-xs font-medium mb-1">{getMatchTime(match)}</span>}
                </div>

                <span className="flex flex-col items-end gap-2 text-right">
                  <img src={match.teamBLogo || "/teamB.png"} alt={match.teamB} className="w-[32px] h-[32px] object-contain rounded-full" />
                  {match.teamB}
                </span>
              </div>

              {/* footer */}
              <section className="grid grid-cols-3 items-center w-full bg-[#0B0B0B33] rounded-xl border border-[#FFFFFF0D] p-[20px]">
                <p className="flex justify-center text-[12px] text-[#B5B5B5] gap-2">
                  <span>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M10.6673 1.33325V3.99992M5.33398 1.33325V3.99992" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="#B5B5B5" />
                      <path
                        d="M8.66667 2.66675H7.33333C4.81917 2.66675 3.5621 2.66675 2.78105 3.44779C2 4.22885 2 5.48592 2 8.00008V9.33341C2 11.8475 2 13.1047 2.78105 13.8857C3.5621 14.6667 4.81917 14.6667 7.33333 14.6667H8.66667C11.1808 14.6667 12.4379 14.6667 13.2189 13.8857C14 13.1047 14 11.8475 14 9.33341V8.00008C14 5.48592 14 4.22885 13.2189 3.44779C12.4379 2.66675 11.1808 2.66675 8.66667 2.66675Z"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        stroke="#B5B5B5"
                      />
                      <path d="M2 6.66675H14" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="#B5B5B5" />
                    </svg>
                  </span>
                  {formatDate(match.date)}
                </p>
                <p className="flex justify-center text-[12px] text-[#B5B5B5] gap-2 text-nowrap">
                  <span>
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path
                        d="M12.8337 6.99996C12.8337 10.2216 10.222 12.8333 7.00033 12.8333C3.77866 12.8333 1.16699 10.2216 1.16699 6.99996C1.16699 3.7783 3.77866 1.16663 7.00033 1.16663C10.222 1.16663 12.8337 3.7783 12.8337 6.99996Z"
                        stroke="#B5B5B5"
                      />
                      <path d="M7 4.66663V6.99996L8.16667 8.16663" strokeLinecap="round" strokeLinejoin="round" stroke="#B5B5B5" />
                    </svg>
                  </span>
                  {match.time}
                </p>
                <p className="flex justify-center text-[12px] text-[#B5B5B5] gap-2">
                  <span>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path
                        d="M9.66732 5.99992C9.66732 6.92039 8.92112 7.66659 8.00065 7.66659C7.08018 7.66659 6.33398 6.92039 6.33398 5.99992C6.33398 5.07945 7.08018 4.33325 8.00065 4.33325C8.92112 4.33325 9.66732 5.07945 9.66732 5.99992Z"
                        strokeWidth="1.5"
                        stroke="#B5B5B5"
                      />
                      <path
                        d="M8.83892 11.6623C8.61405 11.8789 8.31352 11.9999 8.00078 11.9999C7.68798 11.9999 7.38745 11.8789 7.16258 11.6623C5.10352 9.66712 2.34411 7.43825 3.68979 4.20241C4.41738 2.4528 6.16394 1.33325 8.00078 1.33325C9.83758 1.33325 11.5841 2.45281 12.3117 4.20241C13.6557 7.43418 10.9031 9.67399 8.83892 11.6623Z"
                        strokeWidth="1.5"
                        stroke="#B5B5B5"
                      />
                    </svg>
                  </span>
                  {match.location}
                </p>
              </section>
            </section>
            {/* tabs */}
            <div className="flex items-center justify-center gap-3 border-b border-[#FFFFFF1A] pb-6">
              {tabs.map((tab) => (
                <button key={tab} onClick={() => setActiveTab(tab)} className={`flex-1 px-4 py-2 rounded-lg text-[12px] font-medium transition cursor-pointer ${activeTab === tab ? "bg-[#FFFFFF] text-[#171717]" : "bg-[#FFFFFF1A] text-white"}`}>
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </section>
      </section>

      {/* details */}
      <div className="space-y-6">
        {activeTab === "Events" && (
          <section className="w-[90%] mx-auto">
            {" "}
            <MatchEvents match={match} />
          </section>
        )}
        {activeTab === "Lineups" && (
          <section className="w-[90%] mx-auto">
            <Lineup match={match} />
          </section>
        )}

        {activeTab === "Formation" && (
          <section className="bg-[var(--background)] pt-5 rounded-xl overflow-hidden relative z-30">
            <div className="w-[90%] mx-auto relative space-y-4">
              {/* only the id is read by TeamsFormations */}
              {activeTab === "Formation" && <TeamsFormations match={match} />}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
