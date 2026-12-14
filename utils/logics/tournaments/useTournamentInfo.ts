"use client";

import { useEffect, useState } from "react";
import { addDoc, collection, doc, onSnapshot, query, orderBy } from "firebase/firestore";
import toast from "react-hot-toast";
import { db } from "@/lib/firebase";
import { useUserInfo } from "../userinfo";
import useUpdateTournament, { uploadTournamentImages } from "./useUpdateTournament";

/* TYPES */
export type Round = "Round of 32" | "Round of 16" | "Quarter Final" | "Semi Final" | "Third Place" | "Final";
type Category = "football" | "basketball" | "volleyball" | "tennis" | "chess";

export type TopScorer = { id: string; playerName: string; teamId: string; teamName: string; goals: number; assists?: number; yellowCards?: number; redCards?: number };

export type Player = { id: string; name: string; jerseyNumber?: number; position?: "Goalkeeper" | "Defender" | "Midfielder" | "Forward" | "Team"; age?: number; captain?: boolean };

export type Team = { id: string; name: string; logo?: string; played: number; won: number; drawn: number; lost: number; goalsFor?: number; goalsAgainst?: number; points: number; squad?: Player[] };

export type KnockoutSettings = { currentRound: Round; editingRound?: Round; thirdPlace: boolean; twoLegged: boolean };

// a fixture: matchId points to the match document; league fixtures have no round
export type DrawMatch = { id: string; round?: Round; position: number; teamAId?: string; teamBId?: string; teamA?: Team | null; teamB?: Team | null; winner?: Team | null; matchId?: string; nextMatchId?: string };

export type TournamentSettings = { format: "league" | "knockout" | "group" | "customize"; teamCount: number; numberOfTeams?: number; numberOfLegs?: number; autoMatchups: boolean; knockout?: KnockoutSettings };

export type Tournament = {
  id: string;
  name: string;
  createdBy: string;
  description?: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  status: "upcoming" | "live" | "finished";
  createdAt?: number;
  settings?: TournamentSettings;
  category?: Category;
  teams: Team[];
  teamIds?: string[];
  draw?: DrawMatch[];
  topScorers?: TopScorer[];
  logo?: string;
  coverImage?: string;
};

export type Matches = {
  id: string;
  createdBy: string;
  tournamentId?: string;
  name?: string;
  teamA?: string;
  teamB?: string;
  teamAId?: string;
  teamBId?: string;
  fixtureId?: string;
  scoreA?: number;
  scoreB?: number;
  status: "upcoming" | "live" | "halftime" | "finished";
  category?: string;
  isLive?: boolean;
  createdAt?: number;
};

// image files that can be passed when creating or editing a tournament
export type TournamentImageFiles = { logoFile?: File | null; coverImageFile?: File | null };

type CreateTournamentPayload = Partial<Pick<Tournament, "description" | "location" | "startDate" | "endDate" | "category" | "settings" | "teams">> & { name: string } & TournamentImageFiles;

/* HELPERS */
export const getTournamentStatus = (tournament: Tournament) => (tournament?.teams?.length ? "Active" : "Not Started");

export const getTournamentStage = (tournament: Tournament) => {
  const total = tournament.teams?.length || 0;

  if (total === 0) return "No Teams";
  if (total <= 4) return "Group Stage";
  if (total <= 8) return "Knockout Stage";
  if (total <= 16) return "Quarter Finals";
  return "Final Stage";
};

// the first knockout round for a number of teams
const firstRound = (teams: number): Round => (teams > 16 ? "Round of 32" : teams > 8 ? "Round of 16" : teams > 4 ? "Quarter Final" : teams > 2 ? "Semi Final" : "Final");

