"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Button from "@/components/ui/Button";
import SelectPlayer, { PickedPlayer } from "@/components/ui/editmatch/SelectPlayer";
import useMatchesInfo from "@/utils/logics/matches/useMatchesInfo";
import Loader from "@/components/ui/Loader";

const yellowcard = (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M1.75 6.41663C1.75 4.76671 1.75 3.94175 2.26256 3.42919C2.77513 2.91663 3.60008 2.91663 5.25 2.91663H6.41667C8.06657 2.91663 8.89152 2.91663 9.40409 3.42919C9.91667 3.94175 9.91667 4.76671 9.91667 6.41663V9.33329C9.91667 10.9832 9.91667 11.8081 9.40409 12.3207C8.89152 12.8333 8.06657 12.8333 6.41667 12.8333H5.25C3.60008 12.8333 2.77513 12.8333 2.26256 12.3207C1.75 11.8081 1.75 10.9832 1.75 9.33329V6.41663Z"
      fill="#FFCC00"
      stroke="#E8E8E8"
    />
    <path
      d="M9.87322 11.0833C10.5124 10.7259 10.7298 9.94031 11.1647 8.36899L11.7796 6.14684C12.2145 4.5755 12.4319 3.78984 12.0628 3.1709C11.6937 2.55196 10.8823 2.34144 9.25955 1.92041L8.11202 1.62269C6.48918 1.20166 5.6778 0.991149 5.03856 1.34849C4.58345 1.60291 4.34216 2.07445 4.08398 2.89205"
      stroke="#E8E8E8"
    />
  </svg>
);
const redcard = (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M1.75 6.41663C1.75 4.76671 1.75 3.94175 2.26256 3.42919C2.77513 2.91663 3.60008 2.91663 5.25 2.91663H6.41667C8.06657 2.91663 8.89152 2.91663 9.40409 3.42919C9.91667 3.94175 9.91667 4.76671 9.91667 6.41663V9.33329C9.91667 10.9832 9.91667 11.8081 9.40409 12.3207C8.89152 12.8333 8.06657 12.8333 6.41667 12.8333H5.25C3.60008 12.8333 2.77513 12.8333 2.26256 12.3207C1.75 11.8081 1.75 10.9832 1.75 9.33329V6.41663Z"
      fill="#B00020"
      stroke="#E8E8E8"
    />
    <path
      d="M9.87322 11.0833C10.5124 10.7259 10.7298 9.94031 11.1647 8.36899L11.7796 6.14684C12.2145 4.5755 12.4319 3.78984 12.0628 3.1709C11.6937 2.55196 10.8823 2.34144 9.25955 1.92041L8.11202 1.62269C6.48918 1.20166 5.6778 0.991149 5.03856 1.34849C4.58345 1.60291 4.34216 2.07445 4.08398 2.89205"
      stroke="#E8E8E8"
    />
  </svg>
);
const goalicon = (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12.8327 6.99996C12.8327 10.2216 10.221 12.8333 6.99935 12.8333C3.77769 12.8333 1.16602 10.2216 1.16602 6.99996C1.16602 3.7783 3.77769 1.16663 6.99935 1.16663C10.221 1.16663 12.8327 3.7783 12.8327 6.99996Z" stroke="#E8E8E8" />
    <path
      d="M6.83014 5.45358C6.93182 5.37664 7.06948 5.37664 7.17116 5.45358L8.48523 6.44821C8.58691 6.52515 8.62943 6.66153 8.59058 6.78608L8.08868 8.39543C8.04983 8.51992 7.93847 8.60421 7.81282 8.60421H6.18847C6.06282 8.60421 5.95147 8.51992 5.91262 8.39543L5.4107 6.78608C5.37187 6.66153 5.41441 6.52515 5.51606 6.44821L6.83014 5.45358Z"
      stroke="#E8E8E8"
    />
    <path d="M6.99935 5.24996V2.91663M8.74935 6.41663L11.0827 5.54163M8.16602 8.74996L9.33268 10.5M5.83268 8.45829L4.66602 9.91663M5.24935 6.70829L2.91602 6.12496" stroke-linecap="round" stroke-linejoin="round" stroke="white" />
    <path
      d="M5.24935 1.45837L7.00897 2.69645L8.74935 1.45837M1.16602 7.46659L3.03067 6.08934L2.07338 3.9203M11.357 10.9977L9.10857 10.5907L8.32089 12.8334M11.6834 3.61429L10.9681 5.47741L12.8327 6.85462M4.6718 12.4868L4.69601 10.0138L2.33461 10.0392"
      stroke-linejoin="round"
      stroke="white"
    />
  </svg>
);

