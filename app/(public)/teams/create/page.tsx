"use client";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "@/utils/logics/auth";
import { useRouter } from "next/navigation";
import { usePlayerInfo } from "@/utils/logics/playerinfo";
import useTeamInfo from "@/utils/logics/useteaminfo";
import { validateImage } from "@/utils/logics/uploadImage";
import toast from "react-hot-toast";

function page() {
  const [step, setStep] = useState(0);
  const [teamName, setTeamName] = useState("");
  const [shortName, setShortName] = useState("");
  const [school, setSchool] = useState("");
  const [gender, setGender] = useState<"male" | "female" | "">("");
  const [selectedPlayers, setSelectedPlayers] = useState<string[]>([]);
  const [submitError, setSubmitError] = useState("");

  // image state
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const { createTeam, addPlayersToTeam, isCreating } = useTeamInfo();

  const router = useRouter();
  const { filteredPlayers, isLoading, error, filters, setFilters } = usePlayerInfo();
  const togglePlayer = (playerId: string) => {
    setSelectedPlayers((prev) => (prev.includes(playerId) ? prev.filter((id) => id !== playerId) : [...prev, playerId]));
  };

  // pick + validate an image, then store the file and a preview URL
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>, setFile: (file: File | null) => void, setPreview: (url: string | null) => void) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      validateImage(file);
    } catch (err) {
      toast.error((err as Error).message);
      e.target.value = "";
      return;
    }

    setFile(file);
    setPreview(URL.createObjectURL(file));
  };

  // free preview blob URLs when they change or on unmount
  useEffect(() => {
    return () => {
      if (logoPreview) URL.revokeObjectURL(logoPreview);
    };
  }, [logoPreview]);

  useEffect(() => {
    return () => {
      if (coverPreview) URL.revokeObjectURL(coverPreview);
    };
  }, [coverPreview]);

  const handleCreateTeam = async () => {
    if (!teamName.trim()) {
      toast.error("Enter a team name.");
      setStep(0);
      return;
    }

    if (!shortName.trim()) {
      toast.error("Enter a team short name.");
      setStep(0);
      return;
    }

    if (shortName.trim().length > 4) {
      toast.error("Team short name cannot exceed 4 characters.");
      setStep(0);
      return;
    }

    if (!school.trim()) {
      toast.error("Enter the school name.");
      setStep(0);
      return;
    }

    if (!gender) {
      toast.error("Select a gender category.");
      setStep(0);
      return;
    }

    try {
      const teamId = await createTeam({ name: teamName, shortName, school, gender, logoFile, coverImageFile: coverFile });

      if (selectedPlayers.length > 0) {
        await addPlayersToTeam(teamId, selectedPlayers);
      }

      toast.success("Team created successfully!");
      router.push("/teams");
    } catch (err) {
      console.error("Error creating team:", err);
      toast.error(err instanceof Error ? err.message : "Unable to create team.");
    }
  };
  return (
    <div className=" bg-linear-to-b from-[var(--primary)] via-[var(--background)] via-15% to-[var(--background)] py-10">
      {/* header */}
      <div className="text-center relative">
        <button onClick={() => setStep(step - 1)} disabled={step === 0} className="absolute top-0 left-0 z-30 flex items-center justify-center w-11 h-11 rounded-full cursor-pointer touch-manipulation">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M5.5 12.002H19" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="white" />
            <path d="M10.9999 18.002C10.9999 18.002 5.00001 13.583 5 12.0019C4.99999 10.4208 11 6.00195 11 6.00195" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="white" />
          </svg>
        </button>

        <h2 className="text-[24px] font-medium tracking-tight text-[var(--foreground)]">
          {step === 0 && "Create Team"}
          {step === 1 && "Add Players"}
        </h2>
        <Link href="/teams" aria-label="Back to get started" className="absolute top-0 right-0 z-30 flex items-center justify-center w-11 h-11 rounded-full cursor-pointer touch-manipulation">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12.75 0.75L6.75 6.75M6.75 6.75L0.75 12.75M6.75 6.75L12.75 12.75M6.75 6.75L0.75 0.75" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="white" />
          </svg>
        </Link>
      </div>

      <div className="flex items-center justify-center">
        <div className="flex items-center justify-center gap-3 py-2">
          {[0, 1].map((item) => (
            <div key={item} className={`rounded-full transition-all duration-300 ${step === item ? "w-[32px] h-[8px] bg-white" : "w-[8px] h-[8px] bg-white/30"}`} />
          ))}
        </div>
      </div>

      {/* step 0 */}
      {step === 0 && (
        <section className="w-[90%] mx-auto mb-10">
          <section className=" space-y-5 pt-5">
            {/* hidden file inputs */}
            <input ref={coverInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => handleImageChange(e, setCoverFile, setCoverPreview)} className="hidden" />
            <input ref={logoInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => handleImageChange(e, setLogoFile, setLogoPreview)} className="hidden" />

            <div onClick={() => coverInputRef.current?.click()} className="relative h-[124px] flex flex-col items-center bg-[#121212] rounded-md border border-[#18191B] cursor-pointer">
              {/* cover preview */}
              {coverPreview && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={coverPreview} alt="Cover preview" className="absolute inset-0 w-full h-full object-cover rounded-md" />
              )}
              {/* cover photo  */}
              <button type="button" aria-label="Upload cover photo" onClick={() => coverInputRef.current?.click()} className="absolute right-3 top-4 z-10">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M12.9167 14.1667L11.6667 12.9167L8.35858 9.60866C8.07564 9.32575 7.69185 9.16675 7.29167 9.16675C6.89148 9.16675 6.50769 9.32575 6.22472 9.60866L2.5 13.3334M11.6667 12.9167L13.3081 11.2753C13.591 10.9924 13.9748 10.8334 14.375 10.8334C14.7752 10.8334 15.159 10.9924 15.4419 11.2753L17.5 13.3334"
                    stroke-width="1.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke="white"
                  />
                  <path
                    d="M9.99967 2.08325C6.4749 2.08325 4.71251 2.08325 3.54364 3.08156C3.37766 3.22332 3.22307 3.3779 3.08132 3.54389C2.08301 4.71275 2.08301 6.47514 2.08301 9.99992C2.08301 13.5247 2.08301 15.2871 3.08132 16.4559C3.22307 16.6219 3.37766 16.7765 3.54364 16.9183C4.71251 17.9166 6.4749 17.9166 9.99967 17.9166C13.5244 17.9166 15.2868 17.9166 16.4557 16.9183C16.6217 16.7765 16.7763 16.6219 16.918 16.4559C17.9163 15.2871 17.9163 13.5247 17.9163 9.99992"
                    stroke-width="1.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke="white"
                  />
                  <path d="M17.9163 4.99992H14.9997M14.9997 4.99992H12.083M14.9997 4.99992V2.08325M14.9997 4.99992V7.91659" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="white" />
                </svg>
              </button>
              {/* logo  */}
              <button
                type="button"
                aria-label="Upload team logo"
                onClick={(e) => {
                  e.stopPropagation();
                  logoInputRef.current?.click();
                }}
                className="absolute left-1/2 -translate-x-1/2 -bottom-4 z-10 bg-[#141414] w-[120px] h-[120px] rounded-full flex items-center justify-center overflow-hidden cursor-pointer">
                {logoPreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={logoPreview} alt="Team logo preview" className="w-full h-full object-cover" />
                ) : (
                  <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <g clip-path="url(#clip0_742_65288)">
                      <path
                        d="M58.5266 0.00687314C57.4229 0.0333846 55.5683 0.130417 54.54 0.215253C53.4795 0.302741 51.6861 0.489382 51.4955 0.531801L51.3726 0.558842V5.04193L50.5671 5.16177C48.7748 5.42847 45.8198 6.05626 43.8909 6.58013C42.4607 6.96879 40.0239 7.74399 39.0715 8.11355C38.9814 8.14855 38.976 8.01652 38.976 5.78214V3.41307L38.8531 3.44912C38.4796 3.55888 36.2416 4.39293 35.3596 4.75243C33.3576 5.56686 31.289 6.52605 29.4054 7.51333L28.5999 7.9354V15.3602C28.5999 21.6959 28.6114 22.7808 28.6764 22.7569C28.7184 22.741 29.0439 22.5157 29.4 22.2564C34.1358 18.8009 39.93 16.0097 45.7641 14.3734C53.6848 12.1513 62.2756 11.8363 70.4219 13.4689C77.5797 14.9031 84.589 17.9477 90.4274 22.1583C90.8971 22.4971 91.2968 22.7744 91.3149 22.7744C91.3329 22.7744 91.3476 19.4356 91.3476 15.3549V7.9354L90.6787 7.57696C88.0552 6.17079 84.5852 4.65858 81.6133 3.62675L81.0262 3.42261V5.78108C81.0262 7.07855 81.0153 8.13954 81.0022 8.13954C80.9891 8.13954 80.5773 7.99903 80.0875 7.82776C76.6656 6.62891 72.6347 5.63155 69.2167 5.13738L68.575 5.04459V0.558842L68.4521 0.532331C67.965 0.426285 64.975 0.162761 63.3597 0.0832262C62.168 0.0243707 59.5303 -0.0169872 58.5266 0.00687314ZM97.6301 22.9727L97.6322 28.4208L98.127 28.9511C102.744 33.9007 106.408 40 108.623 46.4221C111.448 54.6168 112.019 63.5082 110.265 72.0306C108.655 79.8547 105.078 87.2599 99.9062 93.4705C98.2958 95.4047 95.8934 97.856 94.0787 99.417C88.0874 104.571 81.1589 108.226 73.5178 110.263C67.6815 111.819 61.3243 112.352 55.1959 111.799C42.0435 110.613 29.9264 104.56 21.234 94.8358C14.1816 86.946 9.88976 77.1739 8.91387 66.784C8.64792 63.952 8.64846 60.5368 8.91496 57.6641C9.76416 48.5165 13.245 39.7365 18.9431 32.3694C19.789 31.2761 20.9124 29.9463 21.7556 29.0396L22.2656 28.4913V23.0347C22.2656 20.0336 22.2504 17.5782 22.2312 17.5782C22.2121 17.5782 21.9849 17.751 21.7261 17.962C19.4215 19.8401 16.9001 22.2611 14.8615 24.5523C6.81518 33.5953 1.83032 44.9905 0.724996 56.8676C0.53932 58.8613 0.504369 59.7139 0.504369 62.223C0.504369 64.732 0.53932 65.5846 0.724996 67.5783C1.76533 78.755 6.21883 89.4768 13.4777 98.2781C20.44 106.72 29.5878 113.06 40.0201 116.673C48.9506 119.766 58.644 120.724 68.1927 119.456C79.1023 118.008 89.5597 113.522 98.0254 106.657C99.5092 105.454 100.412 104.647 102.027 103.079C104.097 101.072 105.549 99.4764 107.195 97.4037C113.743 89.1576 117.931 79.0975 119.113 68.7713C119.611 64.4271 119.627 60.662 119.168 56.1784C118.675 51.3623 117.385 46.1358 115.547 41.4984C114.309 38.3759 112.519 34.852 110.762 32.0778C107.475 26.8874 103.417 22.2776 98.6114 18.2759C98.1161 17.8634 97.6918 17.5251 97.6694 17.5251C97.647 17.5251 97.6295 19.9764 97.6306 22.9727M55.6868 20.0766C49.1805 20.7219 43.1652 22.6477 37.6211 25.8603C32.1474 29.0327 27.3215 33.4787 23.7565 38.633C18.1447 46.7482 15.6261 56.4042 16.5599 66.2257C17.3485 74.519 20.7376 82.543 26.1681 88.9725C28.4208 91.6396 31.0601 94.0977 33.8693 96.145C40.0218 100.629 47.3887 103.469 55.0037 104.293C55.4242 104.339 55.8725 104.387 56.0003 104.401L56.2324 104.427V96.3873L55.618 96.3199C55.28 96.2828 54.5804 96.1837 54.0633 96.0993C43.033 94.304 33.4608 87.4465 28.3853 77.7046C26.4046 73.9029 25.2004 69.8503 24.7455 65.4563C24.6297 64.3375 24.5828 61.2808 24.6631 60.101C24.9645 55.673 26.0114 51.6672 27.8982 47.7201C31.929 39.2879 39.4746 32.703 48.5312 29.713C50.9472 28.9155 53.6826 28.3132 55.8643 28.099L56.233 28.0629V24.0395C56.233 21.8264 56.2144 20.0193 56.192 20.023C56.1696 20.0268 55.9419 20.0506 55.6868 20.0761M63.66 62.232V104.41L64.602 104.315C65.9083 104.183 67.2436 103.985 68.6569 103.714C69.7966 103.495 71.4557 103.114 71.7642 103L71.9062 102.948V66.0942H76.2205V58.2998H71.9062V29.8721L72.0291 29.9081C72.5719 30.0682 74.9093 31.0417 75.8251 31.4898C76.0414 31.5953 76.2309 31.6817 76.2472 31.6817C76.2636 31.6817 76.2702 29.7103 76.2625 27.3004L76.2483 22.9192L75.7022 22.7113C74.0699 22.0899 71.6223 21.3762 69.6677 20.952C67.8967 20.5681 65.4589 20.1885 64.1215 20.0883L63.6606 20.0538V62.232M81.4631 62.223V99.0766L81.6406 98.988C82.0152 98.8014 83.221 98.0766 84.0844 97.5188C88.2228 94.8438 91.7692 91.6025 94.7985 87.727C98.8468 82.5477 101.632 76.4241 102.842 70.0476C102.984 69.3026 103.307 67.2071 103.307 67.0348C103.307 66.9473 103.102 66.942 99.7588 66.942H96.2102L96.1856 67.0613C96.1719 67.1271 96.096 67.5746 96.0174 68.0555C95.4527 71.4977 94.307 74.8939 92.6015 78.1829C91.8801 79.5742 91.3373 80.4814 90.3996 81.8653L89.6826 82.9231L89.6689 72.5731C89.6613 66.8805 89.6613 57.5654 89.6689 51.8734L89.6826 41.5244L90.3493 42.5037C92.7599 46.0441 94.4168 49.6767 95.438 53.6598C95.6941 54.6587 95.9519 55.8984 96.0889 56.7881L96.1867 57.4244L99.7473 57.4382C102.129 57.4472 103.308 57.4339 103.308 57.3979C103.308 57.259 103.069 55.6842 102.921 54.8528C101.693 47.9274 98.6256 41.3314 94.058 35.791C92.3334 33.6993 90.0692 31.4548 87.9301 29.7162C86.9072 28.8848 85.359 27.757 84.2493 27.0353C83.3974 26.4807 82.0212 25.6488 81.6389 25.4568L81.4642 25.3694V62.223M55.2467 35.5789C53.7482 35.8318 52.0099 36.2682 50.7386 36.711C49.9429 36.9883 48.8048 37.4363 48.4078 37.6293L48.0916 37.7831L48.1074 57.6052L48.1233 77.4273L47.6045 76.9994C45.9066 75.5985 44.8515 74.4792 43.7648 72.9262C41.6797 69.9474 40.5777 66.7252 40.3953 63.0735C40.3669 62.5035 40.3429 57.7844 40.3423 52.586C40.3418 47.3214 40.3205 43.1347 40.2943 43.1347C40.1796 43.1347 38.6314 44.8362 37.8532 45.8161C35.1543 49.217 33.2681 53.4127 32.5401 57.6365C32.2365 59.3974 32.178 60.1461 32.1802 62.2495C32.1819 64.2914 32.2337 64.9823 32.5079 66.6239C33.6509 73.4739 37.5184 79.649 43.3181 83.8823C45.6707 85.5997 48.3078 86.9439 51.1083 87.8537C52.6128 88.3426 54.7759 88.8416 55.991 88.9799L56.2887 89.0139V35.4458L56.1385 35.4501C56.056 35.4522 55.6552 35.5105 55.2478 35.5789M0.5 62.223C0.5 63.2585 0.507099 63.6816 0.516383 63.1641C0.525121 62.6466 0.525121 61.7993 0.516383 61.2818C0.507645 60.7643 0.5 61.1874 0.5 62.223Z"
                        fill-rule="evenodd"
                        clip-rule="evenodd"
                        fill="#FF9D00"
                      />
                    </g>
                    <defs>
                      <clipPath id="clip0_742_65288">
                        <rect width="119" height="120" fill="white" transform="translate(0.5)" />
                      </clipPath>
                    </defs>
                  </svg>
                )}
              </button>
            </div>
            <Input label="Team name" type="text" name="name" placeholder="ENFORCERS" value={teamName} onChange={(e) => setTeamName(e.target.value)} required />
            <section>
              <Input label="Team short name" type="text" name="shortName" placeholder="ENF" value={shortName} onChange={(e) => setShortName(e.target.value.slice(0, 4))} required />
              <span className=" text-[var(--muted)] text-[12px]">Maximum of 4 letters</span>
            </section>
            <section>
              <Input label="School" type="text" name="school" placeholder="UNEC/ESUT..." value={school} onChange={(e) => setSchool(e.target.value)} required />
              <span className=" text-[var(--muted)] text-[12px]">School where team is located.</span>
            </section>
            <section>
              <Select
                label="Gender category"
                name="gender"
                value={gender}
                onChange={(e) => setGender(e.target.value as "male" | "female")}
                placeholder="Male/Female..."
                options={[
                  { label: "Male", value: "male" },
                  { label: "Female", value: "female" },
                ]}
              />
              <span className=" text-[var(--muted)] text-[12px]">Male or Female team</span>
            </section>
          </section>
        </section>
      )}
      {submitError && <p className="w-[90%] mx-auto text-center text-red-500 text-sm mb-3">{submitError}</p>}
      {step === 1 && (
        <section className="w-[90%] mx-auto pb-20">
          {/* search  */}
          <div className=" bg-[#141414] flex flex-1 items-center gap-2 px-[16px] h-[42px] rounded-[24px] my-3">
            <span>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M11.3333 11.3333L13.9999 14" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="#8C8C8C" />
                <path
                  d="M12.6667 7.33333C12.6667 4.38781 10.2789 2 7.33333 2C4.38781 2 2 4.38781 2 7.33333C2 10.2789 4.38781 12.6667 7.33333 12.6667C10.2789 12.6667 12.6667 10.2789 12.6667 7.33333Z"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke="#8C8C8C"
                />
              </svg>
            </span>
            <input
              value={filters.search || ""}
              onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
              type="text"
              placeholder="Search ..."
              className="bg-transparent text-[var(--foreground)] placeholder:text-[var(--muted)] outline-none w-full"
            />
          </div>
          {/* players  */}
          <div className="flex flex-col gap-[8px] w-full">
            {filteredPlayers.map((player) => (
              <div
                onClick={() => togglePlayer(player.uid)}
                key={player.uid}
                className={`p-[12px] bg-[#141414] rounded-xl flex items-center justify-between cursor-pointer ${selectedPlayers.includes(player.uid) ? "border border-[var(--primary)]" : "border border-transparent"}`}>
                <div className=" flex items-center  gap-[8px]">
                  <img src={player?.profileImage || (player?.gender === "male" ? "/male.png" : "/female.png")} alt="" className="w-[32px] h-[32px] object-cover rounded-full" />
                  <p className="text-white text-[18px] ">{player.shirtNumber}</p>
                  <p className="text-white text-[12px] flex flex-col">
                    {player.fullName}
                    <span className="text-[var(--muted)] text-[10px] ">{player.position}</span>
                  </p>
                </div>
                <div>
                  {selectedPlayers.includes(player.uid) ? (
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path
                        d="M7.33301 12.8395L9.05689 14.6379C9.50134 15.1016 9.72356 15.3334 9.9997 15.3334C10.2758 15.3334 10.4981 15.1016 10.9425 14.6379L16.6663 8.66675"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        stroke="#008000"
                      />
                    </svg>
                  ) : (
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12.001 7.33325V16.6679" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="white" />
                      <path d="M16.6677 12.0012H7.33301" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="white" />
                    </svg>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        // button
      )}
      {step < 1 ? (
        <Button type="button" variant="primary" onClick={() => setStep((prev) => prev + 1)} className="fixed bottom-4 left-1/2 -translate-x-1/2 !w-[90%] mx-auto py-3 flex items-center justify-center gap-2">
          Next
        </Button>
      ) : (
        <div className="fixed bottom-4 left-0 w-full gap-2">
          <div className="flex flex-col">
            <Button type="button" variant="primary" disabled={isLoading || isCreating} onClick={handleCreateTeam} className="!w-[90%] mx-auto py-3 flex items-center justify-center gap-2 disabled:opacity-60">
              {isCreating ? <div className="w-5 h-5 border-t-2 border-[var(--primary-foreground)] rounded-full animate-spin" /> : "Confirm"}
            </Button>
            <span className=" w-[90%] mx-auto text-center backdrop-blur-md text-[var(--primary)] py-3">Do this later</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default page;
