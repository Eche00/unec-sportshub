"use client";

import { useState } from "react";
import { arrayRemove, arrayUnion, collection, deleteDoc, doc, runTransaction, updateDoc, writeBatch, DocumentData } from "firebase/firestore";
import toast from "react-hot-toast";
import { db } from "@/lib/firebase";
import { uploadImage, validateImage } from "../uploadImage";
import type { DrawMatch, Matches, Round, Team, TopScorer, Tournament, TournamentImageFiles } from "./useTournamentInfo";

// Cloudinary transforms
const TOURNAMENT_LOGO_TRANSFORM = "c_fill,g_auto,w_512,h_512,f_auto,q_auto";
const TOURNAMENT_COVER_TRANSFORM = "c_fill,g_auto,w_1200,h_600,f_auto,q_auto";

// validates both files first, then uploads them in parallel
export const uploadTournamentImages = async (logo?: File | null, cover?: File | null) => {
  if (logo) validateImage(logo);
  if (cover) validateImage(cover);

  const [logoUrl, coverUrl] = await Promise.all([logo ? uploadImage(logo, TOURNAMENT_LOGO_TRANSFORM) : undefined, cover ? uploadImage(cover, TOURNAMENT_COVER_TRANSFORM) : undefined]);

  return { logo: logoUrl, coverImage: coverUrl };
};

/* TABLE STATS */
export type TeamStat = "played" | "won" | "drawn" | "lost" | "points";

// points given for each result
const RESULT_POINTS = { won: 3, drawn: 1, lost: 0 };

// reads the latest teams before saving, so quick edits don't overwrite each other
export const updateTeamStat = async (tournamentId: string, teamId: string, stat: TeamStat, value: number) => {
  try {
    const ref = doc(db, "tournaments", tournamentId);

    await runTransaction(db, async (transaction) => {
      const snap = await transaction.get(ref);
      if (!snap.exists()) throw new Error("Tournament not found");

      const teams = ((snap.data().teams ?? []) as Team[]).map((team) => {
        if (team.id !== teamId) return team;

        const next = { ...team, [stat]: value };

        if (stat === "won" || stat === "drawn" || stat === "lost") {
          const change = value - (team[stat] ?? 0);
          next.played = Math.max(0, (team.played ?? 0) + change);
          next.points = Math.max(0, (team.points ?? 0) + change * RESULT_POINTS[stat]);
        }

        return next;
      });

      transaction.update(ref, { teams });
    });

    return true;
  } catch (error) {
    console.error(error);
    toast.error("Failed to update table");
    return false;
  }
};
/* TOURNAMENT PLAYER STATS: stored in the tournament's topScorers list */
export type PlayerStat = "goals" | "assists" | "yellowCards" | "redCards";

export const recordTournamentStat = async (
  tournamentId: string,
  player: { id: string; playerName: string; teamId: string; teamName: string },
  stat: PlayerStat,
  change: 1 | -1 = 1, // use -1 when an event is removed
) => {
  const ref = doc(db, "tournaments", tournamentId);

  await runTransaction(db, async (transaction) => {
    const snap = await transaction.get(ref);
    if (!snap.exists()) throw new Error("Tournament not found");

    const list = (snap.data().topScorers ?? []) as TopScorer[];
    const found = list.find((p) => p.id === player.id);
    const entry: TopScorer = found ?? { ...player, goals: 0, assists: 0, yellowCards: 0, redCards: 0 };
    const updated = { ...entry, [stat]: Math.max(0, (entry[stat] ?? 0) + change) };

    transaction.update(ref, { topScorers: found ? list.map((p) => (p.id === player.id ? updated : p)) : [...list, updated] });
  });
};

type FixtureInput = { teamAId: string; teamBId: string; date: string; time: string; round?: Round; location?: string };

