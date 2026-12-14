"use client";

import { useMemo } from "react";
import Empty from "@/components/ui/Empty";
import Loader from "@/components/ui/Loader";
import { useUserInfo } from "@/utils/logics/userinfo";
import useTournamentInfo from "@/utils/logics/tournaments/useTournamentInfo";

type Tournament = { id: string; name: string; category?: string; status?: string; startDate?: string; endDate?: string; location?: string };

type SelectTournamentProps = { onClose: () => void; onSelect: (tournament: Tournament) => void; selectedTournamentId?: string };

export default function SelectTournament({ onClose, onSelect, selectedTournamentId }: SelectTournamentProps) {
  const { filteredTournaments, loading, search, setSearch } = useTournamentInfo();
  const { userInfo } = useUserInfo();

  const myTournaments = useMemo(() => {
    if (!userInfo?.uid) return [];
    return filteredTournaments.filter((tournament) => tournament.createdBy === userInfo.uid);
  }, [filteredTournaments, userInfo?.uid]);

  return (
    <div className="fixed top-20 left-0 w-full min-h-screen z-[100] bg-[var(--background)]" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()}>
        <section className="w-[90%] mx-auto pb-5">
          <section className="sticky top-0 bg-[var(--background)] flex items-center gap-4 py-3 z-20">
            <span onClick={onClose} className="cursor-pointer rotate-180">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M10.7915 7H2.9165" strokeLinecap="round" strokeLinejoin="round" stroke="#B5B5B5" />
                <path d="M7.5835 10.5C7.5835 10.5 11.0835 7.92231 11.0835 7C11.0835 6.07763 7.5835 3.5 7.5835 3.5" strokeLinecap="round" strokeLinejoin="round" stroke="#B5B5B5" />
              </svg>
            </span>

            <div className="bg-[#141414] flex flex-1 items-center gap-2 px-[16px] h-[42px] rounded-[24px]">
              <span>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M11.3333 11.3333L13.9999 14" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="#8C8C8C" />
                  <path
                    d="M12.6667 7.33333C12.6667 4.38781 10.2789 2 7.33333 2C4.38781 2 2 4.38781 2 7.33333C2 10.2789 4.38781 12.6667 7.33333 12.6667C10.2789 12.6667 12.6667 10.2789 12.6667 7.33333Z"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    stroke="#8C8C8C"
                  />
                </svg>
              </span>

              <input value={search} onChange={(e) => setSearch(e.target.value)} type="text" placeholder="Search for a team ...." className="bg-transparent text-[var(--foreground)] placeholder:text-[var(--muted)] outline-none w-full" />
            </div>
          </section>

          {loading ? (
            <Loader />
          ) : myTournaments.length > 0 ? (
            <div className="flex flex-col gap-3">
              {myTournaments.map((tournament) => (
                <button
                  type="button"
                  key={tournament.id}
                  onClick={() => onSelect(tournament as Tournament)}
                  className={`w-full text-left p-3 bg-[#141414] rounded-2xl border ${selectedTournamentId === tournament.id ? "border-[var(--primary)]" : "border-[#252525]"}`}>
                  <section className="w-full h-[80px] relative rounded-xl overflow-hidden">
                    <img src="/tournament-cover.jpg" alt="" className="absolute inset-0 w-full h-full object-cover" />

                    <div className="absolute inset-0 bg-black/30" />

                    <div className="absolute top-1/2 -translate-y-1/2 left-3 flex items-center gap-3">
                      <img src="/tournament-cover.jpg" alt="" className="w-12 h-12 rounded-xl object-cover" />
                      <p className="flex flex-col text-sm font-medium text-gray-200 capitalize">
                        {tournament.name}
                        <span className="text-xs text-gray-300">{tournament.category}</span>
                      </p>
                    </div>

                    <div className="absolute top-2 right-2 bg-white text-[var(--primary)] text-xs px-2 rounded-full flex items-center gap-1 capitalize">
                      <span className="w-1 h-1 rounded-full bg-[var(--primary)]" />
                      {tournament.status}
                    </div>
                  </section>

                  <div className="mt-3 flex flex-col gap-2">
                    <p className="text-xs text-gray-400">
                      {tournament.startDate} • {tournament.endDate}
                    </p>
                    <p className="text-xs text-gray-400">{tournament.location}</p>
                  </div>

                  {selectedTournamentId === tournament.id && <p className="text-xs text-[var(--primary)] mt-2">Currently selected</p>}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex justify-center py-6">
              <Empty />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
