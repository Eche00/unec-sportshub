"use client";

import React, { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import useMatchesInfo, { CreateMatchFormProps, MatchRound } from "@/utils/logics/usematchesinfo";
import useTournamentInfo from "@/utils/logics/usetournamentinfo";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Link from "next/link";
import useTeamInfo from "@/utils/logics/useteaminfo";
import SelectTeam from "@/components/ui/SelectTeam";
import SelectTournament from "@/components/ui/SelectTournament";
import SelectRound from "@/components/ui/SelectRound";
import { validateImage } from "@/utils/logics/uploadImage";

// turns a File into a preview URL and frees it when the file changes or on unmount
function useObjectUrl(file: File | null) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  return url;
}

function page({ onClose, tournamentId }: CreateMatchFormProps) {
  const { tournaments } = useTournamentInfo();
  const { teams } = useTeamInfo();

  const [selectTeam, setSelectTeam] = useState(false);
  const [activeTeam, setActiveTeam] = useState<"A" | "B" | null>(null);
  const [step, setStep] = useState(0);
  const [selectTournament, setSelectTournament] = useState(false);
  const [selectRound, setSelectRound] = useState(false);
  const {
    teamA,
    setTeamA,
    teamB,
    setTeamB,
    teamALogoFile,
    setTeamALogoFile,
    teamBLogoFile,
    setTeamBLogoFile,
    location,
    setLocation,
    round,
    setRound,
    date,
    setDate,
    time,
    setTime,
    useTournament,
    setUseTournament,
    selectedTournamentId,
    setSelectedTournamentId,
    handleSubmit,
  } = useMatchesInfo(onClose);

  // logo of the team picked from the list (shown until a file is uploaded)
  const [teamALogoUrl, setTeamALogoUrl] = useState("");
  const [teamBLogoUrl, setTeamBLogoUrl] = useState("");

  const logoAInputRef = useRef<HTMLInputElement>(null);
  const logoBInputRef = useRef<HTMLInputElement>(null);

  const logoAPreview = useObjectUrl(teamALogoFile);
  const logoBPreview = useObjectUrl(teamBLogoFile);

  const selectedTournament = tournaments.find((t) => t.id === selectedTournamentId);

  // validate the picked image, then store the file in the hook
  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>, setFile: (file: File | null) => void) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      validateImage(file);
    } catch (err) {
      toast.error((err as Error).message);
      e.target.value = "";
      return;
    }

    setFile(file);
  };

  useEffect(() => {
    if (tournamentId) {
      setUseTournament(true);
      setSelectedTournamentId(tournamentId);
    }
  }, [tournamentId, setUseTournament, setSelectedTournamentId]);

  const isTournamentLocked = Boolean(tournamentId);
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
            <path d="M12.75 0.75L6.75 6.75M6.75 6.75L0.75 12.75M6.75 6.75L12.75 12.75M6.75 6.75L0.75 0.75" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="white" />
          </svg>
        </Link>
      </div>

      {/* hidden file inputs */}
      <input ref={logoAInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => handleLogoChange(e, setTeamALogoFile)} className="hidden" />
      <input ref={logoBInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => handleLogoChange(e, setTeamBLogoFile)} className="hidden" />

      {/* teams */}
      <div className="mb-6 border border-[#18191B] rounded-xl py-[20px]">
        <div className="max-w-[80%] mx-auto flex items-center justify-between gap-4">
          <section className="flex flex-col items-center justify-center gap-[8px] flex-1">
            <span
              onClick={() => {
                setActiveTeam("A");
                setSelectTeam(true);
              }}
              className="cursor-pointer">
              {logoAPreview || teamALogoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logoAPreview || teamALogoUrl} alt="" className="w-[32px] h-[32px] rounded-lg object-cover" />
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
            <button type="button" onClick={() => logoAInputRef.current?.click()} className="text-[10px] text-[var(--primary)] cursor-pointer">
              {teamALogoFile ? "Change logo" : "Add logo"}
            </button>
          </section>

          <p className="text-[20px] text-white shrink-0">VS</p>

          <section className="flex flex-col items-center justify-center gap-[8px] flex-1">
            <span
              onClick={() => {
                setActiveTeam("B");
                setSelectTeam(true);
              }}
              className="cursor-pointer">
              {logoBPreview || teamBLogoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logoBPreview || teamBLogoUrl} alt="" className="w-[32px] h-[32px] rounded-lg object-cover" />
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
            <button type="button" onClick={() => logoBInputRef.current?.click()} className="text-[10px] text-[var(--primary)] cursor-pointer">
              {teamBLogoFile ? "Change logo" : "Add logo"}
            </button>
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
                {time ? new Date(`${time}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "Select date"}
                <input type="date" value={time} onChange={(e) => setTime(e.target.value)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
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
        <input type="checkbox" checked={useTournament} onChange={(e) => setUseTournament(e.target.checked)} />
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

      <div className="fixed bottom-4 left-0 w-full gap-2" onClick={() => handleSubmit()}>
        <Button type="button" variant="primary" className="!w-[90%] mx-auto py-3 flex items-center justify-center gap-2 disabled:opacity-60">
          Confirm
        </Button>
      </div>

      {/* modals  */}
      {selectTeam && (
        <SelectTeam
          teams={useTournament && selectedTournament ? selectedTournament.teams : teams}
          onClose={() => setSelectTeam(false)}
          onSelect={(team) => {
            if (activeTeam === "A") {
              setTeamA(team.name);
              setTeamALogoUrl(team.logo || "");
            } else {
              setTeamB(team.name);
              setTeamBLogoUrl(team.logo || "");
            }

            setSelectTeam(false);
          }}
        />
      )}

      {selectRound && <SelectRound selectedRound={round} onClose={() => setSelectRound(false)} onSelect={(selected) => setRound(selected)} />}
    </section>
  );
}

export default page;
