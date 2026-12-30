"use client";

import { Avatar } from "@/components/formation/FormationPitch";
import { getName, useFormation } from "@/utils/logics/useFormation";
import type { TopScorer } from "@/utils/logics/tournaments/useTournamentInfo";

const DUMMY_AVATAR = "/male.png";
const avatarClass = "w-[64px] h-[64px] rounded-full object-cover border-[2px] border-[var(--primary)]";

const Dummy = () => <img src={DUMMY_AVATAR} alt="" className={avatarClass} />;

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

function SquadAvatar({ player, teamId }: { player: TopScorer; teamId: string }) {
  const { players } = useFormation(teamId);

  const found = players.find((p) => `${teamId}:${p.id}` === player.id) ?? players.find((p) => same(getName(p), player.playerName));

  return found ? <Avatar player={found} className={avatarClass} /> : <Dummy />;
}

export default function PlayerAvatar({ player }: { player?: TopScorer }) {
  return player?.teamId ? <SquadAvatar player={player} teamId={player.teamId} /> : <Dummy />;
}
