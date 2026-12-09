"use client";

import { useCallback, useEffect, useState } from "react";
import { addDoc, arrayRemove, arrayUnion, collection, deleteDoc, doc, getDoc, getDocs, onSnapshot, query, serverTimestamp, updateDoc, where, documentId } from "firebase/firestore";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { db } from "@/lib/firebase";
import { uploadImage, validateImage } from "./uploadImage";

/* constants */

// Cloudinary transforms
const LOGO_TRANSFORM = "c_fill,g_auto,w_512,h_512,f_auto,q_auto";
const COVER_TRANSFORM = "c_fill,g_auto,w_1200,h_600,f_auto,q_auto";

/* types */

export type TeamGender = "male" | "female";

export interface Team {
  id: string;
  name: string;
  shortName: string;
  school: string;
  gender: TeamGender;
  logo?: string;
  coverImage?: string;
  playerIds: string[];
  universityId?: string;
  createdBy: string;
  createdByName: string;
  createdAt?: any;
  updatedAt?: any;
}

export interface CreateTeamData {
  name: string;
  shortName: string;
  school: string;
  gender: TeamGender;
  logo?: string;
  coverImage?: string;
  logoFile?: File | null;
  coverImageFile?: File | null;
}

export type UpdateTeamData = Partial<CreateTeamData>;

/* hook */

