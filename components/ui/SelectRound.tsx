"use client";

import { MatchRound } from "@/utils/logics/matches/useMatchesInfo";
import React from "react";

type SelectRoundProps = { onClose: () => void; onSelect: (round: MatchRound) => void; selectedRound?: MatchRound | "" };

const rounds: MatchRound[] = ["Friendly", "Round of 32", "Round of 16", "Quarter Final", "Semi Final", "Third Place", "Final"];
function SelectRound({ onClose, onSelect, selectedRound }: SelectRoundProps) {
  return (
    <div className="fixed top-20 left-0 w-full min-h-screen z-[100] bg-[var(--background)]" onClick={onClose}>
      <section onClick={(e) => e.stopPropagation()}>
        <section className="w-[90%] mx-auto pb-5">
          {/* header */}
          <section className="sticky top-0 bg-[var(--background)] flex items-center gap-4 py-3 z-20">
            <span onClick={onClose} className="cursor-pointer rotate-180">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M10.7915 7H2.9165" strokeLinecap="round" strokeLinejoin="round" stroke="#B5B5B5" />
                <path d="M7.5835 10.5C7.5835 10.5 11.0835 7.92231 11.0835 7C11.0835 6.07763 7.5835 3.5 7.5835 3.5" strokeLinecap="round" strokeLinejoin="round" stroke="#B5B5B5" />
              </svg>
            </span>
            <p className="text-white text-sm font-medium">Select Match Round</p>
          </section>

          {/* rounds */}
          <div className="flex flex-col w-full">
            {rounds.map((item) => (
              <div
                key={item}
                onClick={() => {
                  onSelect(item);
                  onClose();
                }}
                className={`p-[12px] rounded-xl flex items-center justify-between gap-3 cursor-pointer transition-colors ${selectedRound === item ? "bg-[var(--primary)]/20 text-[var(--primary)]" : " text-[var(--muted)]"}`}>
                <p className=" text-[16px]">{item}</p>
                {selectedRound === item && <span className="">✓</span>}
              </div>
            ))}
          </div>
        </section>
      </section>
    </div>
  );
}

export default SelectRound;