const subicon = (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M9.625 4.6665H10.5C11.3249 4.6665 11.7374 4.6665 11.9937 4.41022C12.25 4.15394 12.25 3.74146 12.25 2.9165V2.0415" stroke-linecap="round" stroke-linejoin="round" stroke="#E8E8E8" />
    <path
      d="M1.75 6.9999C1.75 4.10038 4.10043 1.74988 7 1.74988C9.08308 1.74988 10.5553 2.75935 11.6667 4.13204M12.25 6.9999C12.25 9.89936 9.89957 12.2499 7 12.2499C4.91694 12.2499 3.44472 11.2404 2.33333 9.86768"
      stroke-linecap="round"
      stroke-linejoin="round"
      stroke="#E8E8E8"
    />
    <path d="M4.375 9.33325H3.5C2.67504 9.33325 2.26256 9.33325 2.00628 9.58951C1.75 9.84577 1.75 10.2582 1.75 11.0833V11.9583" stroke-linecap="round" stroke-linejoin="round" stroke="white" />
  </svg>
);

const offside = (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M2.33398 7V12.25" stroke-linecap="round" stroke-linejoin="round" stroke="#E8E8E8" />
    <path
      d="M4.67243 1.75511C5.34645 1.72214 6.09602 1.84471 6.85925 2.23937C7.84934 2.75135 8.89479 2.94072 9.92957 2.82524C10.8289 2.72487 11.2785 2.67469 11.4729 2.8486C11.6673 3.02252 11.6673 3.39843 11.6673 4.15026V7.75238C11.6673 7.82192 11.6673 7.85662 11.6612 7.89862C11.6383 8.05513 11.5174 8.2355 11.3813 8.31612C11.3448 8.33776 11.3236 8.34645 11.2812 8.36389M2.4751 2.47445C2.42461 2.50936 2.3775 2.54415 2.33398 2.57847V7.08931C2.33398 7.70105 2.33398 8.00689 2.45637 8.09416C2.57875 8.18137 2.93027 8.06003 3.63331 7.81737C4.45194 7.5348 5.56272 7.49029 6.85925 8.16066C7.49666 8.49024 8.12905 8.65888 8.72178 8.72112"
      stroke-linecap="round"
      stroke-linejoin="round"
      stroke="#E8E8E8"
    />
    <path d="M1.75 1.75L12.25 12.25" stroke-linecap="round" stroke-linejoin="round" stroke="white" />
  </svg>
);

const cornerkick = (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M2.33398 4.08325V12.2499" stroke-linecap="round" stroke-linejoin="round" stroke="#E8E8E8" />
    <path
      d="M6.85925 2.28005C4.93119 1.2979 3.41388 1.87334 2.6573 2.4612C2.52093 2.56716 2.45274 2.62014 2.39336 2.74147C2.33398 2.86281 2.33398 2.97581 2.33398 3.2018V8.59361C2.89964 7.95328 4.59661 6.9608 6.85925 8.11335C8.88132 9.1434 10.6022 8.7164 11.4163 8.27138C11.5292 8.20966 11.5857 8.17874 11.6265 8.10997C11.6673 8.04119 11.6673 7.96653 11.6673 7.81719V3.42644C11.6673 2.94314 11.6673 2.70149 11.5522 2.61395C11.4371 2.52641 11.1678 2.60108 10.6291 2.75044C9.70732 3.00603 8.36699 3.0481 6.85925 2.28005Z"
      stroke-linecap="round"
      stroke-linejoin="round"
      stroke="#E8E8E8"
    />
  </svg>
);

