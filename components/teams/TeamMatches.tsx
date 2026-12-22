"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { type Team } from "@/utils/logics/useteaminfo";
import useMatchesInfo from "@/utils/logics/matches/useMatchesInfo";
import MatchCard from "../match/MatchCard";
import NoMatches from "../ui/emptycomponents/NoMatches";

interface Teammatchesprops {
  team: Team;
}

type Filter = "all" | "live" | "upcoming" | "finished";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All matches" },
  { value: "live", label: "Live" },
  { value: "upcoming", label: "Fixtures" },
  { value: "finished", label: "Finished" },
];

function TeamMatches({ team }: Teammatchesprops) {
  const { filteredMatches } = useMatchesInfo();
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const normalize = (value?: string) => value?.trim().toLowerCase() ?? "";

  // every match this team plays in
  const matches = useMemo(() => {
    const teamNames = new Set([normalize(team.name), normalize(team.shortName)].filter(Boolean));

    return filteredMatches.filter((match) => teamNames.has(normalize(match.teamA)) || teamNames.has(normalize(match.teamB)));
  }, [filteredMatches, team.name, team.shortName]);

  const counts = useMemo(
    () => ({ all: matches.length, live: matches.filter((m) => m.status === "live").length, upcoming: matches.filter((m) => m.status === "upcoming").length, finished: matches.filter((m) => m.status === "finished").length }),
    [matches],
  );

  // apply the filter: live first, then soonest fixtures, then latest results
  const visibleMatches = useMemo(() => {
    const order = { live: 0, upcoming: 1, finished: 2 } as const;
    const time = (date: string) => new Date(date).getTime();

    return matches
      .filter((match) => filter === "all" || match.status === filter)
      .sort((a, b) => {
        if (a.status !== b.status) return order[a.status as keyof typeof order] - order[b.status as keyof typeof order];
        return a.status === "finished" ? time(b.date) - time(a.date) : time(a.date) - time(b.date);
      });
  }, [matches, filter]);

  // close on outside click or Escape
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setOpen(false);
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);

    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  const activeLabel = FILTERS.find((f) => f.value === filter)?.label;

  return (
    <div className="flex flex-col gap-3 w-full pb-5">
      {/* filter dropdown */}
      <div ref={dropdownRef} className="relative rounded-xl border border-[#18191B] bg-[#141414]">
        <button type="button" onClick={() => setOpen((prev) => !prev)} aria-haspopup="listbox" aria-expanded={open} className="flex w-full items-center justify-between px-4 py-3 text-[14px] text-[var(--muted)]">
          <span className="flex items-center gap-2">
            {activeLabel}
            <span className="rounded-full bg-[#FFFFFF0D] px-2 py-0.5 text-[12px] text-[var(--muted)]">{counts[filter]}</span>
          </span>

          <svg width="12" height="8" viewBox="0 0 8 5" fill="none" xmlns="http://www.w3.org/2000/svg" className={`transition-transform duration-200 ${open ? "rotate-180" : "rotate-0"}`}>
            <path d="M0.5 1C0.5 1 3.07772 4.5 4 4.5C4.92234 4.5 7.5 1 7.5 1" strokeLinecap="round" strokeLinejoin="round" stroke="#B5B5B5" />
          </svg>
        </button>

        {open && (
          <ul role="listbox" className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-[#18191B] bg-[#141414] shadow-lg">
            {FILTERS.map((option) => (
              <li key={option.value} role="option" aria-selected={filter === option.value}>
                <button
                  type="button"
                  onClick={() => {
                    setFilter(option.value);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between px-4 py-3 text-[14px] transition-colors hover:bg-[#FFFFFF0D] ${filter === option.value ? "text-white" : "text-[var(--muted)]"}`}>
                  <span className="flex items-center gap-2">
                    {option.value === "live" && <span className="h-2 w-2 rounded-full bg-[#EF0107]" />}
                    {option.label}
                  </span>
                  <span className="flex items-center gap-3">
                    <span className="text-[12px]">{counts[option.value]}</span>
                    {filter === option.value && (
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M2.5 7.5L5.5 10.5L11.5 3.5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="#FFFFFF" />
                      </svg>
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* matches */}
      {visibleMatches.length > 0 ? (
        <div className="flex flex-col w-full">
          {visibleMatches.map((match) => (
            <MatchCard key={match.id} {...match} />
          ))}
        </div>
      ) : (
        <div className="flex items-center justify-center">
          <NoMatches />
        </div>
      )}
    </div>
  );
}

export default TeamMatches;
