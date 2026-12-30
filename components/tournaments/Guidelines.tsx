"use client";

import React from "react";
import type { Tournament } from "@/utils/logics/tournaments/useTournamentInfo";

type Rules = Partial<Record<"minSquad" | "maxSquad" | "duration" | "halfTime" | "subs" | "walkover" | "win" | "draw" | "loss" | "decider" | "extra", string>>;

type GuidelinesProps = { tournament: (Tournament & { rules?: Rules }) | null | undefined; setGuidelines: (open: boolean) => void };

const points = (value = "") => (value === "" ? "" : `${value} ${value === "1" ? "point" : "points"}`);

function Field({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <p className="text-[14px] text-white">{label}</p>
      <p className="rounded-lg border border-[#222222] px-3 py-3 text-[13px] text-[#A1A1AA]">{value || "Not set"}</p>
    </div>
  );
}

function Guidelines({ tournament, setGuidelines }: GuidelinesProps) {
  const rules = tournament?.rules ?? {};
  const knockout = tournament?.settings?.format === "knockout";
  const hasPoints = !knockout;
  const about = rules.extra || tournament?.description;

  const standard = (rules.win ?? "3") === "3" && (rules.draw ?? "1") === "1" && (rules.loss ?? "0") === "0";
  const summary = rules.duration
    ? `Matches are ${rules.duration} minutes long, consisting of two ${Number(rules.duration) / 2} minute halves${hasPoints ? `, with a ${standard ? "standard" : "custom"} points system` : ""}.`
    : "The match rules haven't been set yet.";

  const squad = rules.minSquad && rules.maxSquad ? `${rules.minSquad} - ${rules.maxSquad} players` : "";

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-[var(--background)]">
      <div className="mx-auto w-[90%] py-8">
        <div className="relative flex items-center justify-center">
          <button type="button" aria-label="Back" onClick={() => setGuidelines(false)} className="absolute left-0 cursor-pointer text-[22px] text-white">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M5.5 12.002H19" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="white" />
              <path d="M10.9999 18.002C10.9999 18.002 5.00001 13.583 5 12.0019C4.99999 10.4208 11 6.00195 11 6.00195" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="white" />
            </svg>
          </button>
          <h2 className="text-[18px] font-medium text-white">{knockout ? "Tournament Guidelines" : "League Guidelines"}</h2>
        </div>

        <div className="flex flex-col gap-4 pt-8">
          <p className="rounded-lg bg-[#FF6201]/10 px-4 py-4 text-[13px] text-[#FF6201]">{summary}</p>
          {about && <p className="whitespace-pre-line text-[14px] text-[#A1A1AA]">{about}</p>}

          <Field label="Squad size" value={squad} />
          <Field label="Match duration" value={rules.duration && `${rules.duration} minutes`} />
          <Field label="Half time break" value={rules.halfTime && `${rules.halfTime} minutes`} />
          <Field label="Substitutions" value={rules.subs && `${rules.subs} substitutes`} />
          <Field label="Walkover score" value={rules.walkover} />

          {knockout && <Field label="If a match is level" value={rules.decider && (rules.decider === "penalties" ? "Straight to penalties" : "Extra time and penalties")} />}

          {hasPoints && (
            <div className="grid grid-cols-3 gap-2">
              <Field label="Win" value={points(rules.win)} />
              <Field label="Draw" value={points(rules.draw)} />
              <Field label="Loss" value={points(rules.loss)} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Guidelines;
