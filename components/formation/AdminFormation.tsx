"use client";

import React, { useEffect, useRef, useState } from "react";
import type { Team } from "@/utils/logics/useteaminfo";
import { DEFAULT_FORMATION, FORMATIONS, cleanLineup, getName, useFormation, type Formation } from "@/utils/logics/useFormation";
import FormationPitch, { Avatar, EmptySlot, PitchPlayer } from "@/components/formation/FormationPitch";
import Loader from "@/components/ui/Loader";
import NoFormation from "../ui/emptycomponents/NoFormation";

type DragState = { playerId: string; fromKey: string | null; x: number; y: number };

const sameFormation = (a: Formation, b: Formation) => a.name === b.name && Object.keys(a.lineup).length === Object.keys(b.lineup).length && Object.entries(a.lineup).every(([k, v]) => b.lineup[k] === v);

function AdminFormation({ team }: { team: Team }) {
  const { players, saved, loading, failed, saveFormation } = useFormation(team.id);

  // null = no unsaved edits, so the screen follows what's in the database
  const [draft, setDraft] = useState<Formation | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    setDraft(null);
    setSaveError("");
  }, [team.id]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setOpen(false);
    };
    const handleKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  useEffect(() => () => cleanupRef.current?.(), []);

  const source = draft ?? saved ?? DEFAULT_FORMATION;
  const formation = source.name;
  const lineup = cleanLineup(formation, source.lineup || {}, players);
  const current: Formation = { name: formation, lineup };
  const baseline = saved ? { name: saved.name, lineup: cleanLineup(saved.name, saved.lineup || {}, players) } : DEFAULT_FORMATION;
  const dirty = draft !== null && !sameFormation(current, baseline);

  const placed = new Set(Object.values(lineup));
  const bench = players.filter((p) => !placed.has(p.id!));

  const changeFormation = (name: string) => {
    setDraft({ name, lineup: cleanLineup(name, lineup, players) });
  };

  const movePlayer = (playerId: string, fromKey: string | null, target: string) => {
    setDraft((prev) => {
      const base = prev ?? current;
      const next = { ...base.lineup };

      if (target === "bench") {
        if (fromKey) delete next[fromKey];
      } else {
        const occupant = next[target];
        if (occupant === playerId) return prev;
        if (fromKey) {
          if (occupant)
            next[fromKey] = occupant; // swap
          else delete next[fromKey];
        }
        next[target] = playerId;
      }
      return { name: base.name, lineup: next };
    });
  };

  const handleSave = async () => {
    const editing = draft;
    setSaving(true);
    setSaveError("");
    try {
      await saveFormation(current);
      // keep anything moved while the save was in flight
      setDraft((d) => (d === editing ? null : d));
    } catch (err) {
      console.error("Error saving formation:", err);
      setSaveError("Couldn't save the formation. Check your connection and permissions, then try again.");
    } finally {
      setSaving(false);
    }
  };

  const hitTest = (x: number, y: number): string | null => {
    const el = document.elementFromPoint(x, y);
    const slot = el?.closest("[data-slot]");
    if (slot) return slot.getAttribute("data-slot");
    return el?.closest("[data-bench]") ? "bench" : null;
  };

  /* mouse drags immediately; touch needs press and hold so the bench can still scroll */
  const startPress = (e: React.PointerEvent, playerId: string, fromKey: string | null) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    cleanupRef.current?.();

    const startX = e.clientX;
    const startY = e.clientY;
    const isTouch = e.pointerType !== "mouse";
    let active = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const activate = (x: number, y: number) => {
      active = true;
      document.body.style.userSelect = "none";
      setDrag({ playerId, fromKey, x, y });
    };
    const blockScroll = (ev: TouchEvent) => {
      if (active) ev.preventDefault();
    };
    const cleanup = () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      window.removeEventListener("touchmove", blockScroll);
      document.body.style.userSelect = "";
      cleanupRef.current = null;
    };
    const onMove = (ev: PointerEvent) => {
      if (!active) {
        const distance = Math.hypot(ev.clientX - startX, ev.clientY - startY);
        if (isTouch) {
          if (distance > 8) cleanup(); // scrolling, not dragging
        } else if (distance > 4) activate(ev.clientX, ev.clientY);
        return;
      }
      setDrag((d) => (d ? { ...d, x: ev.clientX, y: ev.clientY } : d));
      setHover(hitTest(ev.clientX, ev.clientY));
    };
    const onUp = (ev: PointerEvent) => {
      const wasActive = active;
      cleanup();
      if (!wasActive) return;
      const target = hitTest(ev.clientX, ev.clientY);
      if (target) movePlayer(playerId, fromKey, target);
      setDrag(null);
      setHover(null);
    };
    const onCancel = () => {
      cleanup();
      setDrag(null);
      setHover(null);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    window.addEventListener("touchmove", blockScroll, { passive: false });
    cleanupRef.current = cleanup;

    if (isTouch) timer = setTimeout(() => activate(startX, startY), 220);
  };

  if (loading) return <Loader />;
  if (failed || players.length === 0)
    return (
      <>
        <NoFormation />
        No player yet.
      </>
    );

  const draggedPlayer = drag ? players.find((p) => p.id === drag.playerId) : null;
  const dragProps = "select-none cursor-grab active:cursor-grabbing [-webkit-touch-callout:none]";

  return (
    <div className="flex flex-col gap-4 w-full pb-10">
      <div ref={dropdownRef} className="relative rounded-xl border border-[#18191B] bg-[#141414]">
        <button type="button" onClick={() => setOpen((o) => !o)} aria-haspopup="listbox" aria-expanded={open} className="flex w-full items-center justify-between px-4 py-4 text-[14px]">
          <span className="text-[var(--muted)]">Formation</span>
          <span className="flex items-center gap-3 text-white">
            <span className="rounded-full bg-[#FFFFFF0D] px-2 py-0.5 text-[12px] text-[var(--muted)]">{placed.size}/11</span>
            {formation}
            <svg width="8" height="12" viewBox="0 0 8 12" fill="none" className={`transition-transform duration-200 ${open ? "rotate-90" : ""}`}>
              <path d="M1.5 1L6.5 6L1.5 11" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" stroke="#B5B5B5" />
            </svg>
          </span>
        </button>

        {open && (
          <ul role="listbox" className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-[#18191B] bg-[#141414] shadow-lg">
            {FORMATIONS.map((option) => (
              <li key={option} role="option" aria-selected={formation === option}>
                <button
                  type="button"
                  onClick={() => {
                    changeFormation(option);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between px-4 py-3 text-[14px] hover:bg-[#FFFFFF0D] ${formation === option ? "text-white" : "text-[var(--muted)]"}`}>
                  {option}
                  {formation === option && <span>✓</span>}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <FormationPitch
        formation={formation}
        renderSlot={(key, role) => {
          const player = players.find((p) => p.id === lineup[key]);
          return (
            <div data-slot={key} className={`flex w-16 flex-col items-center gap-1 rounded-lg py-1 text-center transition-colors ${hover === key && drag ? "bg-white/20" : ""}`}>
              {player ? (
                <div onPointerDown={(e) => startPress(e, player.id!, key)} onContextMenu={(e) => e.preventDefault()} className={`flex w-full flex-col items-center gap-1 ${dragProps} ${drag?.playerId === player.id ? "opacity-30" : ""}`}>
                  <PitchPlayer player={player} />
                </div>
              ) : (
                <EmptySlot role={role} />
              )}
            </div>
          );
        }}
      />

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <p className="text-[var(--muted)] text-[14px] uppercase">Substitutes</p>
          <span className="text-[12px] text-[var(--muted)]">Press and drag a player onto the pitch</span>
        </div>
        <div data-bench className={`flex min-h-[112px] gap-2 overflow-x-auto rounded-xl p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${hover === "bench" && drag ? "bg-white/10" : ""}`}>
          {bench.length === 0 && <div className="flex w-full items-center justify-center rounded-xl border border-dashed border-[#18191B] text-[13px] text-[var(--muted)]">Everyone is on the pitch</div>}
          {bench.map((player) => (
            <div
              key={player.id}
              onPointerDown={(e) => startPress(e, player.id!, null)}
              onContextMenu={(e) => e.preventDefault()}
              className={`flex w-24 shrink-0 flex-col items-center gap-2 rounded-xl border border-[#18191B] bg-[#141414] px-2 py-4 ${dragProps} ${drag?.playerId === player.id ? "opacity-30" : ""}`}>
              <Avatar player={player} className="h-10 w-10" />
              <span className="w-full truncate text-center text-[12px] text-white">{getName(player)}</span>
            </div>
          ))}
        </div>
      </section>

      {saveError && (
        <p role="alert" className="text-[13px] text-red-400">
          {saveError}
        </p>
      )}

      <div className="flex gap-2">
        {dirty && (
          <button type="button" onClick={() => setDraft(null)} disabled={saving} className="rounded-xl border border-[#18191B] bg-[#141414] px-4 py-4 text-[14px] text-white disabled:opacity-50">
            Discard
          </button>
        )}
        <button type="button" onClick={handleSave} disabled={saving || (!dirty && !!saved)} className="flex-1 rounded-xl bg-[var(--primary)] py-4 text-[14px] text-white disabled:opacity-50">
          {saving ? "Saving..." : !dirty && saved ? "Saved" : "Save formation"}
        </button>
      </div>

      {drag && draggedPlayer && (
        <div className="pointer-events-none fixed z-50 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1" style={{ left: drag.x, top: drag.y }}>
          <Avatar player={draggedPlayer} className="h-12 w-12 ring-2 ring-white shadow-xl" />
          <span className="rounded-full bg-black/70 px-2 py-0.5 text-[11px] text-white">{getName(draggedPlayer)}</span>
        </div>
      )}
    </div>
  );
}

export default AdminFormation;
