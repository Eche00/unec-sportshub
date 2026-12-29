"use client";

import { useEffect, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import { doc, getDoc, updateDoc, runTransaction, arrayUnion, increment, Timestamp } from "firebase/firestore";
import toast from "react-hot-toast";
import { db } from "@/lib/firebase";
import type { Matches, MatchEvent } from "./useMatchesInfo";
import type { TopScorer } from "../tournaments/useTournamentInfo";

type UseUpdateMatchParams = { match: Matches | null; setMatch: Dispatch<SetStateAction<Matches | null>>; currentMatch?: Matches; setLoading: Dispatch<SetStateAction<boolean>>; onClose?: () => void };

// an event that is still being filled in through the popups
type EventDraft = Omit<MatchEvent, "id">;

//  TOURNAMENT STATS (saved in the tournament's topScorers list)

type StatChange = { id: string; playerName: string; teamId: string; teamName: string; stat: "goals" | "assists" | "yellowCards" | "redCards" };

// which players gain what from one match event
const statsFromEvent = (event: MatchEvent, match: Matches) => {
  const changes: StatChange[] = [];
  if (!event.team) return changes;

  const teamId = (event.team === "A" ? match.teamAId : match.teamBId) ?? "";
  const teamName = event.team === "A" ? match.teamA : match.teamB;

  const add = (id: string | undefined, playerName: string | undefined, stat: StatChange["stat"]) => {
    if (id && playerName) changes.push({ id, playerName, teamId, teamName, stat });
  };

  // own goals count for the score, not for the player
  if (event.type === "goal" && event.goalType !== "owngoal") {
    add(event.playerId, event.player, "goals");
    add(event.assistId, event.assist, "assists");
  }
  if (event.type === "yellow") add(event.playerId, event.player, "yellowCards");
  if (event.type === "red") add(event.playerId, event.player, "redCards");

  return changes;
};

// step is 1 to add, -1 to undo
const applyStats = (current: TopScorer[], changes: StatChange[], step: 1 | -1) =>
  changes.reduce((list, { stat, ...player }) => {
    const found = list.find((p) => p.id === player.id);
    const entry: TopScorer = found ?? { ...player, goals: 0, assists: 0, yellowCards: 0, redCards: 0 };
    const updated = { ...entry, [stat]: Math.max(0, (entry[stat] ?? 0) + step) };

    return found ? list.map((p) => (p.id === player.id ? updated : p)) : [...list, updated];
  }, current);

const addTournamentStats = async (tournamentId: string, changes: StatChange[]) => {
  const ref = doc(db, "tournaments", tournamentId);

  await runTransaction(db, async (transaction) => {
    const snap = await transaction.get(ref);
    if (!snap.exists()) return;

    transaction.update(ref, { topScorers: applyStats(snap.data().topScorers ?? [], changes, 1) });
  });
};

//  PLAYER PROFILE STATS (saved in players/{id}.statistics)

// countedInProfile marks events that were added to profiles, so undo only takes those back
type CountedEvent = MatchEvent & { countedInProfile?: boolean };

const statFields = { goals: "goalsScored", assists: "assists", yellowCards: "yellowCards", redCards: "redCards" } as const;

const playerUpdate = ({ stat }: StatChange, step: 1 | -1) => ({ [`statistics.${statFields[stat]}`]: increment(step) });

const useUpdateMatch = ({ match, setMatch, currentMatch, setLoading, onClose }: UseUpdateMatchParams) => {
  const [timerNow, setTimerNow] = useState(Date.now());
  const [events, setEvents] = useState<MatchEvent[]>([]);
  const [newEvent, setNewEvent] = useState<Partial<MatchEvent>>({ type: "commentary" });
  const [draft, setDraft] = useState<EventDraft | null>(null);

  useEffect(() => {
    const interval = setInterval(() => setTimerNow(Date.now()), 1000);

    return () => clearInterval(interval);
  }, []);

  // newest event first
  useEffect(() => {
    setEvents([...(match?.events || [])].sort((a, b) => Number(b.id) - Number(a.id)));
  }, [match?.events]);

  //  TIMER

  const getElapsedSeconds = (target: Matches) => {
    const stored = target.elapsedSeconds ?? 0;
    const startedAt: number | undefined = target.timerStartedAt?.toMillis?.() ?? target.timerStartedAt;

    if (target.status !== "live" || !startedAt) return stored;

    return stored + Math.max(0, Math.floor((timerNow - startedAt) / 1000));
  };

  const activeMatch = match || currentMatch;
  const matchElapsedSeconds = activeMatch ? getElapsedSeconds(activeMatch) : 0;

  const getMatchTime = (target: Matches) => {
    const total = getElapsedSeconds(target);

    return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
  };

  //  SAVE TO FIRESTORE

  const handleUpdateMatch = async (id: string, data: Partial<Matches>, successMessage = "Match updated successfully", errorMessage = "Failed to update match") => {
    try {
      setLoading(true);

      const cleanedData = Object.fromEntries(Object.entries(data).filter(([_, value]) => value !== undefined));

      await updateDoc(doc(db, "matches", id), cleanedData);

      toast.success(successMessage);
      return true;
    } catch (error) {
      console.error(error);

      toast.error(errorMessage);
      return false;
    } finally {
      setLoading(false);
    }
  };

  //  START, HALFTIME, SECOND HALF, END

  // saves the change, then shows it on screen straight away
  const changeStatus = async (id: string, data: Partial<Matches>, successMessage: string, errorMessage: string) => {
    const saved = await handleUpdateMatch(id, data, successMessage, errorMessage);

    if (saved) setMatch((prev) => (prev?.id === id ? { ...prev, ...data } : prev));
  };

  // stops the clock, using the time of the match with this id (not just the one on screen)
  const stopClock = async (id: string, data: Partial<Matches>, successMessage: string, errorMessage: string) => {
    let target = activeMatch?.id === id ? activeMatch : null;

    if (!target) {
      try {
        const snap = await getDoc(doc(db, "matches", id));
        if (snap.exists()) target = { ...(snap.data() as Omit<Matches, "id">), id };
      } catch (error) {
        console.error(error);
      }
    }

    // without the match we'd save the wrong time, so change nothing
    if (!target) {
      toast.error(errorMessage);
      return;
    }

    await changeStatus(id, { ...data, timerStartedAt: null, elapsedSeconds: getElapsedSeconds(target) }, successMessage, errorMessage);
  };

  const startMatch = (id: string) => changeStatus(id, { status: "live", isLive: true, isHalftime: false, currentHalf: 1, timerStartedAt: Timestamp.now(), elapsedSeconds: 0 }, "Match started", "Failed to start match");

  const pauseMatch = (id: string) => stopClock(id, { status: "halftime", isLive: false, isHalftime: true }, "Halftime", "Failed to pause match");

  // elapsedSeconds is left alone, so the clock carries on from half time
  const continueMatch = (id: string) => changeStatus(id, { status: "live", isLive: true, isHalftime: false, currentHalf: 2, timerStartedAt: Timestamp.now() }, "Second half started", "Failed to start second half");

  const endMatch = (id: string) => stopClock(id, { status: "finished", isLive: false, isHalftime: false }, "Match ended", "Failed to end match");

  // same actions for the match on screen (kept so existing components still work)
  const handleStartMatch = async () => {
    if (match) await startMatch(match.id);
  };
  const handleHalftime = async () => {
    if (match) await pauseMatch(match.id);
  };
  const handleContinueMatch = async () => {
    if (match) await continueMatch(match.id);
  };
  const handleEndMatch = async () => {
    if (match) await endMatch(match.id);
  };

  //  EDIT THE MATCH

  // changes local state only; handleManageMatch saves it
  const handleManageChange = <K extends keyof Matches>(field: K, value: Matches[K]) => {
    setMatch((prev) => (prev ? { ...prev, [field]: value } : prev));
  };

  const handleManageMatch = async (e?: React.FormEvent | React.MouseEvent) => {
    e?.preventDefault();

    if (!match) return;

    const { scoreA, scoreB, status, currentHalf, isHalftime, isLive, formationA, formationB } = match;

    await handleUpdateMatch(match.id, { scoreA, scoreB, status, currentHalf, isHalftime, isLive, formationA, formationB, events: match.events || [] });

    onClose?.();
  };

  //  EVENTS

  // football minutes start at 1
  const currentMinute = () => Math.floor(matchElapsedSeconds / 60) + 1;

  // the one place an event is saved; a goal also adds to that side's score
  const recordEvent = (details: EventDraft) => {
    if (!match) return false;

    if (details.type !== "commentary" && match.status !== "live" && match.status !== "halftime") {
      toast.error("Start the match first");
      return false;
    }

    // Firestore rejects undefined values
    const event = { ...Object.fromEntries(Object.entries(details).filter(([_, value]) => value !== undefined)), id: Date.now().toString(), countedInProfile: true } as CountedEvent;
    const score = event.type === "goal" && event.team ? { [`score${event.team}`]: increment(1) } : {};

    // not awaited, so the screen doesn't wait on a slow network
    updateDoc(doc(db, "matches", match.id), { events: arrayUnion(event), ...score }).catch((error) => {
      console.error(error);
      toast.error("Failed to save event");
    });

    const changes = statsFromEvent(event, match);

    changes.forEach((change) => {
      updateDoc(doc(db, "players", change.id), playerUpdate(change, 1)).catch((error) => {
        console.error(error);
        toast.error(`Failed to update ${change.playerName}'s stats`);
      });
    });

    if (match.tournamentId && changes.length) {
      addTournamentStats(match.tournamentId, changes).catch((error) => {
        console.error(error);
        toast.error("Failed to update tournament stats");
      });
    }

    return true;
  };

  // goal, card or sub: call when a side is clicked, so the time is taken then
  const beginEvent = (type: "goal" | "yellow" | "sub", team: "A" | "B") => setDraft({ type, team, minute: currentMinute() });

  // call after each popup choice (goal type, player, red card...)
  const updateDraft = (details: Partial<EventDraft>) => setDraft((prev) => (prev ? { ...prev, ...details } : prev));

  const cancelEvent = () => setDraft(null);

  // call on the last choice, passing that choice in
  const saveDraft = (lastChoice: Partial<EventDraft> = {}) => {
    if (!draft) return false;

    const event = { ...draft, ...lastChoice };

    if (!event.player || (event.type === "goal" && !event.goalType) || (event.type === "sub" && !event.playerIn)) {
      toast.error("Please complete the selection");
      return false;
    }

    // an own goal has no assist
    if (event.goalType === "owngoal") {
      delete event.assist;
      delete event.assistId;
    }

    const saved = recordEvent(event);
    if (saved) setDraft(null);
    return saved;
  };

  // corner, goal kick and offside save on one click
  const addTeamEvent = (type: "corner" | "goalkick" | "offside", team: "A" | "B") => recordEvent({ type, team, minute: currentMinute() });

  const addCommentary = (text: string) => {
    if (!text.trim()) return false;

    return recordEvent({ type: "commentary", text: text.trim(), minute: match?.status === "upcoming" ? undefined : currentMinute() });
  };

  // removes the event, and takes back the score, tournament and player stats
  const undoEvent = async (eventId: string) => {
    if (!match) return;

    try {
      const ref = doc(db, "matches", match.id);

      await runTransaction(db, async (transaction) => {
        const list: CountedEvent[] = (await transaction.get(ref)).data()?.events || [];
        const event = list.find((item) => item.id === eventId);

        if (!event) return; // already undone

        const changes = statsFromEvent(event, match);
        const tournamentRef = match.tournamentId && changes.length ? doc(db, "tournaments", match.tournamentId) : null;
        // every read has to happen before the first write
        const tournament = tournamentRef ? await transaction.get(tournamentRef) : null;
        const players = event.countedInProfile ? await Promise.all(changes.map(async (change) => ({ change, snap: await transaction.get(doc(db, "players", change.id)) }))) : [];

        const score = event.type === "goal" && event.team ? { [`score${event.team}`]: increment(-1) } : {};
        transaction.update(ref, { events: list.filter((item) => item.id !== eventId), ...score });

        if (tournamentRef && tournament?.exists()) {
          transaction.update(tournamentRef, { topScorers: applyStats(tournament.data().topScorers ?? [], changes, -1) });
        }

        players.forEach(({ change, snap }) => {
          if (snap.exists()) transaction.update(snap.ref, playerUpdate(change, -1));
        });
      });
    } catch (error) {
      console.error(error);
      toast.error("Failed to undo");
    }
  };

  // for any component still using newEvent
  const addEvent = async () => {
    const { type, minute, team } = newEvent;
    const player = newEvent.player?.trim();

    if (!type) return;

    if (type === "commentary") {
      if (addCommentary(newEvent.text || "")) setNewEvent({ type: "commentary" });
    } else if (minute !== undefined && !Number.isNaN(minute) && team && player) {
      if (recordEvent({ type, minute, team, player })) setNewEvent({ type: "commentary" });
    }
  };

  return {
    matchElapsedSeconds,
    getMatchTime,
    events,
    setEvents,
    newEvent,
    setNewEvent,
    addEvent,
    draft,
    beginEvent,
    updateDraft,
    saveDraft,
    cancelEvent,
    addTeamEvent,
    addCommentary,
    undoEvent,
    handleManageChange,
    handleManageMatch,
    handleUpdateMatch,
    startMatch,
    pauseMatch,
    continueMatch,
    endMatch,
    handleStartMatch,
    handleHalftime,
    handleContinueMatch,
    handleEndMatch,
  };
};

export default useUpdateMatch;
