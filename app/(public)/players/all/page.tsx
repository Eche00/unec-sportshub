"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { usePlayerInfo } from "@/utils/logics/playerinfo";
import Loader from "@/components/ui/Loader";
import { auth } from "@/lib/firebase";

function page() {
  const currentUser = auth.currentUser;
  const router = useRouter();
  const { filteredPlayers, isLoading, error, filters, setFilters } = usePlayerInfo();

  // players to show (excluding yourself), used for the list and its empty state
  const visiblePlayers = filteredPlayers.filter((player) => player.uid !== currentUser?.uid);
  const isSearching = Boolean(filters.search?.trim());

  if (isLoading) return <Loader />;
  if (error) return <p>{error}</p>;
  return (
    <section className="w-[90%] mx-auto pb-5">
      {/* search  */}
      <section className="sticky top-0  bg-[var(--background)] flex items-center gap-4 py-3">
        <span onClick={() => router.push("/players")} className=" rotate-180">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M10.7915 7H2.9165" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
            <path d="M7.5835 10.5C7.5835 10.5 11.0835 7.92231 11.0835 7C11.0835 6.07763 7.5835 3.5 7.5835 3.5" stroke-linecap="round" stroke-linejoin="round" stroke="#B5B5B5" />
          </svg>
        </span>
        <div className=" bg-[#141414] flex flex-1 items-center gap-2 px-[16px] h-[42px] rounded-[24px] ">
          <span>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M11.3333 11.3333L13.9999 14" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="#8C8C8C" />
              <path
                d="M12.6667 7.33333C12.6667 4.38781 10.2789 2 7.33333 2C4.38781 2 2 4.38781 2 7.33333C2 10.2789 4.38781 12.6667 7.33333 12.6667C10.2789 12.6667 12.6667 10.2789 12.6667 7.33333Z"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke="#8C8C8C"
              />
            </svg>
          </span>
          <input
            value={filters.search || ""}
            onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
            type="text"
            placeholder="Search for a player ...."
            className="bg-transparent text-[var(--foreground)] placeholder:text-[var(--muted)] outline-none w-full"
          />
        </div>
      </section>
      {/* players  */}
      <div className="flex flex-col gap-[8px] w-full">
        {visiblePlayers.length === 0 ? (
          <div className="w-full min-w-0 pt-20 flex flex-col items-center justify-center text-center">
            <p className="text-[14px] text-[var(--foreground)]">{isSearching ? "No players found" : "No players yet"}</p>
            <p className="text-[12px] text-[var(--muted)] mt-1">{isSearching ? "Try a different name." : "Players will show up here once they complete their profiles."}</p>
          </div>
        ) : (
          visiblePlayers.map((player) => (
            <div onClick={() => router.push(`/profile/${player.userName}`)} key={player.uid} className="p-[12px] bg-[#141414] rounded-xl flex items-center justify-between">
              <div className=" flex items-center  gap-[8px]">
                <img src={player?.profileImage || (player?.gender === "male" ? "/male.png" : "/female.png")} alt="" className="w-[32px] h-[32px] object-cover rounded-full" />

                <p className="text-white text-[12px] flex flex-col">
                  {player.fullName}
                  <span className="text-[var(--muted)] text-[10px] ">{player.position}</span>
                </p>
              </div>
              <div>
                <div className="relative w-[38px] h-[40px] flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 48 52" fill="none" className="w-full h-full">
                    <path d="M15 4L5 9L1.5 20L10 24L13 18V49H35V18L38 24L46.5 20L43 9L33 4C31 8 28 10 24 10C20 10 17 8 15 4Z" fill="#EA580C" stroke="#FB923C" strokeWidth="1.5" strokeLinejoin="round" />
                    <path d="M15 4C17 8 20 10 24 10C28 10 31 8 33 4" stroke="#FDBA74" strokeWidth="2" />
                    <path d="M13 18V49M35 18V49" stroke="var(--primary)" strokeWidth="1" opacity=".5" />
                  </svg>
                  <span className="absolute text-white text-[13px] font-black italic drop-shadow-md">{player.shirtNumber}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

export default page;
