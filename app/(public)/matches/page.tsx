"use client";

import MatchCard from "@/components/match/MatchCard";
import useMatchesInfo from "@/utils/logics/usematchesinfo";
import Empty from "@/components/ui/Empty";
import Loader from "@/components/ui/Loader";
import { useMemo, useState } from "react";
import { useUserInfo } from "@/utils/logics/userinfo";
import CreateMatchesCta from "./CreateMatchesCta";

export default function Page() {
  const { loading, search, setSearch, isEmpty, hasMatches, filteredMatches, getMatchTime } = useMatchesInfo();
  const [step, setStep] = useState(0);
  const { userInfo } = useUserInfo();
  const [showMatches, setShowMatches] = useState<boolean>(true);

  const upcomingMatches = filteredMatches.filter((match) => match.status === "upcoming");
  const liveMatches = filteredMatches.filter((match) => match.status === "live");
  const finishedMatches = filteredMatches.filter((match) => match.status === "finished");

  const filteredMatchess = useMemo(() => {
    if (!userInfo?.uid) {
      return [];
    }

    return filteredMatches.filter((match) => match.createdBy === userInfo.uid);
  }, [filteredMatches, userInfo?.uid]);

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen">
      {/* my matches */}
      {userInfo?.role === "admin" && (
        <section className="flex flex-col gap-4 w-[90%] mx-auto">
          <CreateMatchesCta />

          <div className="flex items-center justify-between pb-1">
            <p className="text-[var(--muted)] text-[14px] uppercase">MY MATCHES</p>

            <span onClick={() => setShowMatches(!showMatches)} className={`cursor-pointer transition-transform duration-300 ${showMatches ? "rotate-0" : "rotate-180"}`}>
              <svg width="8" height="5" viewBox="0 0 8 5" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M7.49997 4C7.49997 4 4.92228 0.500006 3.99997 0.5C3.07766 0.499994 0.5 4 0.5 4" strokeLinecap="round" strokeLinejoin="round" stroke="#B5B5B5" />
              </svg>
            </span>
          </div>

          {showMatches && (
            <div className="flex items-center gap-2 overflow-x-auto w-full">
              {filteredMatchess.map((match) => (
                <div className=" shrink-0">
                  <MatchCard key={match.id} {...match} />
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      <div className="max-w-[90%] mx-auto space-y-6 ">
        <div className="bg-[var(--background)] sticky top-[65px] z-30 pb-2">
          <div className=" bg-[#141414] flex flex-1 items-center gap-2 px-[16px] h-[42px] rounded-[24px] ">
            <span>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M11.3333 11.3333L13.9999 14" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="#8C8C8C" />
                <path
                  d="M12.6667 7.33333C12.6667 4.38781 10.2789 2 7.33333 2C4.38781 2 2 4.38781 2 7.33333C2 10.2789 4.38781 12.6667 7.33333 12.6667C10.2789 12.6667 12.6667 10.2789 12.6667 7.33333Z"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke="#8C8C8C"
                />
              </svg>
            </span>
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search" className="bg-transparent text-[var(--foreground)] placeholder:text-[var(--muted)] outline-none w-full" />
          </div>
        </div>
        <h2 className="text-[16px] font-medium tracking-tight text-[var(--foreground)] text-center">
          {step === 0 && "Live matches"}
          {step === 1 && "Upcoming matches"}
          {step === 2 && "Finished matches"}
        </h2>
        {/* match tabs */}
        <div className="flex items-center justify-center gap-3 pb-2">
          {[
            { label: "Live", value: 0 },
            { label: "Upcoming", value: 1 },
            { label: "Finished", value: 2 },
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => setStep(tab.value)}
              className={`rounded-full transition-all duration-300 min-w-[95px] px-[12px] py-[6px] rounded-full ${step === tab.value ? "bg-[var(--primary)]" : "bg-[#FFFFFF0D]"}`}
              aria-label={tab.label}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* selected matches */}
        {hasMatches && (
          <div className="grid gap-4 sm:grid-cols-2">
            {(step === 0 ? liveMatches : step === 1 ? upcomingMatches : finishedMatches).length > 0 ? (
              (step === 0 ? liveMatches : step === 1 ? upcomingMatches : finishedMatches).map((match) => (
                <MatchCard
                  key={match.id}
                  id={match.id}
                  name={match.name}
                  category={match.category}
                  teamA={match.teamA}
                  teamB={match.teamB}
                  scoreA={match.scoreA}
                  scoreB={match.scoreB}
                  status={match.status}
                  date={match.date}
                  time={match.time}
                  createdBy={match.createdBy}
                  location={match.location}
                  tournamentId={match.tournamentId}
                  matchMinute={getMatchTime(match)}
                />
              ))
            ) : (
              <Empty />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
