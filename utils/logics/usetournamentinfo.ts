"use client";

import { useEffect, useState } from "react";
import { addDoc, collection, deleteDoc, doc, onSnapshot, updateDoc, query, orderBy, DocumentData } from "firebase/firestore";
import toast from "react-hot-toast";
import { db } from "@/lib/firebase";
import { useUserInfo } from "./userinfo";
import { uploadImage, validateImage } from "./uploadImage";

/* CONSTANTS */

// Cloudinary transforms
const TOURNAMENT_LOGO_TRANSFORM = "c_fill,g_auto,w_512,h_512,f_auto,q_auto";
const TOURNAMENT_COVER_TRANSFORM = "c_fill,g_auto,w_1200,h_600,f_auto,q_auto";

/* TYPES */
export type TopScorer = { id: string; playerName: string; teamId: string; teamName: string; goals: number; assists?: number; yellowCards?: number; redCards?: number };

export type Player = { id: string; name: string; jerseyNumber?: number; position?: "Goalkeeper" | "Defender" | "Midfielder" | "Forward" | "Team"; age?: number; captain?: boolean };

export type Team = { id: string; name: string; logo?: string; played: number; won: number; drawn: number; lost: number; goalsFor?: number; goalsAgainst?: number; points: number; squad?: Player[] };
export type KnockoutSettings = {
  currentRound: "Round of 32" | "Round of 16" | "Quarter Final" | "Semi Final" | "Third Place" | "Final";
  editingRound?: "Round of 32" | "Round of 16" | "Quarter Final" | "Semi Final" | "Third Place" | "Final";
  thirdPlace: boolean;
  twoLegged: boolean;
};

export type DrawMatch = {
  id: string;
  round: "Round of 32" | "Round of 16" | "Quarter Final" | "Semi Final" | "Third Place" | "Final";
  position: number;
  teamA?: Team | null;
  teamB?: Team | null;
  winner?: Team | null;
  matchId?: string;
  nextMatchId?: string;
};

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
  category?: "football" | "basketball" | "volleyball" | "tennis" | "chess";
  teams: Team[];
  draw?: DrawMatch[];
  topScorers?: TopScorer[];
  logo?: string;
  coverImage?: string;
};

/* MATCH TYPE */
export type Matches = {
  id: string;
  createdBy: string;
  tournamentId?: string;
  name?: string;
  teamA?: string;
  teamB?: string;
  scoreA?: number;
  scoreB?: number;
  status: "upcoming" | "live" | "finished";
  category?: string;
  isLive?: boolean;
  createdAt?: number;
};

/* HELPERS */

export const getTournamentStatus = (tournament: Tournament) => {
  const teams = tournament?.teams || [];
  if (teams.length === 0) return "Not Started";
  return "Active";
};

export const getTournamentStage = (tournament: Tournament) => {
  const total = tournament.teams?.length || 0;

  if (total === 0) return "No Teams";
  if (total <= 4) return "Group Stage";
  if (total <= 8) return "Knockout Stage";
  if (total <= 16) return "Quarter Finals";

  return "Final Stage";
};

/* IMAGE FILES */

// image files that can be passed when creating or editing a tournament
type TournamentImageFiles = { logoFile?: File | null; coverImageFile?: File | null };

/* CREATE PAYLOAD */

type CreateTournamentPayload = {
  name: string;
  description?: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  category?: "football" | "basketball" | "volleyball" | "tennis" | "chess";
  settings?: TournamentSettings;
  teams?: Team[];
} & TournamentImageFiles;

/* HOOK */

