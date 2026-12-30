"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { collection, deleteDoc, doc, onSnapshot, updateDoc } from "firebase/firestore";
import toast from "react-hot-toast";
import { ArrowBack, ChevronRight, Close, DeleteOutline, EditOutlined, PersonOutline, Menu, PhotoCameraOutlined } from "@mui/icons-material";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Loader from "@/components/ui/Loader";
import { db } from "@/lib/firebase";
import { validateImage } from "@/utils/logics/uploadImage";
import useUpdateTournament from "@/utils/logics/tournaments/useUpdateTournament";

type Step = "settings" | "guidelines" | "access";
type Manager = { id: string; name: string; email: string; role: "Admin" | "Manager" };
type Confirm = { title: string; text: string; action: string; danger?: boolean; run: () => void };

const card = "rounded-xl border border-[#18191B] bg-[#141414]";
const row = `${card} flex w-full items-center justify-between px-4 py-4 text-[13px] text-white cursor-pointer`;
const heading = "text-[12px] uppercase text-[var(--muted)]";
const options = (values: number[], unit: string) => values.map((v) => ({ label: `${v} ${unit}`, value: String(v) }));
const emptyRules = { minSquad: "", maxSquad: "", oneTeam: true, duration: "", halfTime: "", subs: "", decider: "extra-time", win: "3", draw: "1", loss: "0", grace: "", walkover: "", extra: "" };

const emptyDetails = { description: "", location: "", startDate: "", endDate: "", category: "football", format: "league", numberOfTeams: "32", numberOfLegs: "2", autoMatchups: true, thirdPlace: true };
const choices = (items: [string, string][]) => items.map(([value, label]) => ({ value, label }));
const firstRound = (teams: number) => (teams > 16 ? "Round of 32" : teams > 8 ? "Round of 16" : teams > 4 ? "Quarter Final" : teams > 2 ? "Semi Final" : "Final");

