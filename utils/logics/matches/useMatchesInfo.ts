"use client";

import { useEffect, useMemo, useState } from "react";

import { usePathname, useRouter } from "next/navigation";

import { collection, doc, addDoc, deleteDoc, onSnapshot } from "firebase/firestore";

import toast from "react-hot-toast";

import { db } from "@/lib/firebase";
import { useUserInfo } from "../userinfo";
import useUpdateMatch from "./useUpdateMatch";

//  TYPES
export type CreateMatchFormProps = { onClose: () => void; tournamentId?: string };
export type FootballFormation =
  | "4-4-2"
  | "4-4-1-1"
  | "4-3-3"
  | "4-3-1-2"
  | "4-3-2-1"
  | "4-2-3-1"
  | "4-2-2-2"
  | "4-2-4"
  | "4-1-4-1"
  | "4-1-3-2"
  | "4-1-2-1-2"
  | "4-5-1"
  | "3-5-2"
  | "3-4-3"
  | "3-4-2-1"
  | "3-4-1-2"
  | "3-3-4"
  | "3-3-3-1"
  | "3-2-4-1"
  | "5-3-2"
  | "5-4-1"
  | "5-2-3"
  | "5-2-2-1"
  | "5-3-1-1"
  | "6-3-1"
  | "6-2-2"
  | "4-6-0";
export type MatchRound = "Friendly" | "Round of 32" | "Round of 16" | "Quarter Final" | "Semi Final" | "Third Place" | "Final";
export interface Matches {
  id: string;

  name: string;
  createdBy: string;

  teamA: string;
  teamB: string;

  // details captured from the selected team documents
  teamAId?: string;
  teamBId?: string;
  teamALogo?: string;
  teamBLogo?: string;

  formationA?: FootballFormation;
  formationB?: FootballFormation;
  location: string;

  date: string;
  time: string;

  status: "live" | "finished" | "upcoming" | "halftime";

  scoreA: number;
  scoreB: number;

  isLive?: boolean;

  currentHalf?: 1 | 2;

  isHalftime?: boolean;

  timerStartedAt?: any;
  elapsedSeconds?: number;

  events?: MatchEvent[];

  tournamentId?: string;
  round?: MatchRound;

  winner?: string;
  nextMatchId?: string;
}

export type MatchEvent = {
  id: string;

  minute?: number;

  type: "goal" | "yellow" | "red" | "sub" | "corner" | "goalkick" | "offside" | "commentary";

  // the side that was clicked (for an own goal, the side that gets the score)
  team?: "A" | "B";

  // scorer, carded player, or the player going off
  player?: string;
  playerId?: string;

  goalType?: "penalty" | "freekick" | "openplay" | "owngoal";
  assist?: string;
  assistId?: string;

  // the player coming on
  playerIn?: string;
  playerInId?: string;

  text?: string;
};

// the team details a match keeps from the team document
export type MatchTeamSelection = { id: string; name: string; logo?: string };

//  HOOK