const useTournamentInfo = () => {
  const { userInfo } = useUserInfo();

  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [updating, setUpdating] = useState(false);

  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [search, setSearch] = useState("");

  /* MATCH STATE */
  const [matches, setMatches] = useState<Matches[]>([]);

  /* TOURNAMENT FORM STATE */
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [category, setCategory] = useState<"football" | "basketball" | "volleyball" | "tennis" | "chess">("football");

  const [format, setFormat] = useState("knockout");
  const [teamCount, setTeamCount] = useState(32);
  const [autoMatchups, setAutoMatchups] = useState(true);

  /* IMAGE FORM STATE */
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);

  /* KNOCKOUT SETTINGS */
  const [numberOfTeams, setNumberOfTeams] = useState(32);
  const [numberOfLegs, setNumberOfLegs] = useState(2);

  const tournamentRef = collection(db, "tournaments");
  const matchesRef = collection(db, "matches");

  /* REALTIME LIST (TOURNAMENTS) */
  useEffect(() => {
    setLoading(true);

    const q = query(tournamentRef, orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((item) => {
          const d = item.data() as Omit<Tournament, "id">;
          return { id: item.id, ...d };
        });

        setTournaments(data);
        setLoading(false);
      },
      (error) => {
        console.error(error);
        toast.error("Failed to fetch tournaments");
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, []);

  const filteredTournaments = tournaments.filter((tournament) => {
    const searchQuery = search.toLowerCase();

    return tournament.name?.toLowerCase().includes(searchQuery) || tournament.status?.toLowerCase().includes(searchQuery);
  });

  /* REALTIME LIST (MATCHES) */
  useEffect(() => {
    const q = query(matchesRef, orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((item) => {
          const d = item.data() as Omit<Matches, "id">;
          return { id: item.id, ...d };
        });

        setMatches(data);
      },
      (error) => {
        console.error(error);
        toast.error("Failed to fetch matches");
      },
    );

    return () => unsubscribe();
  }, []);

  /* SINGLE TOURNAMENT */
  const getTournament = async (id: string) => {
    try {
      setLoading(true);

      const ref = doc(db, "tournaments", id);

      const unsubscribe = onSnapshot(
        ref,
        (snap) => {
          if (!snap.exists()) {
            toast.error("Tournament not found");
            setTournament(null);
            setLoading(false);
            return;
          }

          const data = snap.data() as Omit<Tournament, "id">;

          setTournament({ id: snap.id, ...data });
          setLoading(false);
        },
        (error) => {
          console.error(error);
          toast.error("Failed to fetch tournament");
          setLoading(false);
        },
      );

      return unsubscribe;
    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch tournament");
      setLoading(false);
    }
  };

  /* MATCH FUNCTIONS */
  const handleUpdateMatch = async (id: string, payload: Partial<Matches>) => {
    try {
      const ref = doc(db, "matches", id);
      await updateDoc(ref, payload as DocumentData);
    } catch (error) {
      console.error(error);
      toast.error("Failed to update match");
    }
  };

  /* UPLOAD IMAGES */
  // validates both files first, then uploads them in parallel.
  // returns only the URLs that were actually uploaded.
  const uploadTournamentImages = async (logo?: File | null, cover?: File | null) => {
    if (logo) validateImage(logo);
    if (cover) validateImage(cover);

    const [logoUrl, coverUrl] = await Promise.all([logo ? uploadImage(logo, TOURNAMENT_LOGO_TRANSFORM) : Promise.resolve(undefined), cover ? uploadImage(cover, TOURNAMENT_COVER_TRANSFORM) : Promise.resolve(undefined)]);

    return { logo: logoUrl, coverImage: coverUrl };
  };

  /* RESET FORM */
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

  /* CREATE TOURNAMENT */
  const createTournament = async (payload?: CreateTournamentPayload) => {
    try {
      setCreating(true);

      if (!userInfo?.uid) {
        toast.error("You must be logged in to create a tournament");
        return;
      }

      const selectedFormat = payload?.settings?.format || format;
      const selectedTeamCount = payload?.settings?.teamCount || teamCount;
      const selectedNumberOfTeams = payload?.settings?.numberOfTeams || numberOfTeams;
      const selectedNumberOfLegs = payload?.settings?.numberOfLegs || numberOfLegs;

      // upload images BEFORE saving, so a failed upload never leaves a half-created tournament
      const images = await uploadTournamentImages(payload?.logoFile ?? logoFile, payload?.coverImageFile ?? coverImageFile);

      const round = selectedNumberOfTeams === 32 ? "Round of 32" : selectedNumberOfTeams === 16 ? "Round of 16" : selectedNumberOfTeams === 8 ? "Quarter Final" : "Semi Final";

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
          format: selectedFormat as TournamentSettings["format"],
          teamCount: selectedTeamCount,
          numberOfTeams: selectedNumberOfTeams,
          numberOfLegs: selectedNumberOfLegs,
          autoMatchups,
          ...(selectedFormat === "knockout" && { knockout: { currentRound: round as KnockoutSettings["currentRound"], editingRound: round as KnockoutSettings["editingRound"], thirdPlace: true, twoLegged: selectedNumberOfLegs === 2 } }),
        },
        /* teams will be selected from existing teams after tournament creation */
        teams: [],
        createdAt: Date.now(),
      };

      const docRef = await addDoc(tournamentRef, body);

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

  /* UPDATE */
  const editTournament = async (id: string, payload: Partial<Tournament> & TournamentImageFiles) => {
    try {
      setUpdating(true);

      const ref = doc(db, "tournaments", id);

      const { logoFile: newLogoFile, coverImageFile: newCoverFile, ...rest } = payload;

      // a newly chosen file replaces the old image; otherwise the old one is left alone
      const images = await uploadTournamentImages(newLogoFile, newCoverFile);

      const data = { ...rest, ...(images.logo ? { logo: images.logo } : {}), ...(images.coverImage ? { coverImage: images.coverImage } : {}) };

      await updateDoc(ref, data as DocumentData);

      toast.success("Tournament updated");
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error && error.message ? error.message : "Failed to update tournament");
    } finally {
      setUpdating(false);
    }
  };

  const updateTournamentStatus = async (id: string, status: "upcoming" | "live" | "finished") => {
    try {
      const ref = doc(db, "tournaments", id);

      await updateDoc(ref, { status });

      toast.success(`Tournament is now ${status}`);
    } catch (error) {
      console.error(error);
      toast.error("Failed to update tournament status");
    }
  };

  /* DELETE */
  const deleteTournament = async (id: string) => {
    try {
      await deleteDoc(doc(db, "tournaments", id));
      toast.success("Tournament deleted");
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete tournament");
    }
  };

  /* TEAM DELETE */
  const deleteTeam = async (tournamentId: string, teamId: string) => {
    try {
      const target = tournaments.find((t) => t.id === tournamentId);

      if (!target) return toast.error("Tournament not found");

      const updatedTeams = (target.teams || []).filter((team) => team.id !== teamId);

      await editTournament(tournamentId, { teams: updatedTeams });

      toast.success("Team removed from tournament");
    } catch (error) {
      console.error(error);
      toast.error("Failed to remove team");
    }
  };

  /* TOP SCORERS */
  const addTopScorer = async (tournamentId: string, scorer: TopScorer) => {
    try {
      const target = tournaments.find((t) => t.id === tournamentId);

      if (!target) return;

      const topScorers = target.topScorers || [];

      await editTournament(tournamentId, { topScorers: [...topScorers, scorer] });

      toast.success("Top scorer added");
    } catch (error) {
      console.log(error);
      toast.error("Failed");
    }
  };

  const updatePlayerStat = async (tournamentId: string, scorerId: string, stat: "goals" | "assists" | "yellowCards" | "redCards", action: "increment" | "decrement") => {
    try {
      const target = tournaments.find((t) => t.id === tournamentId);

      if (!target) return;

      const updated = (target.topScorers || []).map((player) => {
        if (player.id !== scorerId) return player;

        return { ...player, [stat]: action === "increment" ? (player[stat] ?? 0) + 1 : Math.max(0, (player[stat] ?? 0) - 1) };
      });

      await editTournament(tournamentId, { topScorers: updated });
    } catch (error) {
      console.log(error);
      toast.error("Failed to update player");
    }
  };

  const deleteTopScorer = async (tournamentId: string, scorerId: string) => {
    try {
      const target = tournaments.find((t) => t.id === tournamentId);

      if (!target) return;

      await editTournament(tournamentId, { topScorers: target.topScorers?.filter((p) => p.id !== scorerId) });

      toast.success("Deleted");
    } catch (error) {
      console.log(error);
    }
  };

  /* EXPORT */
  return {
    loading,
    creating,
    updating,

    tournaments,
    tournament,
    search,
    setSearch,
    setTournament,
    setTournaments,

    matches,
    handleUpdateMatch,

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
    editTournament,
    updateTournamentStatus,
    deleteTournament,
    deleteTeam,

    resetTournamentForm,

    getTournamentStatus,
    getTournamentStage,
    filteredTournaments,

    addTopScorer,
    updatePlayerStat,
    deleteTopScorer,
  };
};

export default useTournamentInfo;
