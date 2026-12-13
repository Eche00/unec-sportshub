"use client";
import { usePlayerInfo } from "@/utils/logics/playerinfo";
import React, { useState } from "react";
import Button from "../Button";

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
        <div className="flex items-center justify-between pb-[24px] w-[90%] mx-auto">
          <p className="text-[14px] text-white">ENFORCERS </p>

          <span>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12.75 0.75L6.75 6.75M6.75 6.75L0.75 12.75M6.75 6.75L12.75 12.75M6.75 6.75L0.75 0.75" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="white" />
            </svg>
          </span>
        </div>

        {/* players  */}
        <div className="flex flex-col w-[90%] h-[75vh] mx-auto bg-[#121212] rounded-md border border-[#18191B]">
          {filteredPlayers.map((player) => (
            <>
              <div
                onClick={() => togglePlayer(player.uid)}
                key={player.uid}
                className={`p-[12px] rounded-xl flex items-center justify-between cursor-pointer ${selectedPlayers.includes(player.uid) ? "border border-[var(--primary)]" : "border border-transparent"}`}>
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
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M0 7C0 3.13401 3.13401 0 7 0C10.866 0 14 3.13401 14 7C14 10.866 10.866 14 7 14C3.13401 14 0 10.866 0 7Z" fill="#FF6201" />
                      <path d="M7 0.5C10.5899 0.5 13.5 3.41015 13.5 7C13.5 10.5899 10.5899 13.5 7 13.5C3.41015 13.5 0.5 10.5899 0.5 7C0.5 3.41015 3.41015 0.5 7 0.5Z" stroke="white" stroke-opacity="0.1" />
                    </svg>
                  ) : (
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M7 0.5C10.5899 0.5 13.5 3.41015 13.5 7C13.5 10.5899 10.5899 13.5 7 13.5C3.41015 13.5 0.5 10.5899 0.5 7C0.5 3.41015 3.41015 0.5 7 0.5Z" stroke="white" stroke-opacity="0.1" />
                    </svg>
                  )}
                </div>
              </div>
              <hr className="bg-[#141414] w-[90%] mx-auto h-[1px] border-none" />
            </>
          ))}
        </div>
      </section>
      <Button type="button" variant="primary" className="fixed bottom-4 left-1/2 -translate-x-1/2 !w-[90%] mx-auto py-3 flex items-center justify-center gap-2">
        Confirm
      </Button>
    </div>
  );
}

export default SelectPlayer;