export function useTeamInfo() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [universityId, setUniversityId] = useState("");
  const [userId, setUserId] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [username, setUsername] = useState("");
  /* get signed-in user and university */

  useEffect(() => {
    const auth = getAuth();

    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setUserId("");
        setUniversityId("");
        setTeams([]);
        setIsLoading(false);
        return;
      }

      setUserId(user.uid);

      try {
        const userSnap = await getDoc(doc(db, "users", user.uid));

        if (userSnap.exists()) {
          const userData = userSnap.data();
          setUniversityId(userData.universityId || "");
          setUsername(userData.userName || userData.username || userData.displayName || "");
        } else {
          setUniversityId("");
          setUsername("");
        }
      } catch (err) {
        console.error("Error fetching user university:", err);
        setError("Unable to load your university information.");
        setIsLoading(false);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  /* listen to teams */

  useEffect(() => {
    const teamsQuery = universityId ? query(collection(db, "teams"), where("universityId", "==", universityId)) : query(collection(db, "teams"));

    setIsLoading(true);

    const unsubscribe = onSnapshot(
      teamsQuery,
      (snapshot) => {
        const teamData = snapshot.docs.map((teamDoc) => ({ id: teamDoc.id, ...teamDoc.data(), playerIds: teamDoc.data().playerIds || [] })) as Team[];

        setTeams(teamData);
        setIsLoading(false);
        setError(null);
      },
      (err) => {
        console.error("Error fetching teams:", err);
        setError("Unable to load teams.");
        setIsLoading(false);
      },
    );

    return () => unsubscribe();
  }, [universityId]);
  /* create team */

  const createTeam = useCallback(
    async (data: CreateTeamData) => {
      if (!userId) throw new Error("You must be logged in to create a team.");

      if (!data.name.trim()) throw new Error("Team name is required.");
      if (!data.shortName.trim()) throw new Error("Team short name is required.");
      if (data.shortName.trim().length > 4) throw new Error("Team short name cannot exceed 4 characters.");
      if (!data.school.trim()) throw new Error("School is required.");

      // validate images up front, before anything is uploaded or saved
      if (data.logoFile) validateImage(data.logoFile);
      if (data.coverImageFile) validateImage(data.coverImageFile);

      setIsCreating(true);
      setError(null);

      try {
        const normalizedName = data.name.trim().toLowerCase();
        const normalizedSchool = data.school.trim().toLowerCase();

        const teamsQuery = universityId ? query(collection(db, "teams"), where("universityId", "==", universityId)) : query(collection(db, "teams"), where("createdBy", "==", userId));

        const existingTeams = await getDocs(teamsQuery);

        const duplicateTeam = existingTeams.docs.some((teamDoc) => {
          const team = teamDoc.data();

          return team.name?.trim().toLowerCase() === normalizedName && team.school?.trim().toLowerCase() === normalizedSchool && team.gender === data.gender;
        });

        if (duplicateTeam) {
          throw new Error("A team with this name already exists for this school and gender.");
        }

        // upload images only after the duplicate check passes,
        // so a rejected team never leaves orphaned uploads
        const [logoUrl, coverUrl] = await Promise.all([
          data.logoFile ? uploadImage(data.logoFile, LOGO_TRANSFORM) : Promise.resolve(data.logo || ""),
          data.coverImageFile ? uploadImage(data.coverImageFile, COVER_TRANSFORM) : Promise.resolve(data.coverImage || ""),
        ]);

        const teamRef = await addDoc(collection(db, "teams"), {
          name: data.name.trim(),
          shortName: data.shortName.trim().toUpperCase(),
          school: data.school.trim(),
          gender: data.gender,
          logo: logoUrl,
          coverImage: coverUrl,
          playerIds: [],
          ...(universityId ? { universityId } : {}),
          createdBy: userId,
          createdByName: username || "Unknown",
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        return teamRef.id;
      } catch (err) {
        console.error("Error creating team:", err);
        setError(err instanceof Error ? err.message : "Unable to create team.");
        throw err;
      } finally {
        setIsCreating(false);
      }
    },
    [userId, universityId, username],
  );

  /* update team details */

  const updateTeam = useCallback(async (teamId: string, data: UpdateTeamData) => {
    if (!teamId) throw new Error("Team ID is required.");

    const updateData: Record<string, any> = { updatedAt: serverTimestamp() };

    if (data.name !== undefined) {
      if (!data.name.trim()) throw new Error("Team name cannot be empty.");
      updateData.name = data.name.trim();
    }

    if (data.shortName !== undefined) {
      if (!data.shortName.trim()) throw new Error("Team short name cannot be empty.");
      if (data.shortName.trim().length > 4) {
        throw new Error("Team short name cannot exceed 4 characters.");
      }
      updateData.shortName = data.shortName.trim().toUpperCase();
    }

    if (data.school !== undefined) {
      if (!data.school.trim()) throw new Error("School cannot be empty.");
      updateData.school = data.school.trim();
    }

    if (data.gender !== undefined) updateData.gender = data.gender;
    if (data.logo !== undefined) updateData.logo = data.logo;
    if (data.coverImage !== undefined) updateData.coverImage = data.coverImage;

    // validate images before uploading
    if (data.logoFile) validateImage(data.logoFile);
    if (data.coverImageFile) validateImage(data.coverImageFile);

    try {
      // a newly chosen file replaces any URL passed in the same call
      const [logoUrl, coverUrl] = await Promise.all([data.logoFile ? uploadImage(data.logoFile, LOGO_TRANSFORM) : Promise.resolve(undefined), data.coverImageFile ? uploadImage(data.coverImageFile, COVER_TRANSFORM) : Promise.resolve(undefined)]);

      if (logoUrl) updateData.logo = logoUrl;
      if (coverUrl) updateData.coverImage = coverUrl;

      await updateDoc(doc(db, "teams", teamId), updateData);
    } catch (err) {
      console.error("Error updating team:", err);
      throw err;
    }
  }, []);

  /* delete team */

  const deleteTeam = useCallback(async (teamId: string) => {
    if (!teamId) throw new Error("Team ID is required.");

    setIsDeleting(true);
    setError(null);

    try {
      await deleteDoc(doc(db, "teams", teamId));
    } catch (err) {
      console.error("Error deleting team:", err);
      setError("Unable to delete team.");
      throw err;
    } finally {
      setIsDeleting(false);
    }
  }, []);

  /* squad management */

  const addPlayersToTeam = useCallback(async (teamId: string, playerIds: string[]) => {
    if (!teamId) throw new Error("Team ID is required.");
    if (!playerIds.length) return;

    const teamRef = doc(db, "teams", teamId);

    await updateDoc(teamRef, { playerIds: arrayUnion(...playerIds), updatedAt: serverTimestamp() });
  }, []);

  const removePlayersFromTeam = useCallback(async (teamId: string, playerIds: string[]) => {
    if (!teamId) throw new Error("Team ID is required.");
    if (!playerIds.length) return;

    const teamRef = doc(db, "teams", teamId);

    await updateDoc(teamRef, { playerIds: arrayRemove(...playerIds), updatedAt: serverTimestamp() });
  }, []);

  /* get one team */

  const getTeamById = useCallback((teamId: string) => teams.find((team) => team.id === teamId) || null, [teams]);

  /* get squad members */

  const getTeamPlayers = useCallback(async (teamId: string) => {
    if (!teamId) throw new Error("Team ID is required.");

    const teamSnap = await getDoc(doc(db, "teams", teamId));

    if (!teamSnap.exists()) return [];

    const playerIds: string[] = teamSnap.data().playerIds || [];

    if (!playerIds.length) return [];

    const chunks: string[][] = [];

    for (let i = 0; i < playerIds.length; i += 30) {
      chunks.push(playerIds.slice(i, i + 30));
    }

    const playerResults = await Promise.all(chunks.map((ids) => getDocs(query(collection(db, "players"), where(documentId(), "in", ids)))));

    const players = playerResults.flatMap((result) => result.docs.map((playerDoc) => ({ id: playerDoc.id, ...playerDoc.data() })));

    return playerIds.map((id) => players.find((player) => player.id === id)).filter(Boolean);
  }, []);

  /* get team count */

  const getTeamPlayerCount = useCallback((teamId: string) => getTeamById(teamId)?.playerIds.length || 0, [getTeamById]);

  return {
    teams,
    universityId,
    userId,
    isLoading,
    isCreating,
    isDeleting,
    error,

    createTeam,
    updateTeam,
    deleteTeam,

    addPlayersToTeam,
    removePlayersFromTeam,
    getTeamPlayers,
    getTeamPlayerCount,

    getTeamById,
  };
}

export default useTeamInfo;
