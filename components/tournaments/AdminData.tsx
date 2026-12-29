"use client";

import React, { useState } from "react";
import Addteam from "../ui/emptycomponents/Addteam";

interface AdminDataProps {
  tournamentId: string;
  teams: number;
  matchdays: number | string;
  goals: number;
  assists: number;
  onSelect?: (title: string) => void;
}

const circle40 = "M0 20C0 8.95431 8.95431 0 20 0C31.0457 0 40 8.95431 40 20C40 31.0457 31.0457 40 20 40C8.95431 40 0 31.0457 0 20Z";
const circle36 = "M0 18C0 8.05888 8.05888 0 18 0C27.9411 0 36 8.05888 36 18C36 27.9411 27.9411 36 18 36C8.05888 36 0 27.9411 0 18Z";

export const statIcons = {
  teams: {
    size: 40,
    circle: circle40,
    paths: [
      "M26.4995 28.5C26.2663 25.5685 23.8417 23.2477 20.808 23.0521L19.9995 23C19.7107 23.0076 19.4416 23.0178 19.1877 23.0298C16.1808 23.1723 13.7304 25.5974 13.4995 28.5",
      "M23.2495 17.25C23.2495 19.0449 21.7944 20.5 19.9995 20.5C18.2046 20.5 16.7495 19.0449 16.7495 17.25C16.7495 15.4551 18.2046 14 19.9995 14C21.7944 14 23.2495 15.4551 23.2495 17.25Z",
      "M13.5026 16.5C13.1792 15.9948 12.9917 15.3943 12.9917 14.75C12.9917 12.9551 14.4468 11.5 16.2417 11.5C16.6876 11.5 17.1126 11.5898 17.4995 11.7524",
      "M26.4964 16.5C26.8198 15.9948 27.0073 15.3943 27.0073 14.75C27.0073 12.9551 25.5522 11.5 23.7573 11.5C23.3114 11.5 22.8864 11.5898 22.4995 11.7524",
      "M30.0007 25.9996C29.8208 23.7374 27.9995 21.5 25.9995 21",
      "M9.99927 25.9996C10.1792 23.7374 12.0005 21.5 14.0005 21",
    ],
  },
  matchdays: {
    size: 40,
    circle: circle40,
    paths: [
      "M10 16.5714C10 14.4164 10 13.3389 10.5858 12.6695C11.1716 12 12.1144 12 14 12H26C27.8856 12 28.8284 12 29.4142 12.6695C30 13.3389 30 14.4164 30 16.5714V23.4286C30 25.5836 30 26.6611 29.4142 27.3305C28.8284 28 27.8856 28 26 28H14C12.1144 28 11.1716 28 10.5858 27.3305C10 26.6611 10 25.5836 10 23.4286V16.5714Z",
      "M22 20C22 21.1046 21.1046 22 20 22C18.8954 22 18 21.1046 18 20C18 18.8954 18.8954 18 20 18C21.1046 18 22 18.8954 22 20Z",
      "M20 18V13M20 22V27",
      "M30 17H27.5C26.9477 17 26.5 17.4477 26.5 18V22C26.5 22.5523 26.9477 23 27.5 23H30",
      "M10 17H12.5C13.0523 17 13.5 17.4477 13.5 18V22C13.5 22.5523 13.0523 23 12.5 23H10",
    ],
  },
  goals: {
    size: 40,
    circle: circle40,
    paths: [
      "M29 20C29 24.9706 24.9706 29 20 29C15.0294 29 11 24.9706 11 20C11 15.0294 15.0294 11 20 11C24.9706 11 29 15.0294 29 20Z",
      "M20 16.5L23.33 18.92L22.06 22.83H17.94L16.67 18.92Z",
      "M20 16.5V11",
      "M23.33 18.92L28.56 17.22",
      "M22.06 22.83L25.29 27.28",
      "M17.94 22.83L14.71 27.28",
      "M16.67 18.92L11.44 17.22",
    ],
  },
  assists: { size: 36, circle: circle36, paths: ["M11 13C11 12.4 11.4 12 12 12H18L20 18L26.5 20.5C28 21.1 29 22.4 29 24V25H11Z", "M14 25V28", "M19.5 25V28", "M26 25V28", "M18.7 14.2L15.5 15.5", "M20 18L17 19.5"] },
};