const useMatchesInfo = (onClose?: () => void, matchId?: string) => {
  const { userInfo } = useUserInfo();
  const router = useRouter();

  const pathname = usePathname();

  //  STATES

  const [match, setMatch] = useState<Matches | null>(null);

  const [matches, setMatches] = useState<Matches[]>([]);
  const [formationA, setFormationA] = useState<FootballFormation | "">("");

  const [formationB, setFormationB] = useState<FootballFormation | "">("");

  const [loading, setLoading] = useState(true);
  const [useTournament, setUseTournament] = useState(false);
  const [selectedTournamentId, setSelectedTournamentId] = useState("");
  //  SEARCH / UI STATES

  const [search, setSearch] = useState("");

  const [createMatch, setCreateMatch] = useState(false);

  const [manageMatches, setManageMatches] = useState(false);

  //  FORM STATES

  const [teamA, setTeamA] = useState("");
  const [teamAId, setTeamAId] = useState("");
  const [teamALogo, setTeamALogo] = useState("");

  const [teamB, setTeamB] = useState("");
  const [teamBId, setTeamBId] = useState("");
  const [teamBLogo, setTeamBLogo] = useState("");

  const [location, setLocation] = useState("");
  const [round, setRound] = useState<MatchRound | "">("");

  const [date, setDate] = useState("");

  const [time, setTime] = useState("");

  const [status, setStatus] = useState<Matches["status"]>("upcoming");

  //  FIREBASE

  const matchesRef = collection(db, "matches");

  //  PICK A TEAM FOR THE MATCH

  // captures the team's id, name and logo from its Firestore document
  const selectMatchTeam = (slot: "A" | "B", team: MatchTeamSelection) => {
    if (slot === "A") {
      setTeamA(team.name);
      setTeamAId(team.id);
      setTeamALogo(team.logo || "");
    } else {
      setTeamB(team.name);
      setTeamBId(team.id);
      setTeamBLogo(team.logo || "");
    }
  };

  //  REALTIME MATCHES

  useEffect(() => {
    const unsubscribe = onSnapshot(
      matchesRef,

      (snapshot) => {
        const data: Matches[] = snapshot.docs.map((doc) => ({ id: doc.id, ...(doc.data() as Omit<Matches, "id">) }));

        setMatches(data);
        setLoading(false);
      },

      (error) => {
        console.error(error);

        toast.error("Failed to fetch matches");
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, []);

  //  CURRENT MATCH

  const currentMatch = useMemo(
    () => matches.find((m) => m.id === matchId),

    [matches, matchId],
  );

  //  SYNC MATCH

  useEffect(() => {
    if (currentMatch) {
      setMatch(currentMatch);
    }
  }, [currentMatch]);

  //  MATCH UPDATES (scores, events, timer)

  const updateMatch = useUpdateMatch({ match, setMatch, currentMatch, setLoading, onClose });

  //  MODAL: close on ESC and lock page scroll

  useEffect(() => {
    if (!onClose) return;

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleEsc);
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "auto";
    };
  }, [onClose]);

  //  MATCH STATES

  const isEmpty = !loading && matches.length === 0;

  const hasMatches = matches.length > 0;

  const isAdmin = pathname?.startsWith("/admin");

  //  FILTERED MATCHES

  const filteredMatches = useMemo(() => {
    return matches.filter((match) => {
      const query = search.toLowerCase();

      return match.teamA.toLowerCase().includes(query) || match.teamB.toLowerCase().includes(query);
    });
  }, [search, matches]);

  //  STATUS LABEL

  const statusLabel = useMemo(() => {
    if (status === "live") {
      return "LIVE";
    }

    if (status === "halftime" || match?.isHalftime) {
      return "HALFTIME";
    }

    if (status === "finished") {
      return "FULL TIME";
    }

    return "UPCOMING";
  }, [status, match?.isHalftime]);

  //  STATUS STYLES

  const statusStyles = {
    live: "bg-green-500/10 text-green-400 border-green-500/30",

    finished: "bg-gray-500/10 text-gray-300 border-gray-500/30",

    upcoming: "bg-blue-500/10 text-blue-400 border-blue-500/30",

    halftime: "bg-yellow-500/10 text-yellow-400 border-yellow-500/30",
  };

  //  CARD CLICK

  const handleClick = (id: string) => {
    if (isAdmin) {
      setManageMatches(true);
    } else {
      router.push(`/matches/${id}`);
    }
  };

  //  REALTIME SINGLE MATCH

  const getMatchById = (id: string) => {
    try {
      setLoading(true);

      const ref = doc(db, "matches", id);

      const unsubscribe = onSnapshot(
        ref,

        (snap) => {
          if (snap.exists()) {
            setMatch({
              id: snap.id,

              ...(snap.data() as Omit<Matches, "id">),
            });
          } else {
            setMatch(null);

            toast.error("Match not found");
          }

          setLoading(false);
        },

        (error) => {
          console.error(error);

          toast.error("Failed to fetch match");

          setLoading(false);
        },
      );

      return unsubscribe;
    } catch (error) {
      console.error(error);

      toast.error("Failed to fetch match");

      setLoading(false);
    }
  };

  //  CREATE MATCH

  type CreateMatchInput = Omit<Matches, "id" | "createdBy" | "scoreA" | "scoreB" | "isLive" | "currentHalf" | "isHalftime"> & { tournamentId?: string };

  // returns true when the match was created, so callers know whether to reset their form
  const handleCreateMatch = async (matchData: CreateMatchInput): Promise<boolean> => {
    try {
      setLoading(true);

      if (!userInfo?.uid) {
        toast.error("You must be logged in to create a match");
        return false;
      }

      await addDoc(matchesRef, {
        ...matchData,
        // team details captured from the selected team documents
        teamAId: matchData.teamAId || null,
        teamBId: matchData.teamBId || null,
        teamALogo: matchData.teamALogo || "",
        teamBLogo: matchData.teamBLogo || "",
        createdBy: userInfo.uid,
        tournamentId: matchData.tournamentId || null,
        scoreA: 0,
        scoreB: 0,
        isLive: false,
        currentHalf: 1,
        isHalftime: false,

        createdAt: Date.now(),
      });

      toast.success("Match created successfully");

      if (onClose) {
        onClose();
      }

      return true;
    } catch (error) {
      console.error(error);

      toast.error("Failed to create match");
      return false;
    } finally {
      setLoading(false);
    }
  };

  //  DELETE MATCH

  const handleDeleteMatch = async (id: string) => {
    try {
      setLoading(true);

      await deleteDoc(doc(db, "matches", id));

      toast.success("Match deleted successfully");
    } catch (error) {
      console.error(error);

      toast.error("Failed to delete match");
    } finally {
      setLoading(false);
    }
  };

  //  FORM SUBMIT

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();

    if (!teamA || !teamB || !location || !date || !time) {
      toast.error("Please fill all fields");

      return;
    }

    // compare ids when we have them, so two teams with the same name are still told apart
    if (teamAId && teamBId ? teamAId === teamBId : teamA === teamB) {
      toast.error("Teams cannot be the same");

      return;
    }

    // handleCreateMatch fills in the defaults for empty ids and logos
    const matchData = {
      name: `${teamA} vs ${teamB}`,
      teamA,
      teamB,
      teamAId,
      teamBId,
      teamALogo,
      teamBLogo,
      location,
      date,
      time,
      status,
      tournamentId: useTournament ? selectedTournamentId : undefined,
      // Firestore rejects undefined values, so only add these when chosen
      ...(round ? { round } : {}),
      ...(formationA ? { formationA } : {}),
      ...(formationB ? { formationB } : {}),
    };

    const created = await handleCreateMatch(matchData);

    // keep the form filled in if creation failed
    if (!created) return;

    setTeamA("");
    setTeamAId("");
    setTeamALogo("");

    setTeamB("");
    setTeamBId("");
    setTeamBLogo("");

    setLocation("");
    setRound("");
    setDate("");

    setTime("");

    setStatus("upcoming");
    setFormationA("");
    setFormationB("");
  };

  //  EXPORT

  return {
    // everything from useUpdateMatch, so existing components keep working
    ...updateMatch,

    loading,

    match,
    setMatch,
    formationA,
    setFormationA,

    formationB,
    setFormationB,
    matches,

    currentMatch,

    search,
    setSearch,

    createMatch,
    setCreateMatch,

    manageMatches,
    setManageMatches,

    isAdmin,

    isEmpty,
    hasMatches,

    filteredMatches,

    statusLabel,
    statusStyles,

    teamA,
    setTeamA,
    teamAId,
    teamALogo,

    teamB,
    setTeamB,
    teamBId,
    teamBLogo,

    selectMatchTeam,

    round,
    setRound,

    location,
    setLocation,

    date,
    setDate,

    time,
    setTime,

    status,
    setStatus,

    handleClick,

    handleSubmit,

    getMatchById,

    handleCreateMatch,

    handleDeleteMatch,

    useTournament,
    setUseTournament,
    selectedTournamentId,
    setSelectedTournamentId,
  };
};

export default useMatchesInfo;
