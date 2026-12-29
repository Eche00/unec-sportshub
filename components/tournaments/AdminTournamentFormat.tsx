"use client";

import React, { createContext, useContext, useMemo, useState } from "react";
import { DndContext, DragOverlay, MouseSensor, TouchSensor, useDraggable, useDroppable, useSensor, useSensors } from "@dnd-kit/core";
import { doc, runTransaction, updateDoc } from "firebase/firestore";
import toast from "react-hot-toast";
import { db } from "@/lib/firebase";
import type { Team, Tournament } from "@/utils/logics/tournaments/useTournamentInfo";

type Node = { id: string; index?: number; children?: [Node, Node] };
type Picks = Record<string, string>; // match id -> winning team id
type Bracket = { order: (string | null)[]; picks: Picks }; // order = first-round places

type Board = { teamAt: (node: Node) => Team | undefined; advance: (matchId: string, teamId: string) => void; selected: number | null; select: (index: number) => void };
const BoardContext = createContext<Board>(null!);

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
      {team.logo && <img src={team.logo} alt="" draggable={false} className="h-5 w-5 shrink-0 object-contain rounded-full" />}
      <span className="truncate uppercase">{team.name}</span>
    </span>
  );
}

const slotClass = "flex h-[33px] w-[190px] shrink-0 items-center rounded-md border bg-[#141414] px-3 text-left text-[12px] text-white select-none touch-manipulation [-webkit-touch-callout:none]";

// Only first-round places can be dragged or dropped on; every slot can be clicked to advance
function Slot({ node, parentId }: { node: Node; parentId: string }) {
  const { teamAt, advance, selected, select } = useContext(BoardContext);
  const team = teamAt(node);
  const place = node.index;
  const id = place === undefined ? node.id : `place-${place}`;
  const drag = useDraggable({ id, disabled: place === undefined || !team, data: { teamId: team?.id, from: place } });
  const drop = useDroppable({ id, disabled: place === undefined, data: { to: place } });
  const active = drop.isOver || (place !== undefined && place === selected);

  return (
    <button
      type="button"
      ref={(el) => {
        drag.setNodeRef(el);
        drop.setNodeRef(el);
      }}
      {...drag.listeners}
      onClick={() => {
        if (team) advance(parentId, team.id);
        else if (place !== undefined) select(place);
      }}
      className={`${slotClass} ${active ? "border-[var(--primary)]" : "border-[#18191B]"} ${drag.isDragging ? "opacity-40" : ""}`}>
      <TeamName team={team} />
    </button>
  );
}

function TrayTeam({ team, onClick }: { team: Team; onClick: () => void }) {
  const { setNodeRef, listeners } = useDraggable({ id: `team-${team.id}`, data: { teamId: team.id } });
  return (
    <button type="button" ref={setNodeRef} {...listeners} onClick={onClick} className={`${slotClass} !w-auto border-[#333]`}>
      <TeamName team={team} />
    </button>
  );
}

// Teams that have not been placed yet. Drop a team here to take it out of the bracket
function Tray({ children }: { children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: "tray", data: { to: null } });
  return (
    <div ref={setNodeRef} className={`mb-4 flex min-h-[52px] flex-wrap items-center gap-2 rounded-lg border border-dashed p-2 ${isOver ? "border-[var(--primary)]" : "border-[#333]"}`}>
      {children}
    </div>
  );
}

const Line = () => <span className="h-px w-[18px] shrink-0 bg-[#6B6B6B]" />;

const spacing = (node: Node) => (!node.children ? "py-2.5" : node.children.every((c) => !c.children) ? "py-1.5" : "");

