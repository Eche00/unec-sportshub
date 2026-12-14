"use client";

import React, { useEffect, useState } from "react";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import useTournamentInfo from "@/utils/logics/tournaments/useTournamentInfo";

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

function page() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
  const logoPreview = usePreview(logoFile);
  const coverPreview = usePreview(coverImageFile);

  const { createTournament, creating, name, setName, location, setLocation, category, setCategory, format, setFormat, numberOfTeams, setNumberOfTeams, numberOfLegs, setNumberOfLegs, startDate, setStartDate, endDate, setEndDate } =
    useTournamentInfo();

  const handleNext = () => {
    if (step === 0 && !name.trim()) {
      toast.error("Please enter a tournament name");
      return;
    }

    if (step === 1 && !format) {
      toast.error("Please select a tournament format");
      return;
    }

    if (step === 2 && (numberOfTeams < 2 || numberOfLegs < 1)) {
      toast.error("Please select valid tournament settings");
      return;
    }

    if (step === 3) {
      if (!location.trim()) {
        toast.error("Please enter the tournament venue");
        return;
      }

      if (!startDate || !endDate) {
        toast.error("Please select the tournament dates");
        return;
      }

      if (new Date(endDate) < new Date(startDate)) {
        toast.error("End date cannot be before start date");
        return;
      }
    }

    setStep((prev) => Math.min(prev + 1, 4));
  };

  // the hook already shows the success and error messages
  const handleSubmit = async (withImages: boolean) => {
    if (creating) return;

    const result = await createTournament(withImages ? { name, logoFile, coverImageFile } : undefined);
    if (result) router.push("/tournaments");
  };
  return (
    <section className=" bg-linear-to-b from-[var(--primary)] via-[var(--background)] via-15% to-[var(--background)] py-10">
      {/* header */}
      <div className="text-center relative">
        <button onClick={() => setStep(step - 1)} disabled={step === 0} className="absolute top-0 left-0 z-30 flex items-center justify-center w-11 h-11 rounded-full cursor-pointer touch-manipulation">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M5.5 12.002H19" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="white" />
            <path d="M10.9999 18.002C10.9999 18.002 5.00001 13.583 5 12.0019C4.99999 10.4208 11 6.00195 11 6.00195" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="white" />
          </svg>
        </button>

        <h2 className="text-[24px] font-medium tracking-tight text-[var(--foreground)]">
          {step === 0 && "Tournament Name"}
          {step === 1 && "Tournament Format"}
          {step === 2 && "Number of Teams"}
          {step === 3 && "Select Date & Venue"}
          {step === 4 && "Upload Logo"}
        </h2>
        <Link href="/tournaments" aria-label="Back to get started" className="absolute top-0 right-0 z-30 flex items-center justify-center w-11 h-11 rounded-full cursor-pointer touch-manipulation">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12.75 0.75L6.75 6.75M6.75 6.75L0.75 12.75M6.75 6.75L12.75 12.75M6.75 6.75L0.75 0.75" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="white" />
          </svg>
        </Link>
      </div>

      <div className="flex items-center justify-center">
        <div className="flex items-center justify-center gap-3 py-2">
          {[0, 1, 2, 3, 4].map((item) => (
            <div key={item} className={`rounded-full transition-all duration-300 ${step === item ? "w-[32px] h-[8px] bg-white" : "w-[8px] h-[8px] bg-white/30"}`} />
          ))}
        </div>
      </div>

      {/* basic info */}
      {step === 0 && (
        <section className="w-[90%] mx-auto mb-10 flex items-center h-[80vh] ">
          <div className="space-y-4 mb-6 w-full">
            <Input label="Tournament name" placeholder="UNEC Football League" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
        </section>
      )}

      {/* format */}
      {step === 1 && (
        <section className="w-[90%] mx-auto mb-10 flex flex-col  justify-center h-[80vh] gap-[8px]">
          <p className=" text-[16px] text-[var(--muted)] py-2">
            You can always configure te format later in <br /> tournament setup
          </p>

          {/* League  */}
          <div onClick={() => setFormat("league")} className={`bg-[#141414] border rounded-xl flex items-start gap-[12px] p-[12px] cursor-pointer transition-all ${format === "league" ? "border-[var(--primary)]" : "border-[#18191B]"}`}>
            <span>
              <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M0 8C0 3.58172 3.58172 0 8 0H28C32.4183 0 36 3.58172 36 8V28C36 32.4183 32.4183 36 28 36H8C3.58172 36 0 32.4183 0 28V8Z" fill="#0088FF" />
                <path
                  d="M9.66699 15.1428C9.66699 13.347 9.66699 12.4491 10.1552 11.8912C10.6433 11.3333 11.429 11.3333 13.0003 11.3333H23.0003C24.5717 11.3333 25.3573 11.3333 25.8455 11.8912C26.3337 12.4491 26.3337 13.347 26.3337 15.1428V20.8571C26.3337 22.653 26.3337 23.5509 25.8455 24.1087C25.3573 24.6666 24.5717 24.6666 23.0003 24.6666H13.0003C11.429 24.6666 10.6433 24.6666 10.1552 24.1087C9.66699 23.5509 9.66699 22.653 9.66699 20.8571V15.1428Z"
                  stroke-width="1.5"
                  stroke-linejoin="round"
                  stroke="white"
                />
                <path
                  d="M19.6663 18C19.6663 18.9205 18.9201 19.6666 17.9997 19.6666C17.0792 19.6666 16.333 18.9205 16.333 18C16.333 17.0795 17.0792 16.3333 17.9997 16.3333C18.9201 16.3333 19.6663 17.0795 19.6663 18Z"
                  stroke-width="1.5"
                  stroke-linejoin="round"
                  stroke="white"
                />
                <path d="M18 16.3334V12.1667M18 19.6667V23.8334" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="white" />
                <path d="M26.3337 15.5H24.2503C23.7901 15.5 23.417 15.8731 23.417 16.3333V19.6667C23.417 20.1269 23.7901 20.5 24.2503 20.5H26.3337" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="white" />
                <path d="M9.66699 15.5H11.7503C12.2106 15.5 12.5837 15.8731 12.5837 16.3333V19.6667C12.5837 20.1269 12.2106 20.5 11.7503 20.5H9.66699" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="white" />
              </svg>
            </span>

            <p className=" text-[14px] text-white flex flex-col gap-[2px] ">
              League
              <span className=" text-[12px] text-[var(--muted)]">Play against every team, earn points on match results.</span>
            </p>
          </div>
          {/* Knockout  */}
          <div onClick={() => setFormat("knockout")} className={`bg-[#141414] border rounded-xl flex items-start gap-[12px] p-[12px] cursor-pointer transition-all ${format === "knockout" ? "border-[var(--primary)]" : "border-[#18191B]"}`}>
            <span>
              <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M0 8C0 3.58172 3.58172 0 8 0H28C32.4183 0 36 3.58172 36 8V28C36 32.4183 32.4183 36 28 36H8C3.58172 36 0 32.4183 0 28V8Z" fill="#B00020" />
                <path
                  d="M20.5 18C20.5 19.1785 20.5 19.7678 20.9272 20.1339C21.3542 20.5 22.0418 20.5 23.4167 20.5C24.7916 20.5 25.4791 20.5 25.9062 20.1339C26.3333 19.7678 26.3333 19.1785 26.3333 18C26.3333 16.8215 26.3333 16.2322 25.9062 15.8661C25.4791 15.5 24.7916 15.5 23.4167 15.5C22.0418 15.5 21.3542 15.5 20.9272 15.8661C20.5 16.2322 20.5 16.8215 20.5 18Z"
                  stroke-width="1.5"
                  stroke="white"
                />
                <path
                  d="M9.66699 23.8333C9.66699 25.0118 9.66699 25.6011 10.0087 25.9673C10.3504 26.3333 10.9004 26.3333 12.0003 26.3333H13.167C14.2669 26.3333 14.8169 26.3333 15.1586 25.9673C15.5003 25.6011 15.5003 25.0118 15.5003 23.8333C15.5003 22.6548 15.5003 22.0656 15.1586 21.6994C14.8169 21.3333 14.2669 21.3333 13.167 21.3333H12.0003C10.9004 21.3333 10.3504 21.3333 10.0087 21.6994C9.66699 22.0656 9.66699 22.6548 9.66699 23.8333Z"
                  stroke-width="1.5"
                  stroke="white"
                />
                <path
                  d="M9.66699 12.1667C9.66699 13.3452 9.66699 13.9344 10.0087 14.3005C10.3504 14.6667 10.9004 14.6667 12.0003 14.6667H13.167C14.2669 14.6667 14.8169 14.6667 15.1586 14.3005C15.5003 13.9344 15.5003 13.3452 15.5003 12.1667C15.5003 10.9881 15.5003 10.3989 15.1586 10.0328C14.8169 9.66666 14.2669 9.66666 13.167 9.66666H12.0003C10.9004 9.66666 10.3504 9.66666 10.0087 10.0328C9.66699 10.3989 9.66699 10.9881 9.66699 12.1667Z"
                  stroke-width="1.5"
                  stroke="white"
                />
                <path d="M18 18.0008V14.6282C18 13.0666 17.2357 12.3654 15.5 12.1667M18 18.0008V21.3734C18 22.8462 17.3508 23.6179 15.5 23.8333M18 18.0008H20.5" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="white" />
              </svg>
            </span>

            <p className=" text-[14px] text-white flex flex-col gap-[2px] ">
              Knockout
              <span className=" text-[12px] text-[var(--muted)]">Compete in single-elimination matches. The winner advances to the next round</span>
            </p>
          </div>
          {/* Group stage + Knockout  */}
          <div onClick={() => setFormat("group")} className={`bg-[#141414] border rounded-xl flex items-start gap-[12px] p-[12px] cursor-pointer transition-all ${format === "group" ? "border-[var(--primary)]" : "border-[#18191B]"}`}>
            <span>
              <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M0 8C0 3.58172 3.58172 0 8 0H28C32.4183 0 36 3.58172 36 8V28C36 32.4183 32.4183 36 28 36H8C3.58172 36 0 32.4183 0 28V8Z" fill="#6155F5" />
                <path
                  d="M22.3538 10.5C23.5118 10.6282 24.2912 10.9179 24.8729 11.5725C25.9163 12.7468 25.9163 14.6368 25.9163 18.4167C25.9163 22.1966 25.9163 24.0865 24.8729 25.2608C24.2912 25.9155 23.5118 26.2052 22.3538 26.3333M13.6455 26.3333C12.4876 26.2052 11.7082 25.9155 11.1264 25.2608C10.083 24.0865 10.083 22.1966 10.083 18.4167C10.083 14.6368 10.083 12.7468 11.1264 11.5725C11.7082 10.9179 12.4876 10.6282 13.6455 10.5"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke="white"
                />
              </svg>
            </span>

            <p className=" text-[14px] text-white flex flex-col gap-[2px] ">
              Group stage + Knockout
              <span className=" text-[12px] text-[var(--muted)]">Teams play against other teams in their group. Best performing teams advance to the knockout stage</span>
            </p>
          </div>
          {/* Customize  */}
          <div onClick={() => setFormat("customize")} className={`bg-[#141414] border rounded-xl flex items-start gap-[12px] p-[12px] cursor-pointer transition-all ${format === "customize" ? "border-[var(--primary)]" : "border-[#18191B]"}`}>
            <span>
              <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M0 8C0 3.58172 3.58172 0 8 0H28C32.4183 0 36 3.58172 36 8V28C36 32.4183 32.4183 36 28 36H8C3.58172 36 0 32.4183 0 28V8Z" fill="#008000" />
                <path
                  d="M20.9163 18C20.9163 19.6108 19.6105 20.9167 17.9997 20.9167C16.3888 20.9167 15.083 19.6108 15.083 18C15.083 16.3892 16.3888 15.0833 17.9997 15.0833C19.6105 15.0833 20.9163 16.3892 20.9163 18Z"
                  stroke-width="1.5"
                  stroke="white"
                />
                <path
                  d="M25.5095 19.7471C25.9444 19.6298 26.1619 19.5712 26.2477 19.459C26.3337 19.3469 26.3337 19.1665 26.3337 18.8058V17.1943C26.3337 16.8336 26.3337 16.6532 26.2477 16.5411C26.1618 16.4289 25.9444 16.3703 25.5095 16.253C23.8842 15.8147 22.8669 14.1154 23.2864 12.5007C23.4017 12.0567 23.4594 11.8346 23.4043 11.7044C23.3492 11.5742 23.1912 11.4845 22.8751 11.305L21.4378 10.489C21.1277 10.3128 20.9726 10.2248 20.8334 10.2435C20.6942 10.2623 20.5372 10.419 20.223 10.7323C19.007 11.9454 16.995 11.9454 15.7789 10.7322C15.4649 10.4189 15.3078 10.2622 15.1686 10.2434C15.0294 10.2247 14.8743 10.3128 14.5641 10.4889L13.1269 11.3049C12.8108 11.4844 12.6527 11.5741 12.5976 11.7043C12.5426 11.8345 12.6002 12.0566 12.7155 12.5007C13.1348 14.1154 12.1168 15.8147 10.4912 16.253C10.0563 16.3703 9.8388 16.4289 9.75289 16.541C9.66699 16.6532 9.66699 16.8336 9.66699 17.1943V18.8058C9.66699 19.1665 9.66699 19.3469 9.75289 19.459C9.83878 19.5712 10.0563 19.6298 10.4912 19.7471C12.1165 20.1854 13.1337 21.8847 12.7143 23.4993C12.5989 23.9434 12.5412 24.1654 12.5963 24.2957C12.6514 24.4259 12.8094 24.5157 13.1255 24.6951L14.5628 25.5112C14.873 25.6873 15.0281 25.7753 15.1673 25.7566C15.3065 25.7378 15.4636 25.5811 15.7776 25.2678C16.9942 24.0537 19.0077 24.0536 20.2244 25.2677C20.5384 25.5811 20.6954 25.7378 20.8347 25.7565C20.9738 25.7753 21.129 25.6872 21.4392 25.5111L22.8764 24.695C23.1926 24.5156 23.3507 24.4258 23.4057 24.2956C23.4607 24.1653 23.4031 23.9433 23.2877 23.4993C22.868 21.8847 23.8844 20.1855 25.5095 19.7471Z"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke="white"
                />
              </svg>
            </span>

            <p className=" text-[14px] text-white flex flex-col gap-[2px] ">
              Customize
              <span className=" text-[12px] text-[var(--muted)]">Build a format that fits your tournament</span>
            </p>
          </div>
        </section>
      )}

      {/* teams and legs */}
      {step === 2 && (
        <section className="w-[90%] mx-auto mb-10 flex flex-col  justify-center h-[80vh] gap-[8px]">
          <p className=" text-[16px] text-[var(--muted)] py-2">The knockout format works with a preset number of teams</p>

          {/* number of teams */}
          <div className="flex items-center justify-between gap-5  py-[14px]">
            <p className="flex flex-1 w-full py-2 text-white text-[16px] font-medium border-y border-[#18191B]">Number of teams</p>

            <div className="flex flex-col items-center gap-[2px] shrink-0">
              <button type="button" onClick={() => setNumberOfTeams((prev) => Math.min(32, prev * 2))} disabled={numberOfTeams >= 32} className="text-[#B5B5B5] hover:text-white disabled:opacity-30">
                <svg width="20" height="14" viewBox="0 0 20 14" fill="none">
                  <path d="M3 11L10 4L17 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>

              <div className="w-[40px] h-[40px] rounded-xl bg-[#141414] border border-[#18191B] flex items-center justify-center">
                <span className="text-white text-[16px] font-medium tabular-nums">{numberOfTeams}</span>
              </div>

              <button type="button" onClick={() => setNumberOfTeams((prev) => Math.max(2, prev / 2))} disabled={numberOfTeams <= 2} className="text-[#B5B5B5] hover:text-white disabled:opacity-30">
                <svg width="20" height="14" viewBox="0 0 20 14" fill="none">
                  <path d="M3 3L10 10L17 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </div>

          {/* number of legs */}
          <div className="flex items-center justify-between gap-5 py-[14px]">
            <p className="flex flex-1 w-full py-2 text-white text-[16px] font-medium border-y border-[#18191B]">Number of legs</p>

            <div className="flex flex-col items-center gap-[2px] shrink-0">
              <button type="button" onClick={() => setNumberOfLegs((prev) => Math.min(2, prev + 1))} disabled={numberOfLegs >= 2} className="text-[#B5B5B5] hover:text-white disabled:opacity-30">
                <svg width="20" height="14" viewBox="0 0 20 14" fill="none">
                  <path d="M3 11L10 4L17 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>

              <div className="w-[40px] h-[40px] rounded-xl bg-[#141414] border border-[#18191B] flex items-center justify-center">
                <span className="text-white text-[16px] font-medium tabular-nums">{numberOfLegs}</span>
              </div>

              <button type="button" onClick={() => setNumberOfLegs((prev) => Math.max(1, prev - 1))} disabled={numberOfLegs <= 1} className="text-[#B5B5B5] hover:text-white disabled:opacity-30">
                <svg width="20" height="14" viewBox="0 0 20 14" fill="none">
                  <path d="M3 3L10 10L17 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* dates  */}
      {step === 3 && (
        <section className="w-[90%] mx-auto mb-10 flex flex-col  justify-center h-[80vh] gap-[8px]">
          <p className=" text-[16px] text-[var(--muted)] py-2">Specify the city, state, or region in which the tournament will take place.</p>
          <div>
            <Input label="Location" placeholder="Tournament venue" value={location} onChange={(e) => setLocation(e.target.value)} />
            <span className="text-[var(--muted)] text-[12px]">Example "Enugu stadium"</span>
          </div>

          {/* dates */}
          <div className="w-full bg-[#141414] border border-[#202020] rounded-[24px] px-5 py-6 mb-6">
            <div className="flex items-center gap-4">
              {/* timeline */}
              <div className="flex flex-col items-center self-stretch w-4 shrink-0">
                <div className="w-[16px] h-[16px] rounded-full bg-[#FF5A00] shrink-0 mt-[4px]" />
                <div className="w-px flex-1 border-l-2 border-dashed border-[#777] min-h-[38px]" />
                <div className="w-[13px] h-[13px] rounded-full border-2 border-[#B5B5B5] shrink-0 mb-[4px]" />
              </div>

              {/* dates */}
              <div className="flex-1 min-w-0">
                <label className="flex items-center justify-between gap-3 min-h-[72px] cursor-pointer">
                  <span className="text-[#929292] text-[18px] sm:text-[20px]">Start</span>
                  <span className="relative text-white text-[17px] sm:text-[20px] font-medium text-right">
                    {startDate ? new Date(`${startDate}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "Select date"}
                    <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                  </span>
                </label>

                <div className="w-full h-px bg-[#303030]" />

                <label className="flex items-center justify-between gap-3 min-h-[72px] cursor-pointer">
                  <span className="text-[#929292] text-[18px] sm:text-[20px]">End</span>
                  <span className="relative text-white text-[17px] sm:text-[20px] font-medium text-right">
                    {endDate ? new Date(`${endDate}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "Select date"}
                    <input type="date" value={endDate} min={startDate || undefined} onChange={(e) => setEndDate(e.target.value)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                  </span>
                </label>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* images */}
      {step === 4 && (
        <section className="w-[90%] mx-auto mb-10 flex flex-col  justify-center h-[80vh] gap-[8px]">
          <div style={coverPreview ? { backgroundImage: `url(${coverPreview})` } : undefined} className="relative h-[124px] flex flex-col items-center bg-[#121212] bg-cover bg-center rounded-md border border-[#18191B]">
            {/* cover photo  */}
            <label aria-label="Upload cover photo" className="absolute right-3 top-4 cursor-pointer">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M12.9167 14.1667L11.6667 12.9167L8.35858 9.60866C8.07564 9.32575 7.69185 9.16675 7.29167 9.16675C6.89148 9.16675 6.50769 9.32575 6.22472 9.60866L2.5 13.3334M11.6667 12.9167L13.3081 11.2753C13.591 10.9924 13.9748 10.8334 14.375 10.8334C14.7752 10.8334 15.159 10.9924 15.4419 11.2753L17.5 13.3334"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  stroke="white"
                />
                <path
                  d="M9.99967 2.08325C6.4749 2.08325 4.71251 2.08325 3.54364 3.08156C3.37766 3.22332 3.22307 3.3779 3.08132 3.54389C2.08301 4.71275 2.08301 6.47514 2.08301 9.99992C2.08301 13.5247 2.08301 15.2871 3.08132 16.4559C3.22307 16.6219 3.37766 16.7765 3.54364 16.9183C4.71251 17.9166 6.4749 17.9166 9.99967 17.9166C13.5244 17.9166 15.2868 17.9166 16.4557 16.9183C16.6217 16.7765 16.7763 16.6219 16.918 16.4559C17.9163 15.2871 17.9163 13.5247 17.9163 9.99992"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  stroke="white"
                />
                <path d="M17.9163 4.99992H14.9997M14.9997 4.99992H12.083M14.9997 4.99992V2.08325M14.9997 4.99992V7.91659" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" stroke="white" />
              </svg>
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => setCoverImageFile(e.target.files?.[0] ?? null)} />
            </label>
            {/* logo  */}
            <label aria-label="Upload logo" className="absolute left-1/2 -translate-x-1/2 -bottom-4 bg-[#141414] w-[120px] h-[120px] rounded-full flex items-center justify-center cursor-pointer">
              <img src={logoPreview || "/logo.png"} alt="Tournament logo" className="w-[120px] h-[120px] rounded-full object-cover" />
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => setLogoFile(e.target.files?.[0] ?? null)} />
            </label>
          </div>
        </section>
      )}

      {/* footer */}
      {step < 4 ? (
        <Button type="button" variant="primary" onClick={handleNext} className="fixed bottom-4 left-1/2 -translate-x-1/2 !w-[90%] mx-auto py-3 flex items-center justify-center gap-2">
          Next
        </Button>
      ) : (
        <div className="fixed bottom-4 left-0 w-full gap-2">
          <div className="flex flex-col">
            <Button type="button" variant="primary" onClick={() => handleSubmit(true)} disabled={creating} className="!w-[90%] mx-auto py-3 flex items-center justify-center gap-2 disabled:opacity-60">
              {creating ? (
                <>
                  <div className="w-5 h-5 border-t-2 border-[var(--primary-foreground)] rounded-full animate-spin" />
                  Creating tournament...
                </>
              ) : (
                "Create Tournament"
              )}
            </Button>

            <button type="button" onClick={() => handleSubmit(false)} disabled={creating} className="w-[90%] mx-auto text-center backdrop-blur-md text-[var(--primary)] py-3 disabled:opacity-50">
              Do this later
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export default page;