const useUpdateTournament = (tournaments: Tournament[], userId?: string) => {
  const [updating, setUpdating] = useState(false);

  const findTournament = (id: string) => tournaments.find((t) => t.id === id);

  // every tournament change is saved here; returns true when it worked
  const editTournament = async (id: string, payload: Partial<Tournament> & TournamentImageFiles, successMessage = "Tournament updated") => {
    try {
      setUpdating(true);

      const { logoFile, coverImageFile, ...rest } = payload;
      const images = await uploadTournamentImages(logoFile, coverImageFile);

      // old images stay unless a new file was chosen; Firestore rejects undefined values
      const data = Object.fromEntries(Object.entries({ ...rest, logo: images.logo || rest.logo, coverImage: images.coverImage || rest.coverImage }).filter(([_, value]) => value !== undefined));

      await updateDoc(doc(db, "tournaments", id), data as DocumentData);

      toast.success(successMessage);
      return true;
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error && error.message ? error.message : "Failed to update tournament");
      return false;
    } finally {
      setUpdating(false);
    }
  };

  const updateTournamentStatus = (id: string, status: Tournament["status"]) => editTournament(id, { status }, `Tournament is now ${status}`);

  const deleteTournament = async (id: string) => {
    try {
      await deleteDoc(doc(db, "tournaments", id));
      toast.success("Tournament deleted");
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete tournament");
    }
  };

  const deleteTeam = async (tournamentId: string, teamId: string) => {
    const target = findTournament(tournamentId);
    if (!target) return toast.error("Tournament not found");

    if (target.draw?.some((f) => f.teamAId === teamId || f.teamBId === teamId)) return toast.error("Remove this team's fixtures first");

    const teams = (target.teams || []).filter((team) => team.id !== teamId);
    await editTournament(tournamentId, { teams, teamIds: teams.map((team) => team.id) }, "Team removed from tournament");
  };

  // team.id is the id of the team's own document
  const addTeam = async (tournamentId: string, team: Pick<Team, "id" | "name" | "logo">) => {
    const target = findTournament(tournamentId);
    if (!target) return toast.error("Tournament not found");

    const current = target.teams || [];
    if (current.some((t) => t.id === team.id)) return toast.error("Team already added");
    if (current.length >= (target.settings?.numberOfTeams ?? Infinity)) return toast.error("Tournament is full");

    const teams = [...current, { id: team.id, name: team.name, logo: team.logo || "", played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 }];
    await editTournament(tournamentId, { teams, teamIds: teams.map((t) => t.id) }, "Team added");
  };

  /* FIXTURES: each one creates a match, and both are saved together */
  const createFixture = async (tournamentId: string, { teamAId, teamBId, date, time, round, location }: FixtureInput) => {
    const target = findTournament(tournamentId);
    const teamA = target?.teams?.find((t) => t.id === teamAId);
    const teamB = target?.teams?.find((t) => t.id === teamBId);

    if (!userId) return void toast.error("You must be logged in");
    if (!target || !teamA || !teamB || teamAId === teamBId) return void toast.error("Pick two different teams from this tournament");

    try {
      const matchRef = doc(collection(db, "matches"));
      const fixtureRef = doc(collection(db, "tournaments"));
      const fixture: DrawMatch = { id: fixtureRef.id, matchId: matchRef.id, position: (target.draw?.length || 0) + 1, teamAId, teamBId, ...(round ? { round } : {}) };
      const batch = writeBatch(db);

      batch.set(matchRef, {
        tournamentId,
        fixtureId: fixture.id,
        name: `${teamA.name} vs ${teamB.name}`,
        teamA: teamA.name,
        teamB: teamB.name,
        teamAId,
        teamBId,
        teamALogo: teamA.logo || "",
        teamBLogo: teamB.logo || "",
        ...(round ? { round } : {}),
        location: location || target.location || "",
        date,
        time,
        status: "upcoming",
        scoreA: 0,
        scoreB: 0,
        isLive: false,
        isHalftime: false,
        currentHalf: 1,
        events: [],
        createdBy: userId,
        createdAt: Date.now(),
      });
      batch.update(doc(db, "tournaments", tournamentId), { draw: arrayUnion(fixture) });
      await batch.commit();

      toast.success("Fixture created");
      return { fixtureId: fixture.id, matchId: matchRef.id };
    } catch (error) {
      console.error(error);
      toast.error("Failed to create fixture");
    }
  };

  const deleteFixture = async (tournamentId: string, fixtureId: string) => {
    const fixture = findTournament(tournamentId)?.draw?.find((f) => f.id === fixtureId);
    if (!fixture) return;

    try {
      const batch = writeBatch(db);

      if (fixture.matchId) batch.delete(doc(db, "matches", fixture.matchId));
      batch.update(doc(db, "tournaments", tournamentId), { draw: arrayRemove(fixture) });
      await batch.commit();

      toast.success("Fixture deleted");
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete fixture");
    }
  };

  /* TOP SCORERS */
  // applies a change to one tournament's scorer list and saves it
  const changeScorers = async (tournamentId: string, change: (list: TopScorer[]) => TopScorer[], successMessage?: string) => {
    const target = findTournament(tournamentId);

    if (target) await editTournament(tournamentId, { topScorers: change(target.topScorers || []) }, successMessage);
  };

  const addTopScorer = (tournamentId: string, scorer: TopScorer) => changeScorers(tournamentId, (list) => [...list, scorer], "Top scorer added");

  const deleteTopScorer = (tournamentId: string, scorerId: string) => changeScorers(tournamentId, (list) => list.filter((p) => p.id !== scorerId), "Deleted");

  const updatePlayerStat = (tournamentId: string, scorerId: string, stat: "goals" | "assists" | "yellowCards" | "redCards", action: "increment" | "decrement") =>
    changeScorers(tournamentId, (list) => list.map((p) => (p.id === scorerId ? { ...p, [stat]: Math.max(0, (p[stat] ?? 0) + (action === "increment" ? 1 : -1)) } : p)));

  /* MATCH */
  const handleUpdateMatch = async (id: string, payload: Partial<Matches>) => {
    try {
      await updateDoc(doc(db, "matches", id), payload as DocumentData);
    } catch (error) {
      console.error(error);
      toast.error("Failed to update match");
    }
  };

  return { updating, editTournament, updateTournamentStatus, deleteTournament, addTeam, deleteTeam, createFixture, deleteFixture, addTopScorer, deleteTopScorer, updatePlayerStat, handleUpdateMatch };
};

export default useUpdateTournament;
