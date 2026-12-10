"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import { useAuth } from "@/utils/logics/auth";
import { validateImage } from "@/utils/logics/uploadImage";
import { departmentOptionsByFaculty } from "@/app/(auth)/profile-setup/departmentOptionsByFaculty";

type Option = { label: string; value: string };

const facultyOptions: Option[] = [
  { label: "Faculty of Agriculture", value: "agriculture" },
  { label: "Faculty of Arts", value: "arts" },
  { label: "Faculty of Biological Sciences", value: "biological-sciences" },
  { label: "Faculty of Biomedical Sciences", value: "biomedical-sciences" },
  { label: "Faculty of Business Administration", value: "business-administration" },
  { label: "Faculty of Dentistry", value: "dentistry" },
  { label: "Faculty of Education", value: "education" },
  { label: "Faculty of Engineering", value: "engineering" },
  { label: "Faculty of Environmental Studies", value: "environmental-studies" },
  { label: "Faculty of Health Sciences", value: "health-sciences" },
  { label: "Faculty of Law", value: "law" },
  { label: "Faculty of Medical Sciences", value: "medical-sciences" },
  { label: "Faculty of Pharmaceutical Sciences", value: "pharmaceutical-sciences" },
  { label: "Faculty of Physical Sciences", value: "physical-sciences" },
  { label: "Faculty of Social Sciences", value: "social-sciences" },
  { label: "Faculty of Veterinary Medicine", value: "veterinary-medicine" },
  { label: "Faculty of Vocational Technical Education", value: "vocational-technical-education" },
];

const classOptions: Option[] = [
  { label: "100 Level", value: "100" },
  { label: "200 Level", value: "200" },
  { label: "300 Level", value: "300" },
  { label: "400 Level", value: "400" },
  { label: "500 Level", value: "500" },
  { label: "600 Level", value: "600" },
];

const genderOptions: Option[] = [
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
];

const sportOptions: Option[] = [{ label: "Football", value: "football" }];

const positionOptions: Option[] = [
  { label: "Goalkeeper (GK)", value: "GK" },
  { label: "Right Back (RB)", value: "RB" },
  { label: "Left Back (LB)", value: "LB" },
  { label: "Centre Back (CB)", value: "CB" },
  { label: "Sweeper (SW)", value: "SW" },
  { label: "Right Wing Back (RWB)", value: "RWB" },
  { label: "Left Wing Back (LWB)", value: "LWB" },
  { label: "Defensive Midfielder (CDM)", value: "CDM" },
  { label: "Central Midfielder (CM)", value: "CM" },
  { label: "Attacking Midfielder (CAM)", value: "CAM" },
  { label: "Right Midfielder (RM)", value: "RM" },
  { label: "Left Midfielder (LM)", value: "LM" },
  { label: "Right Winger (RW)", value: "RW" },
  { label: "Left Winger (LW)", value: "LW" },
  { label: "Centre Forward (CF)", value: "CF" },
  { label: "Striker (ST)", value: "ST" },
  { label: "Second Striker (SS)", value: "SS" },
];

const legOptions: Option[] = [
  { label: "Right foot", value: "right" },
  { label: "Left foot", value: "left" },
  { label: "Both feet", value: "both" },
];

const shirtOptions: Option[] = Array.from({ length: 22 }, (_, i) => ({ label: `Number ${i + 1}`, value: String(i + 1) }));

// "social-sciences" -> "Social Sciences"
const prettify = (value: string) =>
  /^[a-z0-9-]+$/.test(value)
    ? value
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ")
    : value;

// Make sure the stored value always shows in a locked select, even if it isn't in the option list.
const withCurrent = (options: Option[], current: string): Option[] => {
  if (!current || options.some((o) => o.value === current)) return options;
  return [{ label: prettify(current), value: current }, ...options];
};

const str = (v: unknown) => (v === undefined || v === null ? "" : String(v));
const noop = () => {};

interface EditProfileProps {
  userInfo: any;
  player: any;
}

