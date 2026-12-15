"use client";

import AdminTeams from "@/components/teams/AdminTeams";
import PlayerTeams from "@/components/teams/PlayerTeams";
import { auth } from "@/lib/firebase";
import { useUserInfo } from "@/utils/logics/userinfo";

export default function OverviewPage() {
  const user = auth.currentUser;
  const { userInfo } = useUserInfo();

  if (user && userInfo?.role === "admin") {
    return <AdminTeams />;
  }

  return <PlayerTeams />;
}