const commentary = (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M9.33268 5.83342V6.41675C9.33268 7.70539 8.28799 8.75008 6.99935 8.75008C5.71068 8.75008 4.66602 7.70539 4.66602 6.41675V3.50008C4.66602 2.21142 5.71068 1.16675 6.99935 1.16675"
      stroke-linecap="round"
      stroke-linejoin="round"
      stroke="#E8E8E8"
    />
    <path d="M7 10.5V12.8333M7 12.8333H8.75M7 12.8333H5.25" stroke-linecap="round" stroke-linejoin="round" stroke="#E8E8E8" />
    <path d="M11.0827 7C10.9178 8.97832 9.26408 10.5 7.27888 10.5H6.71982C4.73464 10.5 3.08088 8.97832 2.91602 7" stroke-linecap="round" stroke-linejoin="round" stroke="white" />
    <path
      d="M8.75 4.37508V2.33341C8.75 1.78344 8.75 1.50846 8.92086 1.3376C9.09172 1.16675 9.3667 1.16675 9.91667 1.16675H11.0833C11.6333 1.16675 11.9083 1.16675 12.0791 1.3376C12.25 1.50846 12.25 1.78344 12.25 2.33341C12.25 2.88339 12.25 3.15837 12.0791 3.32923C11.9083 3.50008 11.6333 3.50008 11.0833 3.50008H9.91667L8.75 4.37508Z"
      stroke-linecap="round"
      stroke-linejoin="round"
      stroke="white"
    />
  </svg>
);

type Side = "A" | "B";
type Step = "goalType" | "scorer" | "assisted" | "assist" | "cardType" | "cardPlayer" | "off" | "on" | null;

const sides: Side[] = ["A", "B"];
const goalTypes = { penalty: "Penalty Kick", freekick: "Free Kick", openplay: "Open Play", owngoal: "Own Goal" } as const;
const box = "px-4 flex flex-col gap-4 py-4 bg-[#141414] border border-[#18191B] rounded-xl mb-2";
const tile = "w-full h-[90px] bg-linear-to-tr border border-[#18191B] rounded-xl flex flex-col items-center justify-center gap-[4px] relative overflow-hidden cursor-pointer";
const watermark = "text-[55px] font-bold text-[#FFFFFF33] -rotate-12 absolute -top-3 -right-2 uppercase";

