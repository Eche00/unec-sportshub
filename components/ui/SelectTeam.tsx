"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Close } from "@mui/icons-material";
import NoTeam from "@/components/ui/NoTeam";
import useTeamInfo from "@/utils/logics/useteaminfo";
import { useTeamPlayers } from "@/components/tournaments/AddTeamForm";

type Team = { id: string; name: string; shortName?: string; school?: string; logo?: string; playerIds?: string[]; createdByName?: string };

type SelectTeamProps = { teams: Team[]; onClose: () => void; onSelect: (team: Team) => void; excludeTeam?: string };

// same circle icon as the add-team sheet
const circleIcon = (group: boolean) => (
  <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true">
    <circle cx="20" cy="20" r="20" fill="var(--primary)" fillOpacity="0.1" />
    <g stroke="var(--primary)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M26.5 28.5C26.2668 25.5685 23.8422 23.2477 20.8085 23.0521L20 23C19.7112 23.0076 19.4421 23.0178 19.1882 23.0298C16.1812 23.1723 13.7309 25.5974 13.5 28.5" />
      <path d="M23.25 17.25C23.25 19.0449 21.7949 20.5 20 20.5C18.2051 20.5 16.75 19.0449 16.75 17.25C16.75 15.4551 18.2051 14 20 14C21.7949 14 23.25 15.4551 23.25 17.25Z" />
      {group && (
        <path d="M13.5031 16.5C13.1797 15.9948 12.9922 15.3943 12.9922 14.75C12.9922 12.9551 14.4473 11.5 16.2422 11.5C16.6881 11.5 17.1131 11.5898 17.5 11.7524M26.4969 16.5C26.8203 15.9948 27.0078 15.3943 27.0078 14.75C27.0078 12.9551 25.5527 11.5 23.7578 11.5C23.3119 11.5 22.8869 11.5898 22.5 11.7524M30.0012 25.9996C29.8213 23.7374 28 21.5 26 21M10 25.9996C10.18 23.7374 12.0012 21.5 14.0012 21" />
      )}
    </g>
  </svg>
);

function SelectTeam({ teams, onClose, onSelect, excludeTeam }: SelectTeamProps) {
  const [search, setSearch] = useState("");
  const { teams: allTeams } = useTeamInfo();
  const { playerCount } = useTeamPlayers(teams.map((t) => t.id));

  // tournament teams only keep a few fields, so fill in the rest from the team documents
  const withDetails = teams.map((team) => ({ team, info: { ...team, ...(allTeams as Team[]).find((t) => t.id === team.id) } }));

  const text = search.trim().toLowerCase();
  const filteredTeams = withDetails.filter(({ info }) => info.name !== excludeTeam && [info.name, info.shortName, info.school].some((value) => (value ?? "").toLowerCase().includes(text)));

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70" onClick={onClose}>
      <motion.section initial={{ y: "100%" }} animate={{ y: 0 }} transition={{ duration: 0.3 }} onClick={(e) => e.stopPropagation()} className="flex h-[90dvh] w-full max-w-xl flex-col rounded-t-[24px] bg-[#0B0B0B] px-5 pt-2">
        <span className="mx-auto h-[5px] w-16 shrink-0 rounded-full bg-[#8C8C8C]" />

        <div className="flex items-center justify-between py-4">
          <h2 className="text-[14px] text-white">Teams ({filteredTeams.length})</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-white">
            <Close />
          </button>
        </div>

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          type="text"
          placeholder="Search teams"
          aria-label="Search teams"
          className="h-[40px] w-full shrink-0 rounded-[20px] border border-[#FFFFFF1A] bg-transparent px-3 text-[16px] text-white outline-none placeholder:text-[var(--muted)] focus:border-[var(--primary)]"
        />

        <div className="mt-4 flex min-h-0 flex-1 flex-col gap-[6px] overflow-y-auto pb-[calc(16px+env(safe-area-inset-bottom))]">
          {filteredTeams.length === 0 ? (
            <div className="grid min-h-[250px] place-items-center">
              <NoTeam />
            </div>
          ) : (
            filteredTeams.map(({ team, info }) => (
              <button key={team.id} type="button" onClick={() => onSelect(team)} className="flex w-full shrink-0 items-center gap-3 rounded-2xl border border-[#FFFFFF0D] bg-[#101010] p-3 text-left transition-colors hover:border-[var(--primary)]">
                <img src={info.logo || "/logo.png"} alt="" className="h-16 w-16 shrink-0 object-contain rounded-full" />

                <span className="min-w-0 flex-1">
                  <span className="flex items-start gap-2">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14px] uppercase text-white">{info.name}</span>
                      <span className="block text-[12px] uppercase text-[var(--muted)]">{info.shortName}</span>
                    </span>
                    <span className="h-[22px] w-[22px] shrink-0 rounded-full border border-[#FFFFFF26]" />
                  </span>

                  <span className="mt-2 flex items-center gap-6 border-t border-[#FFFFFF1A] pt-2 text-[12px] text-[var(--muted)]">
                    <span className="flex shrink-0 items-center gap-1.5">
                      {circleIcon(true)}
                      {playerCount(team.id)} Players
                    </span>
                    <span className="flex min-w-0 items-center gap-1.5">
                      {circleIcon(false)}
                      <span className="truncate">{info.createdByName || "Unknown"}</span>
                    </span>
                  </span>
                </span>
              </button>
            ))
          )}
        </div>
      </motion.section>
    </div>
  );
}

export default SelectTeam;
