"use client";

import Empty from "@/components/ui/Empty";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useUserInfo } from "@/utils/logics/userinfo";
import { useMemo, useState } from "react";
import useTournamentInfo from "@/utils/logics/tournaments/useTournamentInfo";
import CreateTournamentCta from "@/app/(public)/tournaments/CreateTournamentCta";
import Hero from "@/app/(public)/home/Hero";

export default function AdminTournaments() {
  const router = useRouter();
  const { filteredTournaments, loading } = useTournamentInfo();
  const { userInfo } = useUserInfo();
  const [showTournamnent, setShowTournamnent] = useState<boolean>(true);

  const myTournaments = useMemo(() => {
    if (!userInfo?.uid) return [];
    return filteredTournaments.filter((tournament) => tournament.createdBy === userInfo.uid);
  }, [filteredTournaments, userInfo?.uid]);

  return (
    <div className="min-h-screen sm:p-6 max-w-[90%] mx-auto space-y-6">
      {/* cta  */}
      {userInfo?.role === "admin" ? (
        <section className=" flex flex-col gap-4 w-full">
          <CreateTournamentCta />
          <div className="flex items-center justify-between pb-1">
            <p className="text-[var(--muted)] text-[14px] uppercase">MY Tournaments </p>
            <span onClick={() => setShowTournamnent(!showTournamnent)} className={`${showTournamnent ? "rotate-0" : "rotate-180"}`}>
              <svg width="8" height="5" viewBox="0 0 8 5" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M7.49997 4C7.49997 4 4.92228 0.500006 3.99997 0.5C3.07766 0.499994 0.5 4 0.5 4" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
              </svg>
            </span>
          </div>

          <div className="flex items-center gap-[8px] overflow-x-auto w-full ">
            {showTournamnent &&
              myTournaments.slice(0, 2).map((tournament) => (
                <Link href={`/tournaments/${encodeURIComponent(tournament.name.trim())}`} key={tournament.id} className=" p-4  bg-[#141414] rounded-[24px] border-b border-[#18191B] flex flex-col gap-[12px] shrink-0 min-w-[300px]">
                  <section className=" w-full h-[80px] relative rounded-xl overflow-hidden">
                    {/* cover photo  */}
                    <img src={tournament.coverImage || "/tournament-cover.jpg"} alt="" className="absolute inset-0 w-full h-full object-cover " />

                    {/* details  */}
                    <div className="absolute top-1/2 -translate-y-1/2 left-3 flex items-center gap-4">
                      <img src={tournament.logo || "/default-cover.png"} alt="" className=" w-[48px] h-[48px] rounded-xl object-cover border-1 border-[var(--primary)]" />
                      <p className="flex flex-col text-sm font-medium text-gray-200 block capitalize text-nowrap">
                        {tournament.name}
                        <span>{tournament.category}</span>
                      </p>
                    </div>

                    <div className="absolute top-2 right-2 bg-[#FFFFFF] text-[var(--primary)] text-[12px] px-2 rounded-full flex gap-1 items-center capitalize">
                      <div className="w-1 h-1 rounded-full bg-[var(--primary)]"></div>
                      {tournament.status}
                    </div>
                  </section>

                  <section className="flex flex-col gap-[8px]">
                    <p className="flex items-center gap-[10px] text-[12px] text-[var(--muted)]">
                      <span>
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M9.33366 1.16675V3.50008M4.66699 1.16675V3.50008" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
                          <path
                            d="M7.58333 2.33325H6.41667C4.21678 2.33325 3.11684 2.33325 2.43342 3.01667C1.75 3.70009 1.75 4.80003 1.75 6.99992V8.16659C1.75 10.3665 1.75 11.4664 2.43342 12.1498C3.11684 12.8333 4.21678 12.8333 6.41667 12.8333H7.58333C9.7832 12.8333 10.8832 12.8333 11.5666 12.1498C12.25 11.4664 12.25 10.3665 12.25 8.16659V6.99992C12.25 4.80003 12.25 3.70009 11.5666 3.01667C10.8832 2.33325 9.7832 2.33325 7.58333 2.33325Z"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            stroke="#B5B5B5"
                          />
                          <path d="M1.75 5.83325H12.25" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
                          <path d="M6.41699 8.16675H9.33366M4.66699 8.16675H4.67223M7.58366 10.5001H4.66699M9.33366 10.5001H9.32841" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
                        </svg>
                      </span>
                      {tournament.startDate} • {tournament.endDate}
                    </p>
                    <p className="flex items-center gap-[10px] text-[12px] text-[var(--muted)]">
                      <span>
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M8.75 5.54175C8.75 6.50827 7.96652 7.29175 7 7.29175C6.03347 7.29175 5.25 6.50827 5.25 5.54175C5.25 4.57525 6.03347 3.79175 7 3.79175C7.96652 3.79175 8.75 4.57525 8.75 5.54175Z" stroke="#B5B5B5" />
                          <path
                            d="M7 1.16675C9.36763 1.16675 11.375 3.16643 11.375 5.59244C11.375 8.05708 9.33497 9.78666 7.45062 10.9628C7.31331 11.0418 7.15802 11.0834 7 11.0834C6.84197 11.0834 6.68669 11.0418 6.54937 10.9628C4.66856 9.77517 2.625 8.0656 2.625 5.59244C2.625 3.16643 4.63237 1.16675 7 1.16675Z"
                            stroke="#B5B5B5"
                          />
                          <path d="M10.5 11.6667C10.5 12.3111 8.93299 12.8334 7 12.8334C5.067 12.8334 3.5 12.3111 3.5 11.6667" stroke-linecap="round" stroke="#B5B5B5" />
                        </svg>
                      </span>
                      {tournament.location}
                    </p>
                  </section>
                </Link>
              ))}
          </div>
        </section>
      ) : (
        <Hero />
      )}

      {/* tournaments */}
      <div className="flex flex-col gap-4 pb-10">
        <div className="sticky z-20 top-[75px] bg-[var(--background)] flex items-center justify-between ">
          <p className="text-[var(--muted)] text-[14px] uppercase">TOURNAMENTS</p>
          <span className="flex items-center gap-[8px] text-[12px] text-[var(--muted)]" onClick={() => router.push("/tournaments/all")}>
            See all
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M10.7915 7H2.9165" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
              <path d="M7.5835 10.5C7.5835 10.5 11.0835 7.92231 11.0835 7C11.0835 6.07763 7.5835 3.5 7.5835 3.5" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
            </svg>
          </span>
        </div>
        {!loading && filteredTournaments.length > 0 ? (
          filteredTournaments.slice(0, 3).map((tournament) => (
            <Link href={`/tournaments/${encodeURIComponent(tournament.name.trim())}`} key={tournament.id} className=" p-4  bg-[#141414] rounded-[24px] border-b border-[#18191B] flex flex-col gap-[12px]">
              <section className=" w-full h-[80px] relative rounded-xl overflow-hidden">
                {/* cover photo  */}
                <img src={tournament.coverImage || "/tournament-cover.jpg"} alt="" className="absolute inset-0 w-full h-full object-cover " />

                {/* details  */}
                <div className="absolute top-1/2 -translate-y-1/2 left-3 flex items-center gap-4">
                  <img src={tournament.logo || "/default-cover.png"} alt="" className=" w-[48px] h-[48px] rounded-xl object-cover border-1 border-[var(--primary)]" />
                  <p className="flex flex-col text-sm font-medium text-gray-200 block capitalize">
                    {tournament.name}
                    <span>{tournament.category}</span>
                  </p>
                </div>

                <div className="absolute top-2 right-2 bg-[#FFFFFF] text-[var(--primary)] text-[12px] px-2 rounded-full flex gap-1 items-center capitalize">
                  <div className="w-1 h-1 rounded-full bg-[var(--primary)]"></div>
                  {tournament.status}
                </div>
              </section>

              <section className="flex flex-col gap-[8px]">
                <p className="flex items-center gap-[10px] text-[12px] text-[var(--muted)]">
                  <span>
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M9.33366 1.16675V3.50008M4.66699 1.16675V3.50008" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
                      <path
                        d="M7.58333 2.33325H6.41667C4.21678 2.33325 3.11684 2.33325 2.43342 3.01667C1.75 3.70009 1.75 4.80003 1.75 6.99992V8.16659C1.75 10.3665 1.75 11.4664 2.43342 12.1498C3.11684 12.8333 4.21678 12.8333 6.41667 12.8333H7.58333C9.7832 12.8333 10.8832 12.8333 11.5666 12.1498C12.25 11.4664 12.25 10.3665 12.25 8.16659V6.99992C12.25 4.80003 12.25 3.70009 11.5666 3.01667C10.8832 2.33325 9.7832 2.33325 7.58333 2.33325Z"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke="#B5B5B5"
                      />
                      <path d="M1.75 5.83325H12.25" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
                      <path d="M6.41699 8.16675H9.33366M4.66699 8.16675H4.67223M7.58366 10.5001H4.66699M9.33366 10.5001H9.32841" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
                    </svg>
                  </span>
                  {tournament.startDate} • {tournament.endDate}
                </p>
                <p className="flex items-center gap-[10px] text-[12px] text-[var(--muted)]">
                  <span>
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M8.75 5.54175C8.75 6.50827 7.96652 7.29175 7 7.29175C6.03347 7.29175 5.25 6.50827 5.25 5.54175C5.25 4.57525 6.03347 3.79175 7 3.79175C7.96652 3.79175 8.75 4.57525 8.75 5.54175Z" stroke="#B5B5B5" />
                      <path
                        d="M7 1.16675C9.36763 1.16675 11.375 3.16643 11.375 5.59244C11.375 8.05708 9.33497 9.78666 7.45062 10.9628C7.31331 11.0418 7.15802 11.0834 7 11.0834C6.84197 11.0834 6.68669 11.0418 6.54937 10.9628C4.66856 9.77517 2.625 8.0656 2.625 5.59244C2.625 3.16643 4.63237 1.16675 7 1.16675Z"
                        stroke="#B5B5B5"
                      />
                      <path d="M10.5 11.6667C10.5 12.3111 8.93299 12.8334 7 12.8334C5.067 12.8334 3.5 12.3111 3.5 11.6667" stroke-linecap="round" stroke="#B5B5B5" />
                    </svg>
                  </span>
                  {tournament.location}
                </p>
              </section>
            </Link>
          ))
        ) : !loading ? (
          <div className="flex items-center justify-center">
            <Empty />
          </div>
        ) : null}
      </div>
    </div>
  );
}
