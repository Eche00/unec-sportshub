import React from "react";
import { buildLayout, getName, type Role, type SquadPlayer } from "@/utils/logics/useFormation";

export function Avatar({ player, className = "" }: { player: SquadPlayer; className?: string }) {
  return (
    <div className={`overflow-hidden rounded-full bg-[#141414] ${className}`}>
      {player.profileImage ? (
        <img src={player.profileImage} alt={getName(player)} draggable={false} className="h-full w-full object-cover" />
      ) : (
        <svg className="h-full w-full" viewBox="0 0 25 25" fill="none">
          <circle cx="12.5" cy="12.5" r="12" fill="#141414" stroke="white" strokeOpacity="0.1" />
          <circle cx="12.665" cy="9.785" r="2.333" stroke="white" />
          <path d="M12.666 13.868c-2.917 0-4.667 1.459-4.667 2.917 0 .644.522 1.167 1.167 1.167h7c.644 0 1.166-.523 1.166-1.167 0-1.458-1.75-2.917-4.666-2.917Z" stroke="white" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
}

/* a player as shown on the pitch */
export function PitchPlayer({ player }: { player: SquadPlayer }) {
  return (
    <>
      <div className="relative">
        <Avatar player={player} className="h-9 w-9 ring-2 ring-white" />
        {player.shirtNumber !== undefined && player.shirtNumber !== "" && (
          <span className="absolute -bottom-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--primary)] px-1 text-[9px] text-white">{player.shirtNumber}</span>
        )}
      </div>
      <span className="w-full truncate text-[11px] text-white">{getName(player)}</span>
    </>
  );
}

export function EmptySlot({ role }: { role: Role }) {
  return (
    <>
      <div className="flex h-9 w-9 items-center justify-center rounded-full border border-dashed border-white/60 text-[11px] text-white/70">{role}</div>
      <span className="text-[11px] text-white/70">Empty</span>
    </>
  );
}

interface PitchProps {
  formation: string;
  renderSlot: (key: string, role: Role) => React.ReactNode;
}

export default function FormationPitch({ formation, renderSlot }: PitchProps) {
  return (
    <div className="relative w-[90%] mx-auto aspect-[5/8] overflow-hidden rounded-sm" style={{ background: "repeating-linear-gradient(to bottom, #4A9A64 0%, #4A9A64 10%, #428F5B 10%, #428F5B 20%)" }}>
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 300 480" fill="none">
        <g stroke="white" strokeWidth="2">
          <rect x="8" y="8" width="284" height="464" />
          <path d="M8 240H292" />
          <circle cx="150" cy="240" r="36" />
          <rect x="40" y="8" width="220" height="90" />
          <rect x="120" y="8" width="60" height="35" />
          <path d="M118.3 98A48 48 0 0 0 181.7 98" />
          <rect x="40" y="382" width="220" height="90" />
          <rect x="120" y="437" width="60" height="35" />
          <path d="M118.3 382A48 48 0 0 1 181.7 382" />
          <path d="M18 8A10 10 0 0 1 8 18M282 8A10 10 0 0 0 292 18M18 472A10 10 0 0 0 8 462M282 472A10 10 0 0 1 292 462" />
        </g>
        <g fill="white">
          <circle cx="150" cy="240" r="2.5" />
          <circle cx="150" cy="62" r="2.5" />
          <circle cx="150" cy="418" r="2.5" />
        </g>
      </svg>

      {/* goalkeeper at the top. Use "flex-col-reverse" to put them at the bottom */}
      <div className="absolute inset-0 flex flex-col justify-between px-3 pb-[5%] pt-[9%]">
        {buildLayout(formation).map((line, i) => (
          <div key={`${formation}-${i}`} className="flex items-start justify-around">
            {line.keys.map((key) => (
              <React.Fragment key={key}>{renderSlot(key, line.role)}</React.Fragment>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
