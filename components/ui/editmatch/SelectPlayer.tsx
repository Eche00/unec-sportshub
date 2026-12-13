"use client";

import React, { useState } from "react";
import { usePlayerInfo } from "@/utils/logics/playerinfo";
import Button from "../Button";

export type PickedPlayer = { uid: string; fullName: string };
type Props = { title: string; excludeId?: string; onSelect: (player: PickedPlayer) => void; onClose: () => void };

function SelectPlayer({ title, excludeId, onSelect, onClose }: Props) {
  const [selected, setSelected] = useState<PickedPlayer | null>(null);
  const { filteredPlayers } = usePlayerInfo();

  return (
    <div className="fixed top-0 left-0 w-full h-full bg-[var(--background)]/5 backdrop-blur-xs">
      <section className="bg-[var(--background)] absolute top-25 left-0 w-full h-full rounded-t-[24px] border border-[#18191B]">
        <div className="flex justify-center pt-3 pb-[24px]">
          <div className="rounded-full w-[64px] h-[5px] bg-[var(--muted)]" />
        </div>
        <div className="flex items-center justify-between pb-[24px] w-[90%] mx-auto">
          <p className="text-[14px] text-white">{title}</p>
          <button onClick={onClose} className="text-white">
            ✕
          </button>
        </div>

        <div className="flex flex-col w-[90%] h-[60vh] overflow-y-auto mx-auto bg-[#121212] rounded-md border border-[#18191B]">
          {filteredPlayers
            .filter((player) => player.uid !== excludeId)
            .map((player) => (
              <div
                key={player.uid}
                onClick={() => setSelected({ uid: player.uid, fullName: player.fullName })}
                className={`p-[12px] rounded-xl flex items-center justify-between cursor-pointer border ${selected?.uid === player.uid ? "border-[var(--primary)]" : "border-transparent"}`}>
                <div className="flex items-center gap-[8px]">
                  <img src={player.profileImage || (player.gender === "male" ? "/male.png" : "/female.png")} alt="" className="w-[32px] h-[32px] object-cover rounded-full" />
                  <p className="text-white text-[18px]">{player.shirtNumber}</p>
                  <p className="text-white text-[12px] flex flex-col">
                    {player.fullName}
                    <span className="text-[var(--muted)] text-[10px]">{player.position}</span>
                  </p>
                </div>
                <span className={`w-[14px] h-[14px] rounded-full border border-white/10 ${selected?.uid === player.uid ? "bg-[#FF6201]" : ""}`} />
              </div>
            ))}
        </div>
      </section>
      <Button type="button" variant="primary" disabled={!selected} onClick={() => selected && onSelect(selected)} className="fixed bottom-4 left-1/2 -translate-x-1/2 !w-[90%] mx-auto py-3 flex items-center justify-center gap-2">
        Confirm
      </Button>
    </div>
  );
}

export default SelectPlayer;