function EditProfile({ userInfo, player }: EditProfileProps) {
  const router = useRouter();
  const { handleProfileSetup, isLoading } = useAuth();

  const [step, setStep] = useState(0);

  // Merge once per prop change (a new object every render would cause update loops).
  const user = useMemo(() => ({ ...(userInfo || {}), ...(player || {}) }), [userInfo, player]);

  // Editable values
  const initialName = str(user.fullName || user.name);
  const initialFoot = str(user.preferredFoot || user.leg);
  const initialPosition = str(user.position);

  const [form, setForm] = useState({ name: initialName, preferredFoot: initialFoot, position: initialPosition });

  useEffect(() => {
    setForm({ name: initialName, preferredFoot: initialFoot, position: initialPosition });
  }, [initialName, initialFoot, initialPosition]);

  // Locked values (displayed, never changed)
  const locked = {
    username: user.username ? `@${str(user.username).replace(/^@/, "")}` : "",
    phone: str(user.phone),
    gender: str(user.gender),
    facultyId: str(user.facultyId ?? user.faculty),
    departmentId: str(user.departmentId ?? user.department),
    classId: str(user.classId),
    sports: str(user.sports) || "football",
    shirtNumber: str(user.shirtNumber),
  };

  const departmentOptions = withCurrent((departmentOptionsByFaculty as Record<string, Option[]>)[locked.facultyId] || [], locked.departmentId);

  // Images
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [coverImage, setCoverImage] = useState<File | null>(null);
  const [profilePreview, setProfilePreview] = useState<string | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const profileInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const profileSrc = profilePreview || str(user.profileImage);
  const coverSrc = coverPreview || str(user.coverImage);

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    return () => {
      if (profilePreview) URL.revokeObjectURL(profilePreview);
    };
  }, [profilePreview]);

  useEffect(() => {
    return () => {
      if (coverPreview) URL.revokeObjectURL(coverPreview);
    };
  }, [coverPreview]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>, setFile: (f: File | null) => void, setPreview: (url: string | null) => void) => {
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
    e.target.value = "";
  };

  const handleSave = async () => {
    if (!userInfo) {
      toast.error("Please sign in to update your profile.");
      return;
    }

    if (!form.name.trim()) {
      toast.error("Please enter your full name.");
      setStep(0);
      return;
    }

    // Same shape as the setup page's profileData. Only editable fields come from `form`;
    // everything else is sent back unchanged.
    const payload = {
      ...user,
      name: form.name.trim(),
      preferredFoot: form.preferredFoot,
      position: form.position,
      profileImageFile: profileImage,
      coverImageFile: coverImage,
      phone: locked.phone,
      gender: locked.gender,
      facultyId: locked.facultyId,
      departmentId: locked.departmentId,
      classId: locked.classId,
      sports: locked.sports,
      shirtNumber: locked.shirtNumber,
    };

    try {
      setSaving(true);
      await handleProfileSetup(payload);
      toast.success("Profile updated successfully!");
    } catch (error) {
      console.error("Profile update error:", error);
      toast.error(error instanceof Error ? error.message : "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const busy = saving || isLoading;

  const lockNote = (text: string) => (
    <div className="flex items-center gap-2 p-3 rounded-xl bg-white/[0.04] border border-white/[0.06]">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="shrink-0">
        <rect x="5" y="10" width="14" height="11" rx="2" stroke="white" strokeOpacity=".6" strokeWidth="1.5" />
        <path d="M8 10V7A4 4 0 0 1 16 7V10" stroke="white" strokeOpacity=".6" strokeWidth="1.5" />
      </svg>
      <p className="text-[12px] text-white/60">{text}</p>
    </div>
  );

  return (
    <div className="min-h-screen pb-28">
      {/* step dots */}
      <div className="flex items-center justify-center">
        <div className="flex items-center justify-center gap-3 py-2">
          {[0, 1, 2].map((item) => (
            <button type="button" key={item} aria-label={`Go to step ${item + 1}`} onClick={() => setStep(item)} className={`rounded-full transition-all duration-300 ${step === item ? "w-[32px] h-[8px] bg-white" : "w-[8px] h-[8px] bg-white/30"}`} />
          ))}
        </div>
      </div>

      {/* step 0: personal */}
      {step === 0 && (
        <section className="w-[90%] mx-auto">
          <section className="space-y-5 pt-5">
            <div className="flex flex-col items-center">
              <input ref={coverInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => handleImageChange(e, setCoverImage, setCoverPreview)} className="hidden" />
              <input ref={profileInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => handleImageChange(e, setProfileImage, setProfilePreview)} className="hidden" />

              {/* cover photo with profile photo on top */}
              <div onClick={() => coverInputRef.current?.click()} className="relative w-full h-[124px] mb-[64px] bg-[#121212] rounded-md border border-[#18191B] cursor-pointer">
                {coverSrc && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={coverSrc} alt="Cover" className="absolute inset-0 w-full h-full object-cover rounded-md" />
                )}

                <button
                  type="button"
                  aria-label="Change cover photo"
                  onClick={(e) => {
                    e.stopPropagation();
                    coverInputRef.current?.click();
                  }}
                  className="absolute right-3 top-4 z-10">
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
                </button>

                <button
                  type="button"
                  aria-label="Change profile photo"
                  onClick={(e) => {
                    e.stopPropagation();
                    profileInputRef.current?.click();
                  }}
                  className="absolute left-1/2 -translate-x-1/2 -bottom-[60px] z-10 bg-[#141414] w-[120px] h-[120px] rounded-full flex items-center justify-center overflow-hidden cursor-pointer">
                  {profileSrc ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={profileSrc} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path
                          d="M53.3334 56.0003C52.5681 46.0507 44.6105 38.1736 34.6534 37.5099L32.0001 37.3331C31.0523 37.3589 30.1691 37.3933 29.3355 37.4341C19.4667 37.9179 11.4245 46.1485 10.6667 56.0003"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          stroke="white"
                        />
                        <path
                          d="M42.6666 18.6664C42.6666 24.5574 37.891 29.333 31.9999 29.333C26.1089 29.333 21.3333 24.5574 21.3333 18.6664C21.3333 12.7753 26.1089 7.99969 31.9999 7.99969C37.891 7.99969 42.6666 12.7753 42.6666 18.6664Z"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          stroke="white"
                        />
                      </svg>
                    </div>
                  )}
                </button>
              </div>

              <button type="button" className="text-[12px] text-[var(--primary)] flex items-center gap-[8px] pt-1" onClick={() => profileInputRef.current?.click()}>
                Change Image
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M9.33317 4.08333C9.33317 5.372 8.2885 6.41667 6.99984 6.41667C5.71117 6.41667 4.6665 5.372 4.6665 4.08333C4.6665 2.79467 5.71117 1.75 6.99984 1.75C8.2885 1.75 9.33317 2.79467 9.33317 4.08333Z"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    stroke="var(--primary)"
                  />
                  <path
                    d="M7.00016 8.16699C4.0835 8.16699 2.3335 9.62533 2.3335 11.0837C2.3335 11.728 2.85583 12.2503 3.50016 12.2503H10.5002C11.1445 12.2503 11.6668 11.728 11.6668 11.0837C11.6668 9.62533 9.91683 8.16699 7.00016 8.16699Z"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    stroke="var(--primary)"
                  />
                </svg>
              </button>
            </div>

            {/* editable */}
            <Input label="Full name" type="text" name="name" placeholder="Enter your full name" value={form.name} onChange={handleChange} required />

            {/* locked, shown with their real values */}
            <Input label="Username" type="text" name="username" value={locked.username} onChange={noop} disabled />
            <Input label="Phone" type="tel" name="phone" value={locked.phone} onChange={noop} disabled />
            <Select label="Gender" name="gender" value={locked.gender} onChange={noop} placeholder="Gender" options={withCurrent(genderOptions, locked.gender)} disabled />

            {lockNote("Username, phone and gender can't be changed here.")}
          </section>
        </section>
      )}

      {/* step 1: academic (all locked) */}
      {step === 1 && (
        <section className="w-[90%] mx-auto">
          <section className="space-y-5 pt-5">
            <Select label="Faculty" name="facultyId" value={locked.facultyId} onChange={noop} placeholder="Faculty" options={withCurrent(facultyOptions, locked.facultyId)} disabled />
            <Select label="Department" name="departmentId" value={locked.departmentId} onChange={noop} placeholder="Department" options={departmentOptions} disabled />
            <Select label="Current Level" name="classId" value={locked.classId} onChange={noop} placeholder="Level" options={withCurrent(classOptions, locked.classId)} disabled />

            {lockNote("Academic information is managed separately and can't be changed here.")}
          </section>
        </section>
      )}

      {/* step 2: sports */}
      {step === 2 && (
        <section className="w-[90%] mx-auto">
          <section className="space-y-5 pt-5">
            <Select label="Sports" name="sports" value={locked.sports} onChange={noop} placeholder="Sport" options={withCurrent(sportOptions, locked.sports)} disabled />

            {/* editable */}
            <Select label="Position" name="position" value={form.position} onChange={handleChange} placeholder="Pick a position" options={positionOptions} />
            <Select label="Preferred Leg" name="preferredFoot" value={form.preferredFoot} onChange={handleChange} placeholder="Select preferred leg" options={legOptions} />

            {/* locked */}
            <Select label="Shirt Number" name="shirtNumber" value={locked.shirtNumber} onChange={noop} placeholder="Shirt number" options={withCurrent(shirtOptions, locked.shirtNumber)} disabled />

            {lockNote("Sport and shirt number can't be changed here.")}
          </section>
        </section>
      )}
      {/* bottom action bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 bg-gradient-to-t from-[var(--background)] via-[var(--background)]/90 to-transparent pt-6 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="w-[90%] max-w-md mx-auto flex items-center gap-3">
          <button
            type="button"
            onClick={() => (step === 0 ? router.back() : setStep((s) => s - 1))}
            disabled={busy}
            className="h-12 px-6 shrink-0 rounded-xl border border-white/15 bg-white/[0.04] text-sm font-medium text-[var(--foreground)] hover:bg-white/10 active:scale-[0.98] transition disabled:opacity-50 touch-manipulation">
            {step === 0 ? "Cancel" : "Back"}
          </button>

          {step < 2 ? (
            <Button type="button" variant="primary" onClick={() => setStep((prev) => prev + 1)} className="!w-auto flex-1 h-12 flex items-center justify-center gap-2">
              Continue
            </Button>
          ) : (
            <Button type="button" variant="primary" onClick={handleSave} disabled={busy} className="!w-auto flex-1 h-12 flex items-center justify-center gap-2 disabled:opacity-60">
              {busy ? (
                <>
                  <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-[var(--primary-foreground)] animate-spin" />
                  Saving...
                </>
              ) : (
                "Save changes"
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export default EditProfile;
