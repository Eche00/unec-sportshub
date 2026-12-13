import React from "react";

export type GoalKind = "penalty" | "freekick" | "openplay" | "owngoal";
type Props = { onSelect: (goalType: GoalKind) => void; onClose: () => void };

function Goaltype({ onSelect, onClose }: Props) {
  return (
    <div className="fixed top-0 left-0 w-full h-full bg-[var(--background)]/5 backdrop-blur-xs">
      <section className="bg-[#141414] absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 rounded-[24px] border border-[#18191B] w-[90%] mx-auto h-[186px]">
        <div className="flex items-center justify-between py-[8px] w-[90%] mx-auto">
          <p className="text-[14px] text-white">Goal type</p>

          <button onClick={onClose} aria-label="Close" className="p-1 cursor-pointer">
            <svg width="8" height="8" viewBox="0 0 8 8" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M7.5 0.5L4 4M4 4L0.5 7.5M4 4L7.5 7.5M4 4L0.5 0.5" strokeLinecap="round" strokeLinejoin="round" stroke="#B5B5B5" />
            </svg>
          </button>
        </div>

        <div className="w-[90%] mx-auto">
          <button onClick={() => onSelect("penalty")} className="bg-[#FFFFFF0D] w-full py-[8px] rounded-md text-[12px] text-white">
            Penalty Kick
          </button>
          <button onClick={() => onSelect("freekick")} className=" w-full py-[8px] rounded-md text-[12px] text-white">
            Free Kick
          </button>
          <button onClick={() => onSelect("openplay")} className=" w-full py-[8px] rounded-md text-[12px] text-white">
            Open Play
          </button>
          <button onClick={() => onSelect("owngoal")} className=" w-full py-[8px] rounded-md text-[12px] text-white">
            Own Goal
          </button>
        </div>
      </section>
    </div>
  );
}

export default Goaltype;
