"use client";

import React, { Suspense, useEffect, useState } from "react";
import useMatchesInfo from "@/utils/logics/matches/useMatchesInfo";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Link from "next/link";
import useTeamInfo from "@/utils/logics/useteaminfo";
import SelectTeam from "@/components/ui/SelectTeam";
import SelectTournament from "@/components/ui/SelectTournament";
import SelectRound from "@/components/ui/SelectRound";
import useTournamentInfo from "@/utils/logics/tournaments/useTournamentInfo";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";

function CreateMatch() {
  const router = useRouter();
  // present when coming from a tournament: /matches/create?tournamentId=...
  const tournamentId = useSearchParams().get("tournamentId") ?? "";
  const [submitting, setSubmitting] = useState(false);
  const { tournaments, loading: loadingTournaments } = useTournamentInfo();
  const { teams } = useTeamInfo();

  const [selectTeam, setSelectTeam] = useState(false);
  const [activeTeam, setActiveTeam] = useState<"A" | "B" | null>(null);
  const [step, setStep] = useState(0);
  const [selectTournament, setSelectTournament] = useState(false);
  const [selectRound, setSelectRound] = useState(false);
  const { teamA, teamAId, teamALogo, teamB, teamBId, teamBLogo, selectMatchTeam, location, setLocation, round, setRound, date, setDate, time, setTime, useTournament, setUseTournament, selectedTournamentId, setSelectedTournamentId, handleSubmit } =
    useMatchesInfo();

  const selectedTournament = tournaments.find((t) => t.id === selectedTournamentId);
  const isTournamentLocked = Boolean(tournamentId);

  // a linked tournament only ever offers its own teams, even while it is still loading
  const availableTeams = isTournamentLocked || (useTournament && selectedTournament) ? (selectedTournament?.teams ?? []) : teams;

  // hide the team already picked in the other slot
  const otherTeamId = activeTeam === "B" ? teamAId : teamBId;
  const pickableTeams = availableTeams.filter((t) => t.id !== otherTeamId);

  useEffect(() => {
    if (tournamentId) {
      setUseTournament(true);
      setSelectedTournamentId(tournamentId);
    }
  }, [tournamentId, setUseTournament, setSelectedTournamentId]);

  // clear any picked team that isn't part of the chosen tournament
  useEffect(() => {
    if (!useTournament || !selectedTournament) return;

    const ids = new Set((selectedTournament.teams ?? []).map((t) => t.id));
    if (teamAId && !ids.has(teamAId)) selectMatchTeam("A", { id: "", name: "", logo: "" });
    if (teamBId && !ids.has(teamBId)) selectMatchTeam("B", { id: "", name: "", logo: "" });
  }, [useTournament, selectedTournament, teamAId, teamBId]);

  const openTeamPicker = (slot: "A" | "B") => {
    if (isTournamentLocked && loadingTournaments) return;
    if (isTournamentLocked && availableTeams.length === 0) return void toast.error("Add teams to this tournament first");

    setActiveTeam(slot);
    setSelectTeam(true);
  };

  const onConfirm = async () => {
    if (submitting) return;
    if (teamAId && teamAId === teamBId) return void toast.error("Pick two different teams");

    setSubmitting(true);
    try {
      const created: unknown = await handleSubmit();
      if (created === false) return; // stay on the page so they can fix it

      if (tournamentId) router.back();
      else router.push("/matches");
    } catch (error) {
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="py-10 w-[90%] mx-auto flex flex-col gap-4">
      <div className="flex items-center justify-center">
        <div className="flex items-center justify-center gap-3 py-2">
          {[0].map((item) => (
            <div key={item} className={`rounded-full transition-all duration-300 ${step === item ? "w-[64px] h-[8px] bg-white" : "w-[8px] h-[8px] bg-[#8C8C8C]"}`} />
          ))}
        </div>
      </div>
      {/* header */}
      <div className="text-center relative flex items-center justify-between">
        <h2 className="text-[14px] font-medium tracking-tight text-[var(--foreground)]">{step === 0 && "Create match"}</h2>
        <Link href="/matches" aria-label="Back to get started" className=" cursor-pointer touch-manipulation">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12.75 0.75L6.75 6.75M6.75 6.75L0.75 12.75M6.75 6.75L12.75 12.75M6.75 6.75L0.75 0.75" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="white" />
          </svg>
        </Link>
      </div>

      {/* teams */}
      <div className="mb-6 border border-[#18191B] rounded-xl py-[20px]">
        <div className="max-w-[80%] mx-auto flex items-center justify-between gap-4">
          <section className="flex flex-col items-center justify-center gap-[8px] flex-1">
            <span onClick={() => openTeamPicker("A")} className="cursor-pointer">
              {teamALogo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={teamALogo} alt="" className="w-[32px] h-[32px] rounded-full object-cover" />
              ) : (
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M0 4C0 1.79086 1.79086 0 4 0H28C30.2091 0 32 1.79086 32 4V28C32 30.2091 30.2091 32 28 32H4C1.79086 32 0 30.2091 0 28V4Z" fill="#141414" />
                  <path d="M25.4995 11L12.5 24.0036" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="white" />
                  <path
                    d="M27.5 17.1833V14.2803C27.5 12.6403 27.5 11.8203 27.0959 11.2853C26.6918 10.7503 25.7781 10.4906 23.9507 9.9711C22.7022 9.6162 21.6016 9.18863 20.7223 8.79829C19.5234 8.2661 18.924 8 18.5 8C18.076 8 17.4766 8.2661 16.2777 8.79829C15.3984 9.18863 14.2978 9.61619 13.0493 9.9711C11.2219 10.4906 10.3082 10.7503 9.90411 11.2853C9.5 11.8203 9.5 12.6403 9.5 14.2803V17.1833C9.5 22.8085 14.5628 26.1835 17.094 27.5194C17.7011 27.8398 18.0046 28 18.5 28C18.9954 28 19.2989 27.8398 19.906 27.5194C22.4372 26.1835 27.5 22.8085 27.5 17.1833Z"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    stroke="white"
                  />
                </svg>
              )}
            </span>
            <p className="text-[12px] text-[var(--muted)]">{teamA || "TEAM A"}</p>
          </section>

          <p className="text-[20px] text-white shrink-0">VS</p>

          <section className="flex flex-col items-center justify-center gap-[8px] flex-1">
            <span onClick={() => openTeamPicker("B")} className="cursor-pointer">
              {teamBLogo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={teamBLogo} alt="" className="w-[32px] h-[32px] rounded-full object-cover" />
              ) : (
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M0 4C0 1.79086 1.79086 0 4 0H28C30.2091 0 32 1.79086 32 4V28C32 30.2091 30.2091 32 28 32H4C1.79086 32 0 30.2091 0 28V4Z" fill="#141414" />
                  <path d="M25.4995 11L12.5 24.0036" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="white" />
                  <path
                    d="M27.5 17.1833V14.2803C27.5 12.6403 27.5 11.8203 27.0959 11.2853C26.6918 10.7503 25.7781 10.4906 23.9507 9.9711C22.7022 9.6162 21.6016 9.18863 20.7223 8.79829C19.5234 8.2661 18.924 8 18.5 8C18.076 8 17.4766 8.2661 16.2777 8.79829C15.3984 9.18863 14.2978 9.61619 13.0493 9.9711C11.2219 10.4906 10.3082 10.7503 9.90411 11.2853C9.5 11.8203 9.5 12.6403 9.5 14.2803V17.1833C9.5 22.8085 14.5628 26.1835 17.094 27.5194C17.7011 27.8398 18.0046 28 18.5 28C18.9954 28 19.2989 27.8398 19.906 27.5194C22.4372 26.1835 27.5 22.8085 27.5 17.1833Z"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    stroke="white"
                  />
                </svg>
              )}
            </span>
            <p className="text-[12px] text-[var(--muted)]">{teamB || "TEAM B"}</p>
          </section>
        </div>
      </div>
      {/* dates */}
      <div className="w-full bg-[#141414] border border-[#202020] rounded-[24px] px-[16px] py-[20px] mb-6">
        <div className="flex items-center gap-4">
          {/* dates */}
          <div className="w-full flex flex-col gap-[12px]">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span className="text-[#929292] text-[18px] sm:text-[20px]">Date</span>
              <span className="relative text-white text-[17px] sm:text-[20px] font-medium text-right">
                {date ? new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "Select date"}
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
              </span>
            </label>

            <div className="w-full h-px bg-[#303030]" />

            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span className="text-[#929292] text-[18px] sm:text-[20px]">Time</span>
              <span className="relative text-white text-[17px] sm:text-[20px] font-medium text-right">
                {time ? new Date(`1970-01-01T${time}:00`).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : "Select time"}
                <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
              </span>
            </label>
          </div>
        </div>
      </div>
      {/* location */}
      <div>
        <Input label="Field / Pitch" placeholder="Unity stadium ..." value={location} onChange={(e) => setLocation(e.target.value)} />
      </div>
      {/* Match Round */}
      <div onClick={() => setSelectRound(true)} className="mb-6 cursor-pointer">
        <label className="text-sm text-gray-300 mb-1 block">Match Round</label>
        <div className="w-full bg-[#141414] border border-[#202020] rounded-lg p-3 text-white flex items-center justify-between">
          <span className={round ? "text-white" : "text-gray-500"}>{round || "Select match round"}</span>
          <span>⌄</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <input type="checkbox" checked={useTournament} disabled={isTournamentLocked} onChange={(e) => setUseTournament(e.target.checked)} />
        <label className="text-sm text-gray-300">Associate with tournament</label>
      </div>

      {useTournament && (
        <div className="mb-20">
          <label className="text-sm text-gray-300 mb-1 block">Tournament</label>

          <button
            type="button"
            onClick={() => !isTournamentLocked && setSelectTournament(true)}
            disabled={isTournamentLocked}
            className={`w-full border rounded-lg p-3 text-sm bg-black flex items-center justify-between ${isTournamentLocked ? "border-gray-700 text-gray-400 cursor-not-allowed opacity-70" : "border-gray-700 text-white"}`}>
            <span>{selectedTournament?.name || "Select tournament"}</span>
            <span>⌄</span>
          </button>

          {isTournamentLocked && <p className="text-xs text-gray-500 mt-1">Tournament is locked from prev selection</p>}
        </div>
      )}

      {useTournament && selectTournament && !isTournamentLocked && (
        <SelectTournament
          selectedTournamentId={selectedTournamentId}
          onClose={() => setSelectTournament(false)}
          onSelect={(tournament) => {
            setSelectedTournamentId(tournament.id);
            setSelectTournament(false);
          }}
        />
      )}

      {/* footer */}
      <div className="fixed bottom-4 left-0 w-full gap-2">
        <Button type="button" variant="primary" onClick={onConfirm} disabled={submitting} className="!w-[90%] mx-auto py-3 flex items-center justify-center gap-2 disabled:opacity-60">
          {submitting ? (
            <>
              <div className="w-5 h-5 border-t-2 border-[var(--primary-foreground)] rounded-full animate-spin" />
              Creating match...
            </>
          ) : (
            "Create match"
          )}
        </Button>
      </div>

      {/* modals  */}
      {selectTeam && (
        <SelectTeam
          teams={pickableTeams}
          onClose={() => setSelectTeam(false)}
          onSelect={(team) => {
            // capture the team's id, name and logo from its Firestore document
            selectMatchTeam(activeTeam === "B" ? "B" : "A", { id: team.id, name: team.name, logo: team.logo });

            setSelectTeam(false);
          }}
        />
      )}

      {selectRound && <SelectRound selectedRound={round} onClose={() => setSelectRound(false)} onSelect={(selected) => setRound(selected)} />}
    </section>
  );
}

// useSearchParams needs a Suspense boundary for the production build
export default function CreateMatchPage() {
  return (
    <Suspense fallback={null}>
      <CreateMatch />
    </Suspense>
  );
}
