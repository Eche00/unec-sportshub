"use client";
import { usePlayerInfo } from "@/utils/logics/playerinfo";
import React, { useState } from "react";

function SelectPlayer() {
  const [selectedPlayers, setSelectedPlayers] = useState<string[]>([]);

  const { filteredPlayers, isLoading, error, filters, setFilters } = usePlayerInfo();

  const togglePlayer = (playerId: string) => {
    setSelectedPlayers((prev) => (prev.includes(playerId) ? prev.filter((id) => id !== playerId) : [...prev, playerId]));
  };
  return (
    <div className=" fixed top-0 left-0 w-full h-full bg-[var(--background)]/5 backdrop-blur-xs">
      <section className=" bg-[var(--background)] absolute top-25 left-0 w-full h-full rounded-t-[24px] border border-[#18191B]">
        <div className="flex items-center justify-center gap-3 pt-3 pb-[24px]">
          {[0].map((item) => (
            <div key={item} className={`rounded-full transition-all duration-300 w-[64px] h-[5px] bg-[var(--muted)]`} />
          ))}
        </div>
        {/* players  */}
        <div className="flex flex-col gap-[8px] w-full">
          {filteredPlayers.map((player) => (
            <div
              onClick={() => togglePlayer(player.uid)}
              key={player.uid}
              className={`p-[12px] bg-[#141414] rounded-xl flex items-center justify-between cursor-pointer ${selectedPlayers.includes(player.uid) ? "border border-[var(--primary)]" : "border border-transparent"}`}>
              <div className=" flex items-center  gap-[8px]">
                <img src={player?.profileImage || (player?.gender === "male" ? "/male.png" : "/female.png")} alt="" className="w-[32px] h-[32px] object-cover rounded-full" />
                <p className="text-white text-[18px] ">{player.shirtNumber}</p>
                <p className="text-white text-[12px] flex flex-col">
                  {player.fullName}
                  <span className="text-[var(--muted)] text-[10px] ">{player.position}</span>
                </p>
              </div>
              <div>
                {selectedPlayers.includes(player.uid) ? (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M7.33301 12.8395L9.05689 14.6379C9.50134 15.1016 9.72356 15.3334 9.9997 15.3334C10.2758 15.3334 10.4981 15.1016 10.9425 14.6379L16.6663 8.66675"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      stroke="#008000"
                    />
                  </svg>
                ) : (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12.001 7.33325V16.6679" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="white" />
                    <path d="M16.6677 12.0012H7.33301" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="white" />
                  </svg>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default SelectPlayer;
