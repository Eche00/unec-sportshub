"use client";

import React, { useEffect, useState } from "react";
import useMatchesInfo, { CreateMatchFormProps } from "@/utils/logics/usematchesinfo";
import useTournamentInfo from "@/utils/logics/usetournamentinfo";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Link from "next/link";

function page({ onClose, tournamentId }: CreateMatchFormProps) {
  const { tournaments } = useTournamentInfo();
  const [step, setStep] = useState(0);

  const { loading, teamA, setTeamA, teamB, setTeamB, category, setCategory, location, setLocation, date, setDate, time, setTime, status, setStatus, useTournament, setUseTournament, selectedTournamentId, setSelectedTournamentId, handleSubmit } =
    useMatchesInfo(onClose);

  useEffect(() => {
    if (tournamentId) {
      setUseTournament(true);
      setSelectedTournamentId(tournamentId);
    }
  }, [tournamentId]);

  const isTournamentLocked = Boolean(selectedTournamentId);

  const selectedTournament = tournaments.find((t) => t.id === selectedTournamentId);

  return (
    <section className=" bg-linear-to-b from-[var(--primary)] via-[var(--background)] via-15% to-[var(--background)] py-10">
      {/* header */}
      <div className="text-center relative">
        <button onClick={() => setStep(step - 1)} disabled={step === 0} className="absolute top-0 left-0 z-30 flex items-center justify-center w-11 h-11 rounded-full cursor-pointer touch-manipulation">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M5.5 12.002H19" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="white" />
            <path d="M10.9999 18.002C10.9999 18.002 5.00001 13.583 5 12.0019C4.99999 10.4208 11 6.00195 11 6.00195" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="white" />
          </svg>
        </button>

        <h2 className="text-[24px] font-medium tracking-tight text-[var(--foreground)]">
          {step === 0 && "Tournament Name"}
          {step === 1 && "Tournament Format"}
          {step === 2 && "Number of Teams"}
          {step === 3 && "Select Date & Venue"}
          {step === 4 && "Upload Logo"}
        </h2>
        <Link href="/tournaments" aria-label="Back to get started" className="absolute top-0 right-0 z-30 flex items-center justify-center w-11 h-11 rounded-full cursor-pointer touch-manipulation">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12.75 0.75L6.75 6.75M6.75 6.75L0.75 12.75M6.75 6.75L12.75 12.75M6.75 6.75L0.75 0.75" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="white" />
          </svg>
        </Link>
      </div>

      <div className="flex items-center justify-center">
        <div className="flex items-center justify-center gap-3 py-2">
          {[0, 1, 2, 3, 4].map((item) => (
            <div key={item} className={`rounded-full transition-all duration-300 ${step === item ? "w-[32px] h-[8px] bg-white" : "w-[8px] h-[8px] bg-white/30"}`} />
          ))}
        </div>
      </div>

      {/* teams */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        {useTournament && selectedTournament ? (
          <>
            <div>
              <label className="text-sm text-gray-300 mb-1 block">Team A</label>

              <select value={teamA} onChange={(e) => setTeamA(e.target.value)} className="w-full bg-black border border-gray-700 rounded-lg p-2 text-sm">
                <option value="">Select Team A</option>

                {selectedTournament.teams.map((team) => (
                  <option key={team.id} value={team.name}>
                    {team.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm text-gray-300 mb-1 block">Team B</label>

              <select value={teamB} onChange={(e) => setTeamB(e.target.value)} className="w-full bg-black border border-gray-700 rounded-lg p-2 text-sm">
                <option value="">Select Team B</option>

                {selectedTournament.teams
                  .filter((team) => team.name !== teamA)
                  .map((team) => (
                    <option key={team.id} value={team.name}>
                      {team.name}
                    </option>
                  ))}
              </select>
            </div>
          </>
        ) : (
          <>
            <Input label="Team A" placeholder="Enter Team A" value={teamA} onChange={(e) => setTeamA(e.target.value)} />
            <Input label="Team B" placeholder="Enter Team B" value={teamB} onChange={(e) => setTeamB(e.target.value)} />
          </>
        )}
      </div>

      {/* location */}
      <div className="mb-6">
        <Input label="Match Location" placeholder="e.g. UNEC Stadium" value={location} onChange={(e) => setLocation(e.target.value)} />
      </div>

      {/* date & time */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <Input label="Match Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <Input label="Kick-off Time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
      </div>

      {/* status */}
      <div className="mb-6">
        <label className="text-sm text-gray-300 mb-1 block">Match Status</label>

        <select value={status} onChange={(e) => setStatus(e.target.value as "live" | "finished" | "upcoming")} className="w-full bg-black border border-gray-700 rounded-lg p-2 text-sm">
          <option value="upcoming">Upcoming</option>
          <option value="live">Live</option>
          <option value="finished">Finished</option>
        </select>
      </div>

      {!useTournament && (
        <div className="mb-6">
          <label className="text-sm text-gray-300 mb-1 block">Match Category</label>

          <select value={category} onChange={(e) => setCategory(e.target.value as "football" | "basketball" | "volleyball" | "tennis" | "chess")} className="w-full bg-black border border-gray-700 rounded-lg p-2 text-sm">
            <option value="football">Football</option>
            <option value="basketball">Basketball</option>
            <option value="volleyball">Volleyball</option>
            <option value="tennis">Tennis</option>
            <option value="chess">Chess</option>
          </select>
        </div>
      )}

      {useTournament && selectedTournament && (
        <div className="mb-6">
          <label className="text-sm text-gray-300 mb-1 block">Category</label>

          <div className="bg-black border border-gray-700 rounded-lg p-2 text-sm capitalize">{selectedTournament.category}</div>
        </div>
      )}

      <div className="mb-4 flex items-center gap-2">
        <input type="checkbox" checked={useTournament} onChange={(e) => setUseTournament(e.target.checked)} />

        <label className="text-sm text-gray-300">Associate with tournament</label>
      </div>

      {useTournament && (
        <div className="mb-6">
          <label className="text-sm text-gray-300 mb-1 block">Tournament</label>

          <select
            value={selectedTournamentId}
            onChange={(e) => !isTournamentLocked && setSelectedTournamentId(e.target.value)}
            disabled={isTournamentLocked}
            className={`w-full border rounded-lg p-2 text-sm bg-black ${isTournamentLocked ? "border-gray-700 text-gray-400 cursor-not-allowed opacity-70" : "border-gray-700 text-white"}`}>
            <option value="">Select tournament</option>

            {tournaments.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>

          {isTournamentLocked && <p className="text-xs text-gray-500 mt-1">Tournament is locked from prev selection</p>}
        </div>
      )}

      {/* footer */}
      {step < 4 ? (
        <Button type="button" variant="primary" className="fixed bottom-4 left-1/2 -translate-x-1/2 !w-[90%] mx-auto py-3 flex items-center justify-center gap-2">
          Next
        </Button>
      ) : (
        <div className="fixed bottom-4 left-0 w-full gap-2">
          <div className="flex flex-col">
            <Button type="button" variant="primary" className="!w-[90%] mx-auto py-3 flex items-center justify-center gap-2 disabled:opacity-60">
              "Create Tournament"
            </Button>

            <button type="button" className="w-[90%] mx-auto text-center backdrop-blur-md text-[var(--primary)] py-3 disabled:opacity-50">
              Do this later
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export default page;
