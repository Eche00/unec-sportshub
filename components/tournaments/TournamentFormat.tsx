"use client";

import React from "react";
import type { Team, Tournament } from "@/utils/logics/tournaments/useTournamentInfo";

type Node = { id: string; index?: number; children?: [Node, Node] };
type Picks = Record<string, string>; // match id -> winning team id
type Bracket = { order: (string | null)[]; picks: Picks }; // order = first-round places

// Splitting the list in halves spreads byes evenly for any team count
function buildBracket(places: number[], id = "m"): Node {
  if (places.length === 1) return { id, index: places[0] };
  const mid = Math.ceil(places.length / 2);
  return { id, children: [buildBracket(places.slice(0, mid), id + "0"), buildBracket(places.slice(mid), id + "1")] };
}

function TeamName({ team }: { team?: Team }) {
  if (!team)
    return (
      <span className="flex items-center gap-2 text-[var(--muted)]">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3l8 3v5c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-3z" />
          <path d="M5.5 5.5l13 13" />
        </svg>
        TBD
      </span>
    );
  return (
    <span className="flex min-w-0 items-center gap-2">
      {team.logo && <img src={team.logo} alt="" className="h-5 w-5 shrink-0 object-contain rounded-full" />}
      <span className="truncate uppercase">{team.name}</span>
    </span>
  );
}

type TeamAt = (node: Node) => Team | undefined;

function Slot({ team }: { team?: Team }) {
  return (
    <div className="flex h-[33px] w-[190px] shrink-0 items-center rounded-md border border-[#18191B] bg-[#141414] px-3 text-[12px] text-white">
      <TeamName team={team} />
    </div>
  );
}

const Line = () => <span className="h-px w-[18px] shrink-0 bg-[#6B6B6B]" />;

const spacing = (node: Node) => (!node.children ? "py-2.5" : node.children.every((c) => !c.children) ? "py-1.5" : "");

function Branch({ node, teamAt, side }: { node: Node; teamAt: TeamAt; side: "left" | "right" }) {
  const right = side === "right";
  const dir = right ? "flex-row-reverse" : "flex-row";
  const slot = <Slot team={teamAt(node)} />;

  if (!node.children) return slot;

  return (
    <div className={`flex items-center ${dir}`}>
      <div className="flex flex-col">
        {node.children.map((child, i) => (
          <div key={child.id} className={`relative flex items-center justify-end ${spacing(child)} ${dir}`}>
            <Branch node={child} teamAt={teamAt} side={side} />
            <Line />
            <span className={`absolute w-px bg-[#6B6B6B] ${right ? "left-0" : "right-0"} ${i === 0 ? "bottom-0 top-1/2" : "bottom-1/2 top-0"}`} />
          </div>
        ))}
      </div>
      <Line />
      {slot}
    </div>
  );
}

function Knockout({ tournament, size }: { tournament: Tournament; size: number }) {
  const teams = tournament.teams;
  const saved = (tournament as Tournament & { bracket?: Bracket }).bracket;
  const byId = new Map(teams.map((t) => [t.id, t]));
  const root = buildBracket(Array.from({ length: size }, (_, i) => i));

  // A saved winner only counts while that team can still reach the match
  const teamAt: TeamAt = (node) => {
    if (!node.children) {
      const id = saved ? saved.order[node.index!] : teams[node.index!]?.id;
      return byId.get(id ?? "");
    }
    return node.children.map(teamAt).find((t) => t && t.id === saved?.picks[node.id]);
  };

  const [left, right] = root.children!;
  const champion = teamAt(root);

  return (
    <div className="overflow-x-auto p-4">
      <div className="mx-auto flex w-max items-center">
        <Branch node={left} teamAt={teamAt} side="left" />
        <Line />
        <div className="relative flex h-[33px] w-[190px] items-center justify-center rounded-md bg-[#1f1f1f] text-[12px] font-semibold text-white">
          {champion && <span className="absolute bottom-full mb-2 text-3xl">🏆</span>}
          {champion ? <TeamName team={champion} /> : "Finals"}
        </div>
        <Line />
        <Branch node={right} teamAt={teamAt} side="right" />
      </div>
    </div>
  );
}

const goalDiff = (t: Team) => (t.goalsFor ?? 0) - (t.goalsAgainst ?? 0);

function TeamTable({ title, teams }: { title: string; teams: Team[] }) {
  return (
    <table className="w-full rounded-xl bg-[#141414] text-[12px] text-white">
      <thead className="text-[var(--muted)]">
        <tr>
          <th className="p-3 text-left font-normal">{title}</th>
          {["P", "W", "D", "L", "Pts"].map((h) => (
            <th key={h} className="w-8 font-normal">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {[...teams]
          .sort((a, b) => (b.points ?? 0) - (a.points ?? 0) || goalDiff(b) - goalDiff(a))
          .map((team) => (
            <tr key={team.id} className="border-t border-[#222] text-center">
              <td className="max-w-0 p-3 text-left">
                <TeamName team={team} />
              </td>
              {[team.played, team.won, team.drawn, team.lost, team.points].map((v, i) => (
                <td key={i}>{v ?? 0}</td>
              ))}
            </tr>
          ))}
      </tbody>
    </table>
  );
}

const NO_TEAMS: Team[] = [];

function TournamentFormat({ tournament }: { tournament: Tournament }) {
  const teams = tournament.teams ?? NO_TEAMS;

  const format = tournament.settings?.format ?? "knockout";
  const size = Math.max(tournament.settings?.numberOfTeams ?? 0, teams.length);

  if (format === "knockout" ? size < 2 : teams.length < 2) {
    return <p className="p-4 text-[14px] text-[var(--muted)]">The format will show once teams are added.</p>;
  }

  switch (format) {
    case "knockout":
      return <Knockout key={tournament.id} tournament={tournament} size={size} />;
    case "league":
      return (
        <div className="p-4">
          <TeamTable title="Team" teams={teams} />
        </div>
      );
    case "group": {
      const count = Math.ceil(teams.length / 4);
      return (
        <div className="flex flex-col gap-3 p-4">
          {Array.from({ length: count }, (_, g) => (
            <TeamTable key={g} title={`Group ${String.fromCharCode(65 + g)}`} teams={teams.filter((_, i) => i % count === g)} />
          ))}
        </div>
      );
    }
    default:
      return <p className="p-4 text-[14px] text-[var(--muted)]">This format isn’t available to view yet.</p>;
  }
}

export default TournamentFormat;