// temporary link for showing a picked file before it is uploaded
const usePreview = (file: File | null) => {
  const [url, setUrl] = useState("");

  useEffect(() => {
    if (!file) {
      setUrl("");
      return;
    }
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);

  return url;
};

function Page() {
  const router = useRouter();
  const params = useParams<{ name?: string; id?: string }>();
  const key = decodeURIComponent(params.id ?? params.name ?? "");

  const [step, setStep] = useState<Step>("settings");
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [editing, setEditing] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [tournament, setTournament] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
  const [rules, setRules] = useState(emptyRules);
  const [details, setDetails] = useState(emptyDetails);

  const logoPreview = usePreview(logoFile);
  const coverPreview = usePreview(coverImageFile);
  // only editTournament is used here, so no tournament list is needed
  const { editTournament, updating } = useUpdateTournament([]);

  // works whether the URL holds the tournament's id or its name
  useEffect(() => {
    return onSnapshot(
      collection(db, "tournaments"),
      (snap) => {
        const list: any[] = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
        setTournament(list.find((t) => t.id === key) ?? list.find((t) => t.name === key) ?? null);
        setLoading(false);
      },
      (error) => {
        console.error(error);
        toast.error("Failed to load tournament");
        setLoading(false);
      },
    );
  }, [key]);

  // fill the form once per tournament, so live updates don't overwrite typing
  useEffect(() => {
    if (!tournament) return;
    setName(tournament.name ?? "");
    setRules({ ...emptyRules, ...tournament.rules });

    const settings = tournament.settings ?? {};
    setDetails({
      description: tournament.description ?? "",
      location: tournament.location ?? "",
      startDate: tournament.startDate ?? "",
      endDate: tournament.endDate ?? "",
      category: tournament.category ?? "football",
      format: settings.format ?? "league",
      numberOfTeams: String(settings.numberOfTeams ?? 32),
      numberOfLegs: String(settings.numberOfLegs ?? 2),
      autoMatchups: settings.autoMatchups ?? true,
      thirdPlace: settings.knockout?.thirdPlace ?? true,
    });
  }, [tournament?.id]);

  const format = details.format;
  const hasKnockout = format === "knockout" || format === "group";
  const showPoints = format !== "knockout";
  const showDecider = format !== "league";
  // changing these after fixtures exist would break the draw
  const locked = Boolean(tournament?.draw?.length);
  const changeDetail = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setDetails((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  const logo: string = logoPreview || tournament?.logo || "";
  const cover: string = coverPreview || tournament?.coverImage || "";
  const visible: boolean = tournament?.visible ?? true;
  const managers: Manager[] = tournament?.managers ?? [];

  const change = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setRules((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  const complete = [rules.minSquad, rules.maxSquad, rules.duration, rules.halfTime, rules.subs, rules.grace, rules.walkover].every(Boolean);
  const title = { settings: "Tournament Settings", guidelines: format === "league" ? "League Guidelines" : "Tournament Guidelines", access: "Access Control" }[step];

  const update = async (data: Record<string, unknown>, message: string) => {
    try {
      await updateDoc(doc(db, "tournaments", tournament.id), data);
      toast.success(message);
      return true;
    } catch (error) {
      console.error(error);
      toast.error("Failed to save changes");
      return false;
    }
  };

  const saveRules = async () => {
    if (Number(rules.minSquad) > Number(rules.maxSquad)) return toast.error("Minimum squad size is above the maximum");
    if (details.startDate && details.endDate && details.endDate < details.startDate) return toast.error("End date cannot be before start date");

    const teams = Number(details.numberOfTeams);
    const legs = Number(details.numberOfLegs);
    if (teams < (tournament.teams?.length ?? 0)) return toast.error("More teams have already been added");

    const { knockout, ...current } = tournament.settings ?? {};
    const round = firstRound(format === "group" ? teams / 2 : teams);
    const settings = {
      ...current,
      format,
      teamCount: teams,
      numberOfTeams: teams,
      numberOfLegs: legs,
      autoMatchups: details.autoMatchups,
      ...(hasKnockout && { knockout: { ...(locked && knockout ? knockout : { currentRound: round, editingRound: round, twoLegged: legs === 2 }), thirdPlace: details.thirdPlace } }),
    };
    const { description, location, startDate, endDate, category } = details;

    if (await update({ rules, settings, description, location, startDate, endDate, category }, "Changes updated")) setStep("settings");
  };

  const toggleVisible = () => update({ visible: !visible }, visible ? "Visibility off" : "Visibility on");

  const clearImages = () => {
    setLogoFile(null);
    setCoverImageFile(null);
  };

  // uploads any new images, then saves them with the name
  const saveInfo = async () => {
    if (!(await editTournament(tournament.id, { name: name.trim(), logoFile, coverImageFile }))) return;
    clearImages();
    setEditing(false);
    router.replace(`/tournaments/${tournament.id}/settings`);
  };

  const pickImage = (e: React.ChangeEvent<HTMLInputElement>, setFile: (file: File) => void) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // lets the same file be picked again
    if (!file) return;
    try {
      validateImage(file);
      setFile(file);
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const invite = async () => {
    // TODO: replace with your real invite link
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied");
    } catch {
      toast.error("Couldn't copy the link");
    }
  };

  const askAdmin = (m: Manager) =>
    setConfirm({
      title: "Give admin role?",
      text: "User role will be upgraded to admin and will have full access to tournament settings",
      action: "Confirm",
      run: () => {
        update({ managers: managers.map((x) => (x.id === m.id ? { ...x, role: "Admin" } : x)) }, `${m.name} is now an admin`);
      },
    });

  const askRemove = (m: Manager) =>
    setConfirm({
      title: "Remove manager?",
      text: "User role will be revoked and removed from the tournament",
      action: "Remove Manager",
      danger: true,
      run: () => {
        update({ managers: managers.filter((x) => x.id !== m.id) }, "Manager removed");
      },
    });

  const askDelete = () =>
    setConfirm({
      title: "Delete tournament?",
      text: "All tournament data will be lost and can't be recovered",
      action: "Delete Tournament",
      danger: true,
      run: async () => {
        try {
          await deleteDoc(doc(db, "tournaments", tournament.id));
          toast.success("Tournament deleted");
          router.push("/");
        } catch (error) {
          console.error(error);
          toast.error("Failed to delete tournament");
        }
      },
    });

  if (loading) return <Loader />;
  if (!tournament) return <div>Tournament not found.</div>;

  return (
    <div className="min-h-screen bg-linear-to-b from-[var(--primary)] via-[var(--background)] via-15% to-[var(--background)] py-10">
      {/* header */}
      <div className="relative text-center">
        <button aria-label="Back" onClick={() => (step === "settings" ? router.push(`/edit-tournament/${name}`) : setStep("settings"))} className="absolute -top-2 left-0 flex h-11 w-11 items-center justify-center text-white cursor-pointer">
          <ArrowBack />
        </button>
        <h2 className="text-[20px] font-medium text-[var(--foreground)]">{title}</h2>
      </div>

      <div className="mx-auto w-[90%] space-y-4 pt-6 pb-24">
        {step === "settings" && (
          <>
            <button onClick={() => setEditing(true)} className={row}>
              <span className="text-left">
                Edit Tournament Info
                <br />
                <span className="text-[11px] text-[var(--muted)]">{tournament.name}</span>
              </span>
              <EditOutlined fontSize="small" />
            </button>

            <label className={row}>
              Visibility
              <input type="checkbox" checked={visible} onChange={toggleVisible} className="h-5 w-5 accent-[var(--primary)]" />
            </label>

            {(
              [
                ["Guidelines", () => setStep("guidelines")],
                ["Access control", () => setStep("access")],
              ] as const
            ).map(([label, action]) => (
              <button key={label} onClick={action} className={row}>
                {label}
                <ChevronRight fontSize="small" />
              </button>
            ))}

            <button onClick={askDelete} className={`${row} !text-red-500`}>
              Delete tournament
              <ChevronRight fontSize="small" />
            </button>
          </>
        )}

        {step === "guidelines" && (
          <div className="space-y-5">
            <p className="text-[13px] text-[var(--muted)]">Set the rules and conditions that will govern this {format === "league" ? "league" : "tournament"}.</p>

            <p className={heading}>1. Tournament details</p>
            <textarea name="description" value={details.description} onChange={changeDetail} placeholder="Describe the tournament..." className={`${card} h-24 w-full p-3 text-[13px] text-white`} />
            <Input label="Venue" type="text" name="location" placeholder="Tournament venue" value={details.location} onChange={changeDetail} />
            <div className="grid grid-cols-2 gap-3">
              <Input label="Start date" type="date" name="startDate" value={details.startDate} onChange={changeDetail} />
              <Input label="End date" type="date" name="endDate" value={details.endDate} onChange={changeDetail} />
            </div>
            <Select
              label="Sport"
              name="category"
              value={details.category}
              onChange={changeDetail}
              options={choices([
                ["football", "Football"],
                ["basketball", "Basketball"],
                ["volleyball", "Volleyball"],
                ["tennis", "Tennis"],
                ["chess", "Chess"],
              ])}
            />
            <Select
              label="Format"
              name="format"
              value={details.format}
              onChange={changeDetail}
              disabled={locked}
              options={choices([
                ["league", "League"],
                ["knockout", "Knockout"],
                ["group", "Group stage + Knockout"],
                ["customize", "Customize"],
              ])}
            />
            <Select label="Number of teams" name="numberOfTeams" value={details.numberOfTeams} onChange={changeDetail} disabled={locked} options={options([2, 4, 8, 16, 32], "teams")} />
            <Select
              label="Number of legs"
              name="numberOfLegs"
              value={details.numberOfLegs}
              onChange={changeDetail}
              disabled={locked}
              options={choices([
                ["1", "1 leg"],
                ["2", "2 legs"],
              ])}
            />
            {locked && <p className="text-[11px] text-[var(--muted)]">Format, teams and legs are locked because fixtures exist.</p>}
            <label className="flex items-center gap-2 text-[12px] text-white">
              <input type="checkbox" checked={details.autoMatchups} onChange={(e) => setDetails((p) => ({ ...p, autoMatchups: e.target.checked }))} className="accent-green-600" />
              Automatic matchups
            </label>
            {hasKnockout && (
              <label className="flex items-center gap-2 text-[12px] text-white">
                <input type="checkbox" checked={details.thirdPlace} onChange={(e) => setDetails((p) => ({ ...p, thirdPlace: e.target.checked }))} className="accent-green-600" />
                Play a third place match
              </label>
            )}

            <p className={heading}>2. Team requirements</p>
            <Input label="Minimum squad size" type="number" name="minSquad" placeholder="11 players" value={rules.minSquad} onChange={change} required />
            <Input label="Maximum squad size" type="number" name="maxSquad" placeholder="25 players" value={rules.maxSquad} onChange={change} required />
            <label className="flex items-center gap-2 text-[12px] text-white">
              <input type="checkbox" checked={rules.oneTeam} onChange={(e) => setRules((p) => ({ ...p, oneTeam: e.target.checked }))} className="accent-green-600" />
              Players can only represent one team
            </label>

            <p className={heading}>3. Match rules</p>
            <Select label="Match duration" name="duration" placeholder="Select duration" value={rules.duration} onChange={change} options={options([40, 60, 80, 90], "minutes")} />
            <Select label="Half time break" name="halfTime" placeholder="Select break" value={rules.halfTime} onChange={change} options={options([10, 15, 20], "minutes")} />
            <Select label="Substitution limit" name="subs" placeholder="Select limit" value={rules.subs} onChange={change} options={options([3, 5, 7], "substitutions")} />

            {showDecider && (
              <>
                <p className="text-[12px] text-white">Winner must be determined</p>
                {[
                  ["extra-time", "Extra time and Penalties"],
                  ["penalties", "Straight to Penalties"],
                ].map(([value, label]) => (
                  <label key={value} className={row}>
                    {label}
                    <input type="radio" name="decider" value={value} checked={rules.decider === value} onChange={change} className="accent-[var(--primary)]" />
                  </label>
                ))}
              </>
            )}

            {showPoints && (
              <>
                <p className={heading}>4. League point system</p>
                <div className="grid grid-cols-3 gap-3">
                  <Input label="Win" type="number" name="win" value={rules.win} onChange={change} />
                  <Input label="Draw" type="number" name="draw" value={rules.draw} onChange={change} />
                  <Input label="Loss" type="number" name="loss" value={rules.loss} onChange={change} />
                </div>
              </>
            )}

            <p className={heading}>{showPoints ? "5" : "4"}. Forfeits & disputes</p>
            <div className="grid grid-cols-2 gap-3">
              <Input label="Grace period" type="text" name="grace" placeholder="15 minutes" value={rules.grace} onChange={change} />
              <Input label="Walkover score" type="text" name="walkover" placeholder="3-0" value={rules.walkover} onChange={change} />
            </div>

            <p className={heading}>{showPoints ? "6" : "5"}. Additional guidelines</p>
            <textarea name="extra" value={rules.extra} onChange={change} placeholder="Enter additional rules or instructions..." className={`${card} h-28 w-full p-3 text-[13px] text-white`} />

            <Button type="button" variant="primary" onClick={saveRules} disabled={!complete} className="w-full disabled:opacity-50">
              Save
            </Button>
          </div>
        )}

        {step === "access" && (
          <>
            <div className={`${card} space-y-2 p-4`}>
              <p className="text-[14px] text-white">Invite a Tournament Manager</p>
              <p className="text-[12px] text-[var(--muted)]">Send an invite to someone to help you manage this tournament</p>
            </div>

            <p className={heading}>Current managers ({managers.length})</p>
            {managers.map((m) => (
              <div key={m.id} className={`${card} relative flex items-center justify-between gap-3 p-3`}>
                <div className="min-w-0">
                  <p className="truncate text-[13px] text-white">{m.name}</p>
                  <p className="truncate text-[11px] text-[var(--muted)]">{m.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-full border px-3 text-[11px] ${m.role === "Admin" ? "border-orange-500 text-orange-500" : "border-blue-500 text-blue-500"}`}>{m.role}</span>
                  <button aria-label={`Options for ${m.name}`} onClick={() => setOpenMenu(openMenu === m.id ? null : m.id)} className="text-white">
                    <Menu fontSize="small" />
                  </button>
                </div>
                {openMenu === m.id && (
                  <div className={`${card} absolute right-2 top-full z-10 flex flex-col gap-2 p-3 text-[12px]`}>
                    {m.role !== "Admin" && (
                      <button
                        onClick={() => {
                          askAdmin(m);
                          setOpenMenu(null);
                        }}
                        className="flex items-center gap-2 text-white">
                        <PersonOutline fontSize="small" />
                        Admin Role
                      </button>
                    )}
                    <button
                      onClick={() => {
                        askRemove(m);
                        setOpenMenu(null);
                      }}
                      className="flex items-center gap-2 text-red-500">
                      <DeleteOutline fontSize="small" />
                      Remove Manager
                    </button>
                  </div>
                )}
              </div>
            ))}

            <Button type="button" variant="primary" onClick={invite} className="fixed bottom-4 left-1/2 -translate-x-1/2 !w-[90%]">
              Send Invite
            </Button>
          </>
        )}
      </div>

      {/* bottom sheets */}
      {(editing || confirm) && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/60 backdrop-blur-sm">
          <div className="w-full space-y-4 rounded-t-3xl bg-[#141414] p-5 text-center">
            <button
              aria-label="Close"
              onClick={() => {
                setEditing(false);
                setConfirm(null);
                clearImages();
                setName(tournament.name ?? "");
              }}
              className="ml-auto block text-white">
              <Close />
            </button>

            {confirm ? (
              <>
                <p className="text-[14px] text-white">{confirm.title}</p>
                <p className="text-[12px] text-[var(--muted)]">{confirm.text}</p>
                <Button
                  type="button"
                  variant="primary"
                  onClick={() => {
                    confirm.run();
                    setConfirm(null);
                  }}
                  className={`w-full ${confirm.danger ? "!bg-[#A61F27]" : ""}`}>
                  {confirm.action}
                </Button>
              </>
            ) : (
              <>
                {/* cover image, with the logo sitting on top of it */}
                <div className="relative mb-16">
                  <label aria-label="Change cover image" className="relative flex h-32 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-[#18191B] bg-[#121212]">
                    {cover && <img src={cover} alt="Tournament cover" className="absolute inset-0 h-full w-full object-cover" />}
                    <span className="absolute right-3 top-3 rounded-full bg-black/60 p-1 text-white">
                      <PhotoCameraOutlined fontSize="small" />
                    </span>
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => pickImage(e, setCoverImageFile)} className="hidden" />
                  </label>

                  <label aria-label="Change logo" className="absolute -bottom-12 left-1/2 flex h-24 w-24 -translate-x-1/2 cursor-pointer items-center justify-center overflow-hidden rounded-full border-4 border-[#141414] bg-[#222]">
                    {logo ? <img src={logo} alt="Tournament logo" className="h-full w-full object-cover" /> : <PhotoCameraOutlined className="text-[var(--primary)]" />}
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => pickImage(e, setLogoFile)} className="hidden" />
                  </label>
                </div>
                <p className="text-[11px] text-[var(--muted)]">Tap the banner to change the cover, or the circle to change the logo</p>

                <Input label="Tournament name" type="text" name="name" value={name} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)} />
                <Button type="button" variant="primary" disabled={!name.trim() || updating} onClick={saveInfo} className="w-full disabled:opacity-60">
                  {updating ? "Saving..." : "Save"}
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Page;
