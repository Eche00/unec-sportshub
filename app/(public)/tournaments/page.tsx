"use client";

import AdminTournaments from "@/components/tournaments/AdminTournaments";
import PlayerTournaments from "@/components/tournaments/PlayerTournaments";
import { auth } from "@/lib/firebase";
import { useUserInfo } from "@/utils/logics/userinfo";

export default function OverviewPage() {
  const user = auth.currentUser;
  const { userInfo } = useUserInfo();

  if (user && userInfo?.role === "admin") {
    return <AdminTournaments />;
  }

  return <PlayerTournaments />;
}