const menuItems = [
  {
    title: "Manage teams",
    description: "Add teams for tournament",
    paths: [
      "M7.5 19.5C7.5 16.9 9.5 15 12 15s4.5 1.9 4.5 4.5",
      "M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
      "M7 10C5.9 9.7 5 8.7 5 7.5a2.5 2.5 0 0 1 4.3-1.7",
      "M17 10c1.1-.3 2-1.3 2-2.5a2.5 2.5 0 0 0-4.3-1.7",
      "M2.5 17c0-2.2 1.6-4 3.8-4.3",
      "M21.5 17c0-2.2-1.6-4-3.8-4.3",
    ],
  },
  {
    title: "Generate fixtures",
    description: "Generate fixtures and edit manually",
    paths: [
      "M3 4.5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 9 4.5v2A1.5 1.5 0 0 1 7.5 8h-3A1.5 1.5 0 0 1 3 6.5Z",
      "M3 17.5A1.5 1.5 0 0 1 4.5 16h3A1.5 1.5 0 0 1 9 17.5v2A1.5 1.5 0 0 1 7.5 21h-3A1.5 1.5 0 0 1 3 19.5Z",
      "M15 11a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 21 11v2a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 15 13Z",
      "M9 5.5c2 0 3 1 3 3v7c0 2-1 3-3 3",
      "M12 12h3",
    ],
  },
  { title: "Results & Standings", description: "Manage scores and competition progress", paths: ["M8 3.5C5.5 3.5 4.5 4.5 4.5 7v10c0 2.5 1 3.5 3.5 3.5", "M16 3.5c2.5 0 3.5 1 3.5 3.5v10c0 2.5-1 3.5-3.5 3.5"] },
];

function Icon({ paths, size = 24 }: { paths: string[]; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
      {paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

function AdminData({ tournamentId, teams, matchdays, goals, assists, onSelect }: AdminDataProps) {
  const [showAddTeam, setShowAddTeam] = useState(false);
  const cards = [
    { label: "Teams", value: teams, icon: statIcons.teams },
    { label: "Matchdays", value: matchdays, icon: statIcons.matchdays },
    { label: "Goals", value: goals, icon: statIcons.goals },
    { label: "Assists", value: assists, icon: statIcons.assists },
  ];

  return (
    <>
      <section className="w-[90%] mx-auto grid grid-cols-2 gap-[8px]">
        {cards.map(({ label, value, icon }) => (
          <div key={label} className="w-full min-h-[122px] bg-[#141414] border border-[#18191B] rounded-lg flex flex-col gap-[12px] p-[12px]">
            <svg width={icon.size} height={icon.size} viewBox={`0 0 ${icon.size} ${icon.size}`} fill="none" aria-hidden="true">
              <path d={icon.circle} fill="var(--primary)" fillOpacity="0.1" />
              {icon.paths.map((d) => (
                <path key={d} d={d} stroke="var(--primary)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              ))}
            </svg>
            <p className="text-[20px] text-white">{value}</p>
            <span className="text-[12px] text-[var(--muted)]">{label}</span>
          </div>
        ))}
      </section>

      <section className="w-[90%] mx-auto mt-[16px] border border-[#18191B] rounded-xl px-[16px] divide-y divide-[#18191B]">
        {menuItems.map(({ title, description, paths }) => (
          <button key={title} type="button" onClick={() => (title === "Manage teams" ? setShowAddTeam(true) : onSelect?.(title))} className="w-full flex items-center gap-[16px] py-[14px] text-left text-white">
            <Icon paths={paths} />
            <span className="flex-1 min-w-0">
              <span className="block text-[14px]">{title}</span>
              <span className="block text-[12px] text-[var(--muted)]">{description}</span>
            </span>
            <span className="text-[#B3B3B3]">
              <Icon paths={["M9 6l6 6-6 6"]} size={20} />
            </span>
          </button>
        ))}
      </section>

      {showAddTeam && <Addteam tournamentId={tournamentId} onClose={() => setShowAddTeam(false)} />}
    </>
  );
}

export default AdminData;