// same look as your Goaltype, CardType and Assisted popups
function Options({ title, options, onClose }: { title: string; options: [string, () => void][]; onClose: () => void }) {
  return (
    <div className="fixed top-0 left-0 w-full h-full bg-[var(--background)]/5 backdrop-blur-xs">
      <section className="bg-[#141414] absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 rounded-[24px] border border-[#18191B] w-[90%] pb-[8px]">
        <div className="flex items-center justify-between py-[8px] w-[90%] mx-auto">
          <p className="text-[14px] text-white">{title}</p>
          <button onClick={onClose} className="text-[#B5B5B5] p-1">
            ✕
          </button>
        </div>
        <div className="w-[90%] mx-auto">
          {options.map(([label, pick]) => (
            <button key={label} onClick={pick} className="hover:bg-[#FFFFFF0D] w-full py-[8px] rounded-md text-[12px] text-white">
              {label}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function Page() {
  // PASTE your 7 icon constants here: yellowcard, redcard, goalicon, subicon, offside, cornerkick, commentary

  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { match, loading, events, getMatchTime, handleStartMatch, handleHalftime, handleContinueMatch, handleEndMatch, draft, beginEvent, updateDraft, saveDraft, cancelEvent, addTeamEvent, addCommentary, undoEvent } = useMatchesInfo(undefined, id);
  const [step, setStep] = useState<Step>(null);
  const [text, setText] = useState("");

  if (!match) return <Loader />;

  const playing = match.status === "live" || match.status === "halftime";
  const close = () => {
    cancelEvent();
    setStep(null);
  };
  const finish = (lastChoice?: Parameters<typeof saveDraft>[0]) => {
    saveDraft(lastChoice);
    close();
  };
  const open = (type: "goal" | "yellow" | "sub", side: Side, first: Step) => {
    if (!playing) return toast.error("Start the match first");
    beginEvent(type, side);
    setStep(first);
  };

  const [mainLabel, mainAction] =
    match.status === "upcoming"
      ? (["Start Match", handleStartMatch] as const)
      : match.status === "halftime"
        ? (["Start Second Half", handleContinueMatch] as const)
        : match.status === "live" && match.currentHalf === 2
          ? (["End Match", handleEndMatch] as const)
          : match.status === "live"
            ? (["Half Time", handleHalftime] as const)
            : (["Full Time", undefined] as const);

  const pickers = {
    scorer: [
      "Who scored?",
      (p: PickedPlayer) => {
        const scorer = { player: p.fullName, playerId: p.uid };
        if (draft?.goalType === "owngoal") return finish(scorer);
        updateDraft(scorer);
        setStep("assisted");
      },
    ],
    assist: ["Who assisted?", (p: PickedPlayer) => finish({ assist: p.fullName, assistId: p.uid })],
    cardPlayer: ["Who got the card?", (p: PickedPlayer) => finish({ player: p.fullName, playerId: p.uid })],
    off: [
      "Player going off",
      (p: PickedPlayer) => {
        updateDraft({ player: p.fullName, playerId: p.uid });
        setStep("on");
      },
    ],
    on: ["Player coming on", (p: PickedPlayer) => finish({ playerIn: p.fullName, playerInId: p.uid })],
  } as const;
  const picker = step && step in pickers ? pickers[step as keyof typeof pickers] : null;

  const info = {
    goal: ["Goal!!!", goalicon],
    yellow: ["Yellow card", yellowcard],
    red: ["Red card", redcard],
    sub: ["Substitution", subicon],
    offside: ["Offside", offside],
    goalkick: ["Goal kick", offside],
    corner: ["Corner kick", cornerkick],
    commentary: ["", commentary],
  } as const;

  return (
    <div className="py-5 w-[90%] mx-auto flex flex-col gap-4">
      <div className="text-center relative pb-5">
        <button onClick={() => router.back()} className="absolute -top-1 -left-4 flex items-center justify-center w-11 h-11 rounded-full cursor-pointer touch-manipulation text-white text-[24px]">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M5.5 12.002H19" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="white" />
            <path d="M10.9999 18.002C10.9999 18.002 5.00001 13.583 5 12.0019C4.99999 10.4208 11 6.00195 11 6.00195" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="white" />
          </svg>
        </button>
        <h2 className="text-[20px] font-medium tracking-tight text-[var(--foreground)]">Match Updates</h2>
      </div>

      <section className="flex flex-col gap-[12px]">
        <div className="py-[20px] bg-[#141414] border border-[#18191B] rounded-xl mb-2">
          <section className="w-[80%] mx-auto flex items-center justify-between">
            {sides.map((side) => {
              const name = side === "A" ? match.teamA : match.teamB;
              const logo = side === "A" ? match.teamALogo : match.teamBLogo;
              return (
                <div key={side} className={`flex flex-col items-center gap-[8px] ${side === "A" ? "order-1" : "order-3"}`}>
                  {logo ? (
                    <img src={logo} alt="" className="w-[64px] h-[64px] object-contain rounded-full" />
                  ) : (
                    <span className="w-[64px] h-[64px] rounded-full border border-[#FF9D00] flex items-center justify-center text-white">{name.slice(0, 2)}</span>
                  )}
                  <span className="text-[12px] text-white">{name}</span>
                </div>
              );
            })}
            <div className="order-2 flex flex-col items-center gap-[2px]">
              {match.status === "upcoming" ? (
                <span className="text-[10px] text-[var(--muted)]">{match.round}</span>
              ) : (
                <>
                  <span className="text-[#FB831C] text-xs font-medium mb-1">{getMatchTime(match)}</span>
                  <span className="text-[10px] uppercase text-[var(--muted)]">{match.status === "halftime" ? "Half time" : match.status === "finished" ? "Full time" : match.currentHalf === 2 ? "2nd half" : "1st half"}</span>
                </>
              )}
              <p className="text-[24px] text-white">{match.status === "upcoming" ? "VS" : `${match.scoreA} - ${match.scoreB}`}</p>
            </div>
          </section>
        </div>
        <Button onClick={mainAction} disabled={loading || !mainAction}>
          {mainLabel}
        </Button>
      </section>
      {match.status === "live" && (
        <>
          <p className="text-[14px] text-[var(--muted)]">MATCH CONTROLS</p>
          <section className={box}>
            <span className="text-[12px] text-white">Goal(s)</span>
            <div className="grid grid-cols-2 gap-[12px]">
              {sides.map((side) => (
                <div key={side} onClick={() => open("goal", side, "goalType")} className={`${tile} from-[#03A403] to-[#008000]`}>
                  <img src="/football.png" alt="" className="w-[32px] h-[32px] object-cover rounded-full" />
                  <span className="text-[16px] text-white">Goal</span>
                  <span className={watermark}>Goal</span>
                </div>
              ))}
            </div>
          </section>

          <section className={box}>
            <span className="text-[12px] text-white">Card(s)</span>
            <div className="grid grid-cols-2 gap-[12px]">
              {sides.map((side) => (
                <div key={side} onClick={() => open("yellow", side, "cardType")} className={`${tile} from-[#FFCC00] to-[#B00020]`}>
                  <span className="[&_svg]:w-[32px] [&_svg]:h-[32px] [&_path]:fill-none [&_path]:stroke-white">{yellowcard}</span>
                  <span className="text-[16px] text-white">Yellow/Red card</span>
                  <span className={watermark}>CARD</span>
                </div>
              ))}
            </div>
          </section>

          <section className="flex justify-between gap-3 p-[12px] bg-[#141414] border border-[#18191B] rounded-xl mb-2">
            {sides.map((side) => (
              <div key={side} className="flex flex-wrap items-center justify-center gap-[4px] w-full">
                {(
                  [
                    ["Subs", subicon, () => open("sub", side, "off")],
                    ["Goalk", offside, () => addTeamEvent("goalkick", side)],
                    ["Corner", cornerkick, () => addTeamEvent("corner", side)],
                  ] as const
                ).map(([label, icon, action]) => (
                  <button key={label} onClick={action} className="p-[12px] flex flex-col gap-[2px] items-center justify-center border border-[#18191B] rounded-xl">
                    <span className="[&_path]:stroke-white">{icon}</span>
                    <span className="text-[10px] text-[var(--muted)]">{label}</span>
                  </button>
                ))}
              </div>
            ))}
          </section>

          <section className="flex flex-col gap-3 mb-2">
            <div className="relative bg-[#141414] border border-[#18191B] rounded-xl">
              <textarea value={text} onChange={(e) => setText(e.target.value)} className="w-full h-[139px] p-[12px] outline-[var(--primary)] rounded-xl" placeholder="Additional match events/commentary or summary...." />
              <button onClick={() => addCommentary(text) && setText("")} className="!w-[22px] !h-[22px] rounded-md bg-[var(--primary)] flex items-center justify-center absolute bottom-4 right-2 text-white">
                ↑
              </button>
            </div>

            <p className="text-[14px] text-[var(--muted)]">MATCH EVENTS</p>
            <section className="bg-[#141414] border border-[#18191B] p-[12px] rounded-xl flex flex-col gap-[10px]">
              {events.map((event) => (
                <div key={event.id} className="relative w-full flex flex-col gap-[9px] p-[12px] border border-[#18191B] rounded-xl">
                  <span className="text-[12px] text-[var(--muted)] flex items-center gap-[8px]">
                    {info[event.type][0]}
                    {event.goalType && ` (${goalTypes[event.goalType]})`}
                    {info[event.type][1]}
                  </span>
                  {event.team && <p className="text-[14px] text-white">{event.team === "A" ? match.teamA : match.teamB}</p>}
                  <span className="text-[12px] text-[var(--muted)] pr-8">
                    {event.type === "sub" ? `${event.player} off, ${event.playerIn} on` : event.text || event.player}
                    {event.assist && `, assist: ${event.assist}`}
                  </span>
                  <button onClick={() => undoEvent(event.id)} className="absolute top-2 right-2 text-[12px] text-[var(--muted)] border border-[#18191B] py-[8px] px-[16px] rounded-xl">
                    Undo ↩
                  </button>
                  {event.minute !== undefined && <span className="absolute bottom-2 right-2 text-[12px] text-white">{event.minute}&apos;</span>}
                </div>
              ))}
            </section>
          </section>
        </>
      )}
      {step === "goalType" && (
        <Options
          title="Goal type"
          onClose={close}
          options={Object.entries(goalTypes).map(([goalType, label]) => [
            label,
            () => {
              updateDraft({ goalType: goalType as keyof typeof goalTypes });
              setStep("scorer");
            },
          ])}
        />
      )}
      {step === "assisted" && (
        <Options
          title="Assist"
          onClose={close}
          options={[
            ["Assisted", () => setStep("assist")],
            ["Not Assisted", () => finish()],
          ]}
        />
      )}
      {step === "cardType" && (
        <Options
          title="Card type"
          onClose={close}
          options={[
            ["Yellow Card", () => setStep("cardPlayer")],
            [
              "Red Card",
              () => {
                updateDraft({ type: "red" });
                setStep("cardPlayer");
              },
            ],
          ]}
        />
      )}
      {picker && <SelectPlayer key={step} title={picker[0]} excludeId={step === "assist" || step === "on" ? draft?.playerId : undefined} onSelect={picker[1]} onClose={close} />}
    </div>
  );
}

export default Page;