/* HOOK */
const useTournamentInfo = () => {
  const { userInfo } = useUserInfo();

  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [matches, setMatches] = useState<Matches[]>([]);
  const [search, setSearch] = useState("");

  /* FORM */
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [category, setCategory] = useState<Category>("football");
  const [format, setFormat] = useState("knockout");
  const [teamCount, setTeamCount] = useState(32);
  const [autoMatchups, setAutoMatchups] = useState(true);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
  const [numberOfTeams, setNumberOfTeams] = useState(32);
  const [numberOfLegs, setNumberOfLegs] = useState(2);

  const updates = useUpdateTournament(tournaments, userInfo?.uid);
  const getTournamentMatches = (tournamentId: string) => matches.filter((m) => m.tournamentId === tournamentId);

  /* REALTIME LISTS */
  const listen = <T>(path: string, onData: (data: T[]) => void) =>
    onSnapshot(
      query(collection(db, path), orderBy("createdAt", "desc")),
      (snapshot) => onData(snapshot.docs.map((item) => ({ ...item.data(), id: item.id }) as T)),
      (error) => {
        console.error(error);
        toast.error(`Failed to fetch ${path}`);
        setLoading(false);
      },
    );

  useEffect(
    () =>
      listen<Tournament>("tournaments", (data) => {
        setTournaments(data);
        setLoading(false);
      }),
    [],
  );

  useEffect(() => listen<Matches>("matches", setMatches), []);

  const filteredTournaments = tournaments.filter((t) => {
    const text = search.toLowerCase();

    return t.name?.toLowerCase().includes(text) || t.status?.toLowerCase().includes(text);
  });

  /* SINGLE TOURNAMENT */
  const getTournament = async (id: string) => {
    const fail = (error: unknown) => {
      console.error(error);
      toast.error("Failed to fetch tournament");
      setLoading(false);
    };

    try {
      setLoading(true);

      return onSnapshot(
        doc(db, "tournaments", id),
        (snap) => {
          if (!snap.exists()) toast.error("Tournament not found");

          setTournament(snap.exists() ? ({ ...snap.data(), id: snap.id } as Tournament) : null);
          setLoading(false);
        },
        fail,
      );
    } catch (error) {
      fail(error);
    }
  };

  const resetTournamentForm = () => {
    setName("");
    setDescription("");
    setLocation("");
    setStartDate("");
    setEndDate("");
    setCategory("football");
    setFormat("knockout");
    setTeamCount(32);
    setNumberOfTeams(32);
    setNumberOfLegs(2);
    setAutoMatchups(true);
    setLogoFile(null);
    setCoverImageFile(null);
  };

  /* CREATE */
  const createTournament = async (payload?: CreateTournamentPayload) => {
    try {
      setCreating(true);

      if (!userInfo?.uid) {
        toast.error("You must be logged in to create a tournament");
        return;
      }

      const selectedFormat = payload?.settings?.format || (format as TournamentSettings["format"]);
      const teams = payload?.settings?.numberOfTeams || numberOfTeams;
      const legs = payload?.settings?.numberOfLegs || numberOfLegs;
      // for group + knockout, this assumes the top half of the teams qualify
      const round = firstRound(selectedFormat === "group" ? teams / 2 : teams);

      // upload images BEFORE saving, so a failed upload never leaves a half-created tournament
      const images = await uploadTournamentImages(payload?.logoFile ?? logoFile, payload?.coverImageFile ?? coverImageFile);

      const body = {
        name: payload?.name || name,
        description: payload?.description ?? description,
        location: payload?.location ?? location,
        startDate: payload?.startDate ?? startDate,
        endDate: payload?.endDate ?? endDate,
        category: payload?.category || category,
        logo: images.logo || "",
        coverImage: images.coverImage || "",
        createdBy: userInfo.uid,
        status: "upcoming" as const,
        settings: payload?.settings || {
          format: selectedFormat,
          teamCount: teams,
          numberOfTeams: teams,
          numberOfLegs: legs,
          autoMatchups,
          ...((selectedFormat === "knockout" || selectedFormat === "group") && { knockout: { currentRound: round, editingRound: round, thirdPlace: true, twoLegged: legs === 2 } }),
        },
        /* teams and fixtures are added after creation */
        teams: [],
        teamIds: [],
        draw: [],
        createdAt: Date.now(),
      };

      const docRef = await addDoc(collection(db, "tournaments"), body);

      resetTournamentForm();
      toast.success("Tournament created successfully");

      return { id: docRef.id, ...body };
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error && error.message ? error.message : "Failed to create tournament");
    } finally {
      setCreating(false);
    }
  };

  return {
    // updating, editTournament, delete and top scorer actions, handleUpdateMatch
    ...updates,

    loading,
    creating,
    tournaments,
    tournament,
    search,
    setSearch,
    setTournament,
    setTournaments,
    matches,
    getTournamentMatches,
    filteredTournaments,

    name,
    setName,
    description,
    setDescription,
    location,
    setLocation,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    category,
    setCategory,
    logoFile,
    setLogoFile,
    coverImageFile,
    setCoverImageFile,
    format,
    setFormat,
    teamCount,
    setTeamCount,
    autoMatchups,
    setAutoMatchups,
    numberOfTeams,
    setNumberOfTeams,
    numberOfLegs,
    setNumberOfLegs,

    getTournament,
    createTournament,
    resetTournamentForm,
    getTournamentStatus,
    getTournamentStage,
  };
};

export default useTournamentInfo;
