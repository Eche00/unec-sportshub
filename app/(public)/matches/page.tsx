"use client";

import AdminMatches from "@/components/match/AdminMatches";
import PlayerMatches from "@/components/match/PlayerMatches";
import { auth } from "@/lib/firebase";
import { useUserInfo } from "@/utils/logics/userinfo";

export default function OverviewPage() {
  const user = auth.currentUser;
  const { userInfo } = useUserInfo();

  if (user && userInfo?.role === "admin") {
    return <AdminMatches />;
  }

  return <PlayerMatches />;
}
