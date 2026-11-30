"use client";

import Loader from "@/components/ui/Loader";
import NoData from "@/components/ui/NoData";
import NoTeam from "@/components/ui/NoTeam";
import PlayerStats from "@/components/ui/PlayerStats";
import useTeamInfo from "@/utils/logics/useteaminfo";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

type TeamTab = "overview" | "matches" | "tables" | "squad";

function page() {
  const router = useRouter();
  const params = useParams<{ name: string }>();
  const name = decodeURIComponent(params.name);
  const [tabs, setTabs] = useState<TeamTab>("overview");
  const { teams, isLoading, error, getTeamById } = useTeamInfo();

  const team = teams.find((item) => item.id === name || item.name.toLowerCase() === name.toLowerCase() || item.shortName.toLowerCase() === name.toLowerCase());
  const teamTabs: { label: string; value: TeamTab }[] = [
    { label: "Overview", value: "overview" },
    { label: "Matches", value: "matches" },
    { label: "Tables", value: "tables" },
    { label: "Squad", value: "squad" },
  ];
  return (
    <div className="min-h-screen flex flex-col font-medium">
      {/*  cover section  */}
      <section className="relative w-full h-[222px]">
        <img src={team?.coverImage || "/default-cover.png"} alt="" className="absolute inset-0 w-full h-[222px] object-cover" />
        <div className="absolute inset-0 bg-linear-to-b from-transparent via-transparent backdrop-blur-xs to-[var(--background)] [mask-image:linear-gradient(to_bottom,transparent,var(--background)_40%)]" />

        {/* navigation */}
        <div className="relative w-[90%] h-[130px] mx-auto flex items-center justify-between overflow-hidden z-20">
          {/* Back Button */}
          <Link href="/teams">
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
        </div>

        {/*  profile information  */}
        <section className="absolute -bottom-5 left-1/2 -translate-x-1/2 flex flex-col items-center justify-center text-center border-b border-[#141414] w-[90%] mx-auto py-[24px]">
          {/* profile image */}
          <img src={team?.logo || "/logo.png"} alt={team?.name || "Team"} className="w-[80px] h-[80px] rounded-full object-cover bg-[var(--background)] mb-[8px]" />

          {/* full name and verification status */}
          <p className="flex items-center justify-center gap-[8px] text-[18px] text-nowrap">{team?.name}</p>
          <p className="flex items-center justify-center gap-[8px] text-[14px] text-[var(--muted)] text-nowrap">
            <span>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9.33317 1.16699V3.50033M4.6665 1.16699V3.50033" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
                <path
                  d="M7.58333 2.33301H6.41667C4.21678 2.33301 3.11684 2.33301 2.43342 3.01642C1.75 3.69985 1.75 4.79978 1.75 6.99967V8.16634C1.75 10.3662 1.75 11.4662 2.43342 12.1496C3.11684 12.833 4.21678 12.833 6.41667 12.833H7.58333C9.7832 12.833 10.8832 12.833 11.5666 12.1496C12.25 11.4662 12.25 10.3662 12.25 8.16634V6.99967C12.25 4.79978 12.25 3.69985 11.5666 3.01642C10.8832 2.33301 9.7832 2.33301 7.58333 2.33301Z"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke="#B5B5B5"
                />
                <path d="M1.75 5.83301H12.25" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
                <path d="M6.4165 8.16699H9.33317M4.6665 8.16699H4.67174M7.58317 10.5003H4.6665M9.33317 10.5003H9.32792" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
              </svg>
            </span>{" "}
            {team?.school} · {team?.gender}
          </p>
        </section>
      </section>
      {/* nav  */}
      <section className="flex items-center justify-center gap-[16px] text-[14px] ">
        {teamTabs.map((tab) => (
          <button key={tab.label} onClick={() => setTabs(tab.value)} className={`relative px-[8px] py-[12px] ${tabs === tab.value ? "text-white" : "text-[var(--muted)]"}`}>
            {tab.label}
            {tabs === tab.value && <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[80%] h-[2px] bg-[var(--primary)] rounded-full" />}
          </button>
        ))}
      </section>
      <section className="w-[90%] mx-auto flex-1 h-full flex items-center justify-center">
        {isLoading ? (
          <Loader />
        ) : error ? (
          <NoData />
        ) : !team ? (
          <NoTeam />
        ) : (
          <>
            {tabs === "overview" && (
              <div className="w-full">
                <h2 className="text-lg font-semibold mb-4">Team Overview</h2>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-[#141414] rounded-xl p-4">
                    <p className="text-sm text-[var(--muted)]">Players</p>
                    <p className="text-xl font-semibold">{team.playerIds?.length || 0}</p>
                  </div>
                  <div className="bg-[#141414] rounded-xl p-4">
                    <p className="text-sm text-[var(--muted)]">Short Name</p>
                    <p className="text-xl font-semibold">{team.shortName}</p>
                  </div>
                </div>
                <p className="text-sm text-[var(--muted)] mt-4">School: {team.school}</p>
                <p className="text-sm text-[var(--muted)] mt-2">Category: {team.gender}</p>
              </div>
            )}

            {tabs === "matches" && <NoData />}
            {tabs === "tables" && <NoData />}
            {tabs === "squad" && <NoData />}
          </>
        )}
      </section>
    </div>
  );
}

export default page;
