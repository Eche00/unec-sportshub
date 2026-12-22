"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { TournamentPlayer } from "../ui/TournamentData";
import TopScorers from "../ui/TopScorers";
import NoTopScorers from "../ui/NoTopScorers";

type ScorerPlayer = TournamentPlayer & { profileImage?: string; gender?: string };

interface TeamTopScorerProps {
  sortedPlayers: ScorerPlayer[];
  loading: boolean;
  onClose: () => void;
}

function TeamTopScorer({ sortedPlayers, loading, onClose }: TeamTopScorerProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  if (!mounted) return null;

  // the podium shows the top three, the list starts at fourth
  const otherScorers = sortedPlayers.slice(3);

  return createPortal(
    <div className="fixed inset-0 bg-linear-to-b from-[var(--primary)] via-[var(--background)] via-15% to-[var(--background)] w-full h-full z-[9999] overflow-y-auto">
      {/* header */}
      <div className="text-center relative p-4">
        <button type="button" aria-label="Back" onClick={onClose} className="absolute top-3.5 left-2 z-30 flex items-center justify-center w-11 h-11 rounded-full cursor-pointer touch-manipulation">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M5.5 12.002H19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="white" />
            <path d="M10.9999 18.002C10.9999 18.002 5.00001 13.583 5 12.0019C4.99999 10.4208 11 6.00195 11 6.00195" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="white" />
          </svg>
        </button>
        <h2 className="text-[24px] font-medium tracking-tight text-[var(--foreground)]">Top Scorers</h2>
      </div>

      {/* top scorers content */}
      <section className="w-[90%] mx-auto py-10">{!loading && (sortedPlayers.length > 0 ? <TopScorers sortedPlayers={sortedPlayers} /> : <NoTopScorers />)}</section>

      {!loading && otherScorers.length > 0 && (
        <section className="w-[95%] mx-auto flex flex-col gap-[4px] pb-8">
          {otherScorers.map((player, index) => (
            <div key={player.id} className="flex items-center justify-between gap-[12px] p-[12px] bg-[#141414] border border-[#18191B] rounded-xl text-[14px] text-white">
              <div className="flex items-center gap-[12px] min-w-0">
                <span className="w-[20px] shrink-0">{index + 4}</span>
                <img src={player.profileImage || (player.gender === "male" ? "/male.png" : "/female.png")} alt="" className="w-[28px] h-[28px] object-cover rounded-full shrink-0" />
                <span className="truncate">{player.playerName}</span>
              </div>
              <span className="shrink-0 uppercase">
                {player.goals} {player.goals === 1 ? "goal" : "goals"}
              </span>
            </div>
          ))}
        </section>
      )}
    </div>,
    document.body,
  );
}

export default TeamTopScorer;
