"use client";

import React, { useState } from "react";
import useTournamentInfo from "@/utils/logics/usetournamentinfo";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

function page() {
  const router = useRouter();
  const [step, setStep] = useState(0);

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

  const handleSubmit = async () => {
    if (creating) return;

    try {
      const result = await createTournament();

      if (result) {
        toast.success("Tournament created successfully!");
        router.push("/tournaments");
      } else {
        toast.error("Unable to create tournament. Please try again.");
      }
    } catch (error) {
      console.error("Error creating tournament:", error);
      toast.error("Unable to create tournament. Please try again.");
    }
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
          <div className="relative h-[124px] flex flex-col items-center bg-[#121212] rounded-md border border-[#18191B]">
            {/* cover photo  */}
            <span className="absolute right-3 top-4">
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
            </span>
            {/* logo  */}
            <span className="absolute left-1/2 -translate-x-1/2 -bottom-4 bg-[#141414] w-[120px] h-[120px] rounded-full flex items-center justify-center">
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
            </span>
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
            <Button type="button" variant="primary" onClick={handleSubmit} disabled={creating} className="!w-[90%] mx-auto py-3 flex items-center justify-center gap-2 disabled:opacity-60">
              {creating ? (
                <>
                  <div className="w-5 h-5 border-t-2 border-[var(--primary-foreground)] rounded-full animate-spin" />
                  Creating tournament...
                </>
              ) : (
                "Create Tournament"
              )}
            </Button>

            <button type="button" onClick={handleSubmit} disabled={creating} className="w-[90%] mx-auto text-center backdrop-blur-md text-[var(--primary)] py-3 disabled:opacity-50">
              Do this later
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export default page;
