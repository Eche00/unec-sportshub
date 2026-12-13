"use client";

import { useEffect, useMemo, useState } from "react";
import type { Dispatch, SetStateAction } from "react";

import { doc, updateDoc, Timestamp } from "firebase/firestore";

import toast from "react-hot-toast";

import { db } from "@/lib/firebase";
import { Matches, MatchEvent } from "./useMatchesInfo";
// type-only import, so there is no runtime circular dependency
// import type { Matches, MatchEvent } from "./useMatchesInfo";

type UseUpdateMatchParams = { match: Matches | null; setMatch: Dispatch<SetStateAction<Matches | null>>; currentMatch?: Matches; setLoading: Dispatch<SetStateAction<boolean>>; onClose?: () => void };

const useUpdateMatch = ({ match, setMatch, currentMatch, setLoading, onClose }: UseUpdateMatchParams) => {
  //  STATES

  const [timerNow, setTimerNow] = useState(Date.now());

  const [events, setEvents] = useState<MatchEvent[]>([]);

  const [newEvent, setNewEvent] = useState<Partial<MatchEvent>>({ type: "commentary" });

  //  TIMER TICK

  useEffect(() => {
    const interval = setInterval(() => {
      setTimerNow(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  //  SYNC EVENTS

  useEffect(() => {
    if (currentMatch) {
      setEvents(currentMatch.events || []);
    }
  }, [currentMatch]);

  //  MATCH TIME

  const getElapsedSeconds = (activeMatch: Matches) => {
    const storedElapsed = activeMatch.elapsedSeconds ?? 0;

    if (activeMatch.status !== "live" || !activeMatch.timerStartedAt) {
      return storedElapsed;
    }

    let startedAt = 0;

    if (activeMatch.timerStartedAt?.toMillis) {
      startedAt = activeMatch.timerStartedAt.toMillis();
    } else if (typeof activeMatch.timerStartedAt === "number") {
      startedAt = activeMatch.timerStartedAt;
    }

    if (!startedAt) {
      return storedElapsed;
    }

    const runningSeconds = Math.max(0, Math.floor((timerNow - startedAt) / 1000));

    return storedElapsed + runningSeconds;
  };

  const matchElapsedSeconds = useMemo(() => {
    const activeMatch = match || currentMatch;

    return activeMatch ? getElapsedSeconds(activeMatch) : 0;
  }, [match, currentMatch, timerNow]);

  const getMatchTime = (match: Matches) => {
    const totalSeconds = getElapsedSeconds(match);

    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  };

  //  UPDATE FIELD (local only)

  const handleManageChange = <K extends keyof Matches>(field: K, value: Matches[K]) => {
    setMatch((prev) => {
      if (!prev) return prev;

      return { ...prev, [field]: value };
    });
  };

  //  UPDATE MATCH

  const handleUpdateMatch = async (id: string, matchData: Partial<Matches>) => {
    try {
      setLoading(true);

      const ref = doc(db, "matches", id);

      const cleanedData = Object.fromEntries(Object.entries(matchData).filter(([_, value]) => value !== undefined));

      await updateDoc(ref, cleanedData);

      toast.success("Match updated successfully");
    } catch (error) {
      console.error(error);

      toast.error("Failed to update match");
    } finally {
      setLoading(false);
    }
  };

  //  SAVE MANAGED MATCH

  const handleManageMatch = async (e?: React.FormEvent | React.MouseEvent) => {
    e?.preventDefault();

    if (!match) return;

    await handleUpdateMatch(match.id, {
      scoreA: match.scoreA,
      scoreB: match.scoreB,
      status: match.status,
      currentHalf: match.currentHalf,
      isHalftime: match.isHalftime,
      isLive: match.isLive,
      events: match.events || [],

      formationA: match.formationA,
      formationB: match.formationB,
    });

    if (onClose) {
      onClose();
    }
  };

  //  ADD EVENT

  const addEvent = async () => {
    if (!newEvent.type || !match) return;

    // VALIDATION

    // COMMENTARY
    if (newEvent.type === "commentary" && !newEvent.text?.trim()) {
      return;
    }

    // GOAL / CARDS
    if (newEvent.type === "goal" || newEvent.type === "yellow" || newEvent.type === "red") {
      // Minute is required
      if (newEvent.minute === undefined || newEvent.minute === null || Number.isNaN(newEvent.minute)) {
        return;
      }

      // Team is required
      if (!newEvent.team) {
        return;
      }

      // Player is required
      if (!newEvent.player?.trim()) {
        return;
      }
    }

    // CREATE EVENT
    const event: MatchEvent = {
      id: Date.now().toString(),

      type: newEvent.type,
    };

    // NON-COMMENTARY FIELDS
    if (newEvent.type !== "commentary") {
      event.minute = newEvent.minute;

      event.team = newEvent.team;

      event.player = newEvent.player?.trim();
    }

    // COMMENTARY
    if (newEvent.type === "commentary") {
      event.text = newEvent.text!.trim();
    }

    // CREATE UPDATED MATCH
    const updatedMatch = { ...match };

    // AUTO SCORE
    if (event.type === "goal") {
      if (event.team === "A") {
        updatedMatch.scoreA += 1;
      }

      if (event.team === "B") {
        updatedMatch.scoreB += 1;
      }
    }

    // ADD EVENT
    const updatedEvents = [event, ...(match.events || [])];

    updatedMatch.events = updatedEvents;

    // UPDATE LOCAL STATE
    setMatch(updatedMatch);

    setEvents(updatedEvents);

    // RESET FORM
    setNewEvent({ type: "commentary" });

    // SAVE UPDATED MATCH TO FIRESTORE
    await handleUpdateMatch(updatedMatch.id, {
      scoreA: updatedMatch.scoreA,
      scoreB: updatedMatch.scoreB,
      status: updatedMatch.status,
      currentHalf: updatedMatch.currentHalf,
      isHalftime: updatedMatch.isHalftime,
      isLive: updatedMatch.isLive,
      events: updatedMatch.events || [],
    });
  };

  //  START MATCH

  const startMatch = async (id: string) => {
    try {
      setLoading(true);

      const ref = doc(db, "matches", id);

      const startedAt = Timestamp.now();

      await updateDoc(ref, { status: "live", isLive: true, currentHalf: 1, isHalftime: false, timerStartedAt: startedAt, elapsedSeconds: 0 });

      // Immediately update local state
      setMatch((prev) => (prev ? { ...prev, status: "live", isLive: true, currentHalf: 1, isHalftime: false, timerStartedAt: startedAt, elapsedSeconds: 0 } : prev));

      toast.success("Match started");
    } catch (error) {
      console.error(error);
      toast.error("Failed to start match");
    } finally {
      setLoading(false);
    }
  };

  //  HALFTIME

  const pauseMatch = async (id: string) => {
    try {
      setLoading(true);

      const ref = doc(db, "matches", id);

      const currentElapsed = matchElapsedSeconds;

      await updateDoc(ref, { status: "halftime", isLive: false, isHalftime: true, elapsedSeconds: currentElapsed, timerStartedAt: null });

      toast.success("Halftime");
    } catch (error) {
      console.error(error);
      toast.error("Failed to pause match");
    } finally {
      setLoading(false);
    }
  };

  //  CONTINUE MATCH

  const continueMatch = async (id: string) => {
    try {
      setLoading(true);

      const ref = doc(db, "matches", id);

      const startedAt = Timestamp.now();

      const storedElapsed = match?.elapsedSeconds ?? 0;

      await updateDoc(ref, { status: "live", isLive: true, currentHalf: 2, isHalftime: false, timerStartedAt: startedAt, elapsedSeconds: storedElapsed });

      setMatch((prev) => (prev ? { ...prev, status: "live", isLive: true, currentHalf: 2, isHalftime: false, timerStartedAt: startedAt, elapsedSeconds: storedElapsed } : prev));

      toast.success("Second half started");
    } catch (error) {
      console.error(error);
      toast.error("Failed to continue match");
    } finally {
      setLoading(false);
    }
  };

  //  END MATCH

  const endMatch = async (id: string) => {
    try {
      setLoading(true);

      const currentElapsed = matchElapsedSeconds;

      const ref = doc(db, "matches", id);

      await updateDoc(ref, { status: "finished", isLive: false, isHalftime: false, elapsedSeconds: currentElapsed, timerStartedAt: null });

      setMatch((prev) => (prev ? { ...prev, status: "finished", isLive: false, isHalftime: false, elapsedSeconds: currentElapsed, timerStartedAt: null } : prev));

      toast.success("Match ended");
    } catch (error) {
      console.error(error);
      toast.error("Failed to end match");
    } finally {
      setLoading(false);
    }
  };

  //  HANDLE START

  const handleStartMatch = async () => {
    if (!match) return;

    try {
      setLoading(true);

      const ref = doc(db, "matches", match.id);

      const now = Timestamp.now();

      await updateDoc(ref, { status: "live", isLive: true, isHalftime: false, currentHalf: match.currentHalf || 1, timerStartedAt: now });

      setMatch((prev) => (prev ? { ...prev, status: "live", isLive: true, isHalftime: false, currentHalf: prev.currentHalf || 1, timerStartedAt: now } : prev));

      toast.success("Match started");
    } catch (error) {
      console.error(error);
      toast.error("Failed to start match");
    } finally {
      setLoading(false);
    }
  };

  //  HANDLE HALFTIME

  const handleHalftime = async () => {
    if (!match) return;

    const currentElapsed = matchElapsedSeconds;

    try {
      setLoading(true);

      const ref = doc(db, "matches", match.id);

      await updateDoc(ref, { status: "halftime", isLive: false, isHalftime: true, elapsedSeconds: currentElapsed, timerStartedAt: null });

      setMatch((prev) => (prev ? { ...prev, status: "halftime", isLive: false, isHalftime: true, elapsedSeconds: currentElapsed, timerStartedAt: null } : prev));

      toast.success("Halftime");
    } catch (error) {
      console.error(error);
      toast.error("Failed to pause match");
    } finally {
      setLoading(false);
    }
  };

  //  HANDLE CONTINUE

  const handleContinueMatch = async () => {
    if (!match) return;

    try {
      setLoading(true);

      const ref = doc(db, "matches", match.id);

      const now = Timestamp.now();

      await updateDoc(ref, { status: "live", isLive: true, isHalftime: false, currentHalf: 2, timerStartedAt: now });

      setMatch((prev) => (prev ? { ...prev, status: "live", isLive: true, isHalftime: false, currentHalf: 2, timerStartedAt: now } : prev));

      toast.success("Second half started");
    } catch (error) {
      console.error(error);
      toast.error("Failed to start second half");
    } finally {
      setLoading(false);
    }
  };

  //  HANDLE END

  const handleEndMatch = async () => {
    if (!match) return;

    try {
      setLoading(true);

      const ref = doc(db, "matches", match.id);

      const finalElapsed = matchElapsedSeconds;

      await updateDoc(ref, { status: "finished", isLive: false, isHalftime: false, elapsedSeconds: finalElapsed, timerStartedAt: null });

      setMatch((prev) => (prev ? { ...prev, status: "finished", isLive: false, isHalftime: false, elapsedSeconds: finalElapsed, timerStartedAt: null } : prev));

      toast.success("Match ended");
    } catch (error) {
      console.error(error);
      toast.error("Failed to end match");
    } finally {
      setLoading(false);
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
