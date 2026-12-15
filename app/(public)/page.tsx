"use client";

import AdminOverview from "@/components/overviews/AdminOverview";
import PlayerOverview from "@/components/overviews/PlayerOverview";
import { auth } from "@/lib/firebase";
import { useUserInfo } from "@/utils/logics/userinfo";

export default function OverviewPage() {
  const user = auth.currentUser;
  const { userInfo } = useUserInfo();

  if (user && userInfo?.role === "admin") {
    return <AdminOverview />;
  }

  return <PlayerOverview />;
}
