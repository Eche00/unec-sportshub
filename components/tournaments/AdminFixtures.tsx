"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { collection, doc, onSnapshot, query, where, writeBatch } from "firebase/firestore";
import toast from "react-hot-toast";
import { db } from "@/lib/firebase";
import type { Tournament } from "@/utils/logics/tournaments/useTournamentInfo";
import NoMatches from "../ui/emptycomponents/NoMatches";
import useMatchesInfo from "@/utils/logics/matches/useMatchesInfo";

type Fixture = { id: string; teamA?: string; teamB?: string; teamAId?: string; teamBId?: string; teamALogo?: string; teamBLogo?: string; date?: string; time?: string; round?: string; location?: string };

// local YYYY-MM-DD, the same shape a date input saves
const toKey = (date: Date) => date.toLocaleDateString("en-CA");
const fromKey = (key: string) => new Date(`${key}T00:00:00`);
const part = (key: string, options: Intl.DateTimeFormatOptions) => fromKey(key).toLocaleDateString("en-GB", options);

// every day of the tournament, plus any match day outside it
const buildDays = (start: string | undefined, end: string | undefined, matchDays: string[]) => {
  const days = new Set(matchDays);
  const first = fromKey(start?.slice(0, 10) || toKey(new Date()));
  const last = end ? fromKey(end.slice(0, 10)) : new Date(first.getTime() + 5 * 86_400_000);

  for (let d = new Date(first), i = 0; d <= last && i < 120; d.setDate(d.getDate() + 1), i++) days.add(toKey(d));

  return Array.from(days).sort();
};

export default function AdminFixtures({ tournament }: { tournament: Tournament }) {
  const [matches, setMatches] = useState<Fixture[]>([]);
  const [loading, setLoading] = useState(true);
  const [picked, setPicked] = useState("");
  const [deleting, setDeleting] = useState(false);
  const { handleClick } = useMatchesInfo();

  useEffect(
    () =>
      onSnapshot(
        query(collection(db, "matches"), where("tournamentId", "==", tournament.id)),
        (snapshot) => {
          setMatches(snapshot.docs.map((item) => ({ ...item.data(), id: item.id }) as Fixture));
          setLoading(false);
        },
        (error) => {
          console.error(error);
          toast.error("Failed to fetch fixtures");
          setLoading(false);
        },
      ),
    [tournament.id],
  );

  const matchDays = matches.map((m) => m.date?.slice(0, 10) ?? "").filter((d) => !Number.isNaN(fromKey(d).getTime()));
  const days = buildDays(tournament.startDate, tournament.endDate, matchDays);

  // until a day is tapped, show the next match day
  const today = toKey(new Date());
  const sorted = [...matchDays].sort();
  const selected = picked || sorted.find((d) => d >= today) || sorted[0] || (days.includes(today) ? today : days[0]);

  const dayMatches = matches.filter((m) => m.date?.slice(0, 10) === selected).sort((a, b) => (a.time ?? "").localeCompare(b.time ?? ""));

  const deleteAll = async () => {
    if (!window.confirm(`Delete all ${matches.length} fixtures? This cannot be undone.`)) return;

    try {
      setDeleting(true);
      const batch = writeBatch(db);
      matches.forEach((m) => batch.delete(doc(db, "matches", m.id)));
      batch.update(doc(db, "tournaments", tournament.id), { draw: [] });
      await batch.commit();
      toast.success("Fixtures deleted");
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete fixtures");
    } finally {
      setDeleting(false);
    }
  };

  const side = (name?: string, id?: string, logo?: string) => (
    <div className="flex min-w-0 flex-col items-center gap-2">
      <img src={logo || tournament.teams.find((t) => t.id === id)?.logo || "/logo.png"} alt="" className="h-[30px] w-[30px] object-contain rounded-full" />
      <p className="w-full truncate text-center text-[12px] uppercase text-white">{name}</p>
    </div>
  );

  return (
    <section className="mx-auto w-[92%] max-w-xl pb-20">
      <div className="flex items-center justify-between py-3 text-[12px]">
        <Link href={`/matches/create?tournamentId=${tournament.id}`} className="flex items-center gap-2 text-[var(--primary)]">
          Fix match
          <span className="text-[18px] leading-none">+</span>
        </Link>

        <button type="button" onClick={deleteAll} disabled={deleting || matches.length === 0} className="flex items-center gap-2 text-[#B3261E] disabled:opacity-40">
          {deleting ? "Deleting..." : "Delete fixtures"}
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M2 3.5H12M5 3.5V2H9V3.5M3.5 3.5L4 12H10L10.5 3.5M5.75 6V9.5M8.25 6V9.5" />
          </svg>
        </button>
      </div>

      <div className="flex gap-[12px] overflow-x-auto pb-4 [scrollbar-width:none]">
        {days.map((day) => {
          const active = day === selected;

          return (
            <button
              key={day}
              type="button"
              onClick={() => setPicked(day)}
              aria-pressed={active}
              className={`flex w-[48px] shrink-0 flex-col items-center rounded-full px-1 pt-2 pb-1 ${active ? "bg-[var(--primary)] text-white" : "bg-[#141414] text-[#8C8C8C]"}`}>
              <span className="text-[12px]">{part(day, { weekday: "short" })}</span>
              <span className="text-[10px]">{part(day, { month: "short" })}</span>
              <span className={`mt-1 flex h-[34px] w-[34px] items-center justify-center rounded-full text-[14px] ${active ? "bg-white text-[var(--primary)]" : "bg-[#8C8C8C] text-black"}`}>{part(day, { day: "2-digit" })}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-[8px]">
        {loading ? (
          <div className="h-[132px] animate-pulse rounded-xl bg-[#141414]" />
        ) : dayMatches.length === 0 ? (
          <div className=" pt-10">
            <NoMatches />
          </div>
        ) : (
          dayMatches.map((m) => (
            <article key={m.id} className="rounded-xl border border-[#FFFFFF0D] bg-[#141414] px-4">
              <div className="grid grid-cols-3 items-center py-4" onClick={() => handleClick(m.id)}>
                {side(m.teamA, m.teamAId, m.teamALogo)}
                <div className="flex flex-col items-center gap-1">
                  <span className="text-[10px] uppercase text-[var(--muted)]">{m.round?.replace("Round of", "RO")}</span>
                  <span className="text-[16px] text-white">{m.time || "TBD"}</span>
                  <span className="text-[9px] uppercase text-[var(--muted)]">{part(selected, { day: "2-digit", month: "short" })}</span>
                </div>
                {side(m.teamB, m.teamBId, m.teamBLogo)}
              </div>

              <p className="flex items-center justify-center gap-2 border-t border-[#FFFFFF1A] py-3 text-[12px] text-[var(--muted)]">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden="true">
                  <circle cx="7" cy="5.5" r="1.75" />
                  <path d="M7 1.2C9.4 1.2 11.4 3.2 11.4 5.6C11.4 8 9.3 9.8 7 11.1C4.7 9.8 2.6 8 2.6 5.6C2.6 3.2 4.6 1.2 7 1.2ZM3.5 12.8H10.5" />
                </svg>
                {m.location || "Venue not set"}
              </p>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