function Branch({ node, parentId, side }: { node: Node; parentId: string; side: "left" | "right" }) {
  const right = side === "right";
  const dir = right ? "flex-row-reverse" : "flex-row";
  const slot = <Slot node={node} parentId={parentId} />;

  if (!node.children) return slot;

  return (
    <div className={`flex items-center ${dir}`}>
      <div className="flex flex-col">
        {node.children.map((child, i) => (
          <div key={child.id} className={`relative flex items-center justify-end ${spacing(child)} ${dir}`}>
            <Branch node={child} parentId={node.id} side={side} />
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
  // Removed teams leave their place empty
  const order = Array.from({ length: size }, (_, i) => {
    const id = saved ? saved.order[i] : teams[i]?.id;
    return id && byId.has(id) ? id : null;
  });
  const picks = saved?.picks ?? {};
  const unplaced = teams.filter((t) => !order.includes(t.id));

  const root = useMemo(() => buildBracket(Array.from({ length: size }, (_, i) => i)), [size]);
  const [selected, setSelected] = useState<number | null>(null);
  const [dragging, setDragging] = useState<Team>();
  // A short press-and-hold drags on touch screens, so tapping and scrolling still work
  const sensors = useSensors(useSensor(MouseSensor, { activationConstraint: { distance: 6 } }), useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }));

  const save = (bracket: Bracket) =>
    updateDoc(doc(db, "tournaments", tournament.id), { bracket }).catch((error) => {
      console.error(error);
      toast.error("Failed to save bracket");
    });

  // Moving onto a taken place swaps the two teams
  const move = (teamId: string, to: number | null) => {
    const next = [...order];
    const from = next.indexOf(teamId);
    if (from !== -1) next[from] = to === null ? null : next[to];
    if (to !== null) next[to] = teamId;
    setSelected(null);
    save({ order: next, picks });
  };

  // A pick only counts while that team can still reach the match
  const teamAt = (node: Node): Team | undefined => {
    if (!node.children) return byId.get(order[node.index!] ?? "");
    return node.children.map(teamAt).find((t) => t && t.id === picks[node.id]);
  };

  // Clicking the same winner again undoes it
  const advance = (matchId: string, teamId: string) => {
    const next = { ...picks };
    if (next[matchId] === teamId) delete next[matchId];
    else next[matchId] = teamId;
    save({ order, picks: next });
  };

  const [left, right] = root.children!;
  const champion = teamAt(root);

  return (
    <BoardContext.Provider value={{ teamAt, advance, selected, select: setSelected }}>
      <DndContext
        id="bracket"
        sensors={sensors}
        onDragStart={({ active }) => setDragging(byId.get(active.data.current?.teamId))}
        onDragCancel={() => setDragging(undefined)}
        onDragEnd={({ active, over }) => {
          setDragging(undefined);
          if (over) move(active.data.current!.teamId, over.data.current!.to);
        }}>
        <div className="p-4">
          <p className="mb-2 text-[12px] text-[var(--muted)]">{selected === null ? "Drag to place or swap teams. Click a team to advance it." : "Now pick a team below for that place."}</p>
          <Tray>
            {unplaced.length === 0 && <span className="text-[12px] text-[var(--muted)]">All teams placed. Drop one here to remove it.</span>}
            {unplaced.map((team) => (
              <TrayTeam key={team.id} team={team} onClick={() => selected !== null && move(team.id, selected)} />
            ))}
          </Tray>
          <div className="overflow-x-auto">
            <div className="mx-auto flex w-max items-center">
              <Branch node={left} parentId={root.id} side="left" />
              <Line />
              <div className="relative flex h-[33px] w-[190px] items-center justify-center rounded-md bg-[#1f1f1f] text-[12px] font-semibold text-white">
                {champion && <span className="absolute bottom-full mb-2 text-3xl">🏆</span>}
                {champion ? <TeamName team={champion} /> : "Finals"}
              </div>
              <Line />
              <Branch node={right} parentId={root.id} side="right" />
            </div>
          </div>
        </div>
        <DragOverlay>
          {dragging && (
            <div className={`${slotClass} border-[var(--primary)]`}>
              <TeamName team={dragging} />
            </div>
          )}
        </DragOverlay>
      </DndContext>
    </BoardContext.Provider>
  );
}

const goalDiff = (t: Team) => (t.goalsFor ?? 0) - (t.goalsAgainst ?? 0);

type Stat = "played" | "won" | "drawn" | "lost" | "points";

const COLUMNS: { label: string; name: string; stat: Stat }[] = [
  { label: "P", name: "Played", stat: "played" },
  { label: "W", name: "Wins", stat: "won" },
  { label: "D", name: "Draws", stat: "drawn" },
  { label: "L", name: "Losses", stat: "lost" },
  { label: "Pts", name: "Points", stat: "points" },
];

// A win, draw or loss also updates played and points
const applyChange = (team: Team, stat: Stat, step: number): Team => {
  const value = team[stat] ?? 0;
  if (value + step < 0) return team;

  const next = { ...team, [stat]: value + step };
  if (stat === "won" || stat === "drawn" || stat === "lost") {
    const worth = stat === "won" ? 3 : stat === "drawn" ? 1 : 0;
    next.played = Math.max(0, (team.played ?? 0) + step);
    next.points = Math.max(0, (team.points ?? 0) + step * worth);
  }
  return next;
};

// Reads the latest teams before saving, so fast taps all count
const changeStat = (tournamentId: string, teamId: string, stat: Stat, step: number) => {
  const ref = doc(db, "tournaments", tournamentId);

  return runTransaction(db, async (transaction) => {
    const snap = await transaction.get(ref);
    const teams = (snap.data()?.teams ?? []) as Team[];
    transaction.update(ref, { teams: teams.map((t) => (t.id === teamId ? applyChange(t, stat, step) : t)) });
  }).catch((error) => {
    console.error(error);
    toast.error("Failed to update table");
  });
};

const stepClass = "h-8 w-8 rounded-md border border-[#333] text-[16px] text-white hover:border-[var(--primary)] disabled:opacity-30";

function TeamTable({ tournamentId, title, teams }: { tournamentId: string; title: string; teams: Team[] }) {
  const [editing, setEditing] = useState<string | null>(null);

  return (
    <table className="w-full rounded-xl bg-[#141414] text-[12px] text-white">
      <thead className="text-[var(--muted)]">
        <tr>
          <th className="p-3 text-left font-normal">{title}</th>
          {COLUMNS.map(({ label }) => (
            <th key={label} className="w-7 font-normal">
              {label}
            </th>
          ))}
          <th className="w-12" />
        </tr>
      </thead>
      <tbody>
        {[...teams]
          .sort((a, b) => (b.points ?? 0) - (a.points ?? 0) || goalDiff(b) - goalDiff(a))
          .map((team) => (
            <React.Fragment key={team.id}>
              <tr className="border-t border-[#222] text-center">
                <td className="max-w-0 p-3 text-left">
                  <TeamName team={team} />
                </td>
                {COLUMNS.map(({ stat }) => (
                  <td key={stat}>{team[stat] ?? 0}</td>
                ))}
                <td>
                  <button type="button" onClick={() => setEditing(editing === team.id ? null : team.id)} className="px-2 py-1 text-[var(--primary)]">
                    {editing === team.id ? "Done" : "Edit"}
                  </button>
                </td>
              </tr>
              {editing === team.id && (
                <tr>
                  <td colSpan={COLUMNS.length + 2} className="p-3">
                    <div className="flex flex-col gap-2">
                      {COLUMNS.map(({ name, stat }) => (
                        <div key={stat} className="flex items-center justify-between">
                          <span>{name}</span>
                          <div className="flex items-center gap-3">
                            <button type="button" aria-label={`Remove from ${name}`} disabled={!team[stat]} onClick={() => changeStat(tournamentId, team.id, stat, -1)} className={stepClass}>
                              −
                            </button>
                            <span className="w-6 text-center">{team[stat] ?? 0}</span>
                            <button type="button" aria-label={`Add to ${name}`} onClick={() => changeStat(tournamentId, team.id, stat, 1)} className={stepClass}>
                              +
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
      </tbody>
    </table>
  );
}

const NO_TEAMS: Team[] = [];

function AdminTournamentFormat({ tournament }: { tournament: Tournament }) {
  const teams = tournament.teams ?? NO_TEAMS;

  const format = tournament.settings?.format ?? "knockout";
  const size = Math.max(tournament.settings?.numberOfTeams ?? 0, teams.length);

  if (format === "knockout" ? size < 2 : teams.length < 2) {
    return <p className="p-4 text-[14px] text-[var(--muted)]">Add at least 2 teams to see the format.</p>;
  }

  switch (format) {
    case "knockout":
      return <Knockout key={tournament.id} tournament={tournament} size={size} />;
    case "league":
      return (
        <div className="p-4">
          <TeamTable tournamentId={tournament.id} title="Team" teams={teams} />
        </div>
      );
    case "group": {
      const count = Math.ceil(teams.length / 4);
      return (
        <div className="flex flex-col gap-3 p-4">
          {Array.from({ length: count }, (_, g) => (
            <TeamTable key={g} tournamentId={tournament.id} title={`Group ${String.fromCharCode(65 + g)}`} teams={teams.filter((_, i) => i % count === g)} />
          ))}
        </div>
      );
    }
    default:
      return <p className="p-4 text-[14px] text-[var(--muted)]">Custom formats aren’t set up yet.</p>;
  }
}

export default AdminTournamentFormat;
