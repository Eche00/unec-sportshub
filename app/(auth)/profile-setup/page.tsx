"use client";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Link from "next/link";
import React, { useState, useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { departmentOptionsByFaculty } from "./departmentOptionsByFaculty";
import { UserGender } from "@/types/auth.types";
import { useAuth } from "@/utils/logics/auth";
import { validateImage } from "@/utils/logics/uploadImage";

const facultyOptions = [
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

export const classOptions = [
  { label: "100 Level", value: "100" },
  { label: "200 Level", value: "200" },
  { label: "300 Level", value: "300" },
  { label: "400 Level", value: "400" },
  { label: "500 Level", value: "500" },
  { label: "600 Level", value: "600" },
];
function page() {
  const [step, setStep] = useState(0);
  const { handleProfileSetup, isLoading } = useAuth();

  const [profileData, setProfileData] = useState({ name: "", phone: "", gender: "" as UserGender, facultyId: "", departmentId: "", classId: "", sports: "football", position: "", shirtNumber: "" });

  // profile image state
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // cover image state
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  // Derive departments after profileData has been declared
  const departmentOptions = departmentOptionsByFaculty[profileData.facultyId] || [];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    setProfileData((prev) => ({ ...prev, [name]: value }));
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

  // free the preview blob URLs when they change or on unmount
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    return () => {
      if (coverPreview) URL.revokeObjectURL(coverPreview);
    };
  }, [coverPreview]);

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
          {step === 0 && "Personal"}
          {step === 1 && "Academic"}
          {step === 2 && "Sports"}
        </h2>
        <Link href="/get-started" aria-label="Back to get started" className="absolute top-0 right-0 z-30 flex items-center justify-center w-11 h-11 rounded-full cursor-pointer touch-manipulation">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M15.5 8.04045C15.4588 6.87972 15.3216 6.15451 14.8645 5.58671C14.2114 4.77537 13.0944 4.52064 10.8606 4.01122L10.8605 4.01121L9.85915 3.78286C6.4649 3.00882 4.76777 2.6218 3.63388 3.51317C2.5 4.40454 2.5 6.1257 2.5 9.56803V14.432C2.5 17.8743 2.5 19.5955 3.63388 20.4868C4.76777 21.3782 6.4649 20.9912 9.85915 20.2171L10.8605 19.9888C13.0944 19.4794 14.2114 19.2246 14.8645 18.4133C15.3216 17.8455 15.4588 17.1203 15.5 15.9595"
              stroke-width="1.5"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke="white"
            />
            <path d="M18.5 9.01172C18.5 9.01172 21.5 11.2212 21.5 12.0117C21.5 12.8023 18.5 15.0117 18.5 15.0117M21 12.0117H8.5" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="white" />
          </svg>
        </Link>
      </div>

      <div className="flex items-center justify-center">
        <div className="flex items-center justify-center gap-3 py-2">
          {[0, 1, 2].map((item) => (
            <div key={item} className={`rounded-full transition-all duration-300 ${step === item ? "w-[32px] h-[8px] bg-white" : "w-[8px] h-[8px] bg-white/30"}`} />
          ))}
        </div>
      </div>

      {/* step 0 */}
      {step === 0 && (
        <section className="w-[90%] mx-auto">
          <section className=" space-y-5 pt-5">
            <div className="flex flex-col items-center ">
              {/* hidden file inputs */}
              <input ref={coverInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => handleImageChange(e, setCoverFile, setCoverPreview)} className="hidden" />
              <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => handleImageChange(e, setImageFile, setPreviewUrl)} className="hidden" />

              {/* cover photo, with the profile photo sitting on top of it */}
              <div onClick={() => coverInputRef.current?.click()} className="relative w-full h-[124px] mb-[64px] bg-[#121212] rounded-md border border-[#18191B] cursor-pointer">
                {coverPreview && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={coverPreview} alt="Cover preview" className="absolute inset-0 w-full h-full object-cover rounded-md" />
                )}

                {/* cover upload icon */}
                <button
                  type="button"
                  aria-label="Upload cover photo"
                  onClick={(e) => {
                    e.stopPropagation();
                    coverInputRef.current?.click();
                  }}
                  className="absolute right-3 top-4 z-10">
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

                {/* profile photo */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                  aria-label="Upload profile photo"
                  className="absolute left-1/2 -translate-x-1/2 -bottom-[60px] z-10 bg-[#141414] w-[120px] h-[120px] rounded-full flex items-center justify-center overflow-hidden cursor-pointer">
                  {previewUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={previewUrl} alt="Profile preview" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path
                          d="M53.3334 56.0003C52.5681 46.0507 44.6105 38.1736 34.6534 37.5099L32.0001 37.3331C31.0523 37.3589 30.1691 37.3933 29.3355 37.4341C19.4667 37.9179 11.4245 46.1485 10.6667 56.0003"
                          stroke-width="1.5"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          stroke="white"
                        />
                        <path
                          d="M42.6666 18.6664C42.6666 24.5574 37.891 29.333 31.9999 29.333C26.1089 29.333 21.3333 24.5574 21.3333 18.6664C21.3333 12.7753 26.1089 7.99969 31.9999 7.99969C37.891 7.99969 42.6666 12.7753 42.6666 18.6664Z"
                          stroke-width="1.5"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          stroke="white"
                        />
                      </svg>
                    </div>
                  )}
                </button>
              </div>

              <p className="text-[12px] text-[var(--primary)] flex items-center gap-[8px] pt-1" onClick={() => fileInputRef.current?.click()}>
                Upload Image
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M9.33317 4.08333C9.33317 5.372 8.2885 6.41667 6.99984 6.41667C5.71117 6.41667 4.6665 5.372 4.6665 4.08333C4.6665 2.79467 5.71117 1.75 6.99984 1.75C8.2885 1.75 9.33317 2.79467 9.33317 4.08333Z"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke="#FF6201"
                  />
                  <path
                    d="M7.00016 8.16699C4.0835 8.16699 2.3335 9.62533 2.3335 11.0837C2.3335 11.728 2.85583 12.2503 3.50016 12.2503H10.5002C11.1445 12.2503 11.6668 11.728 11.6668 11.0837C11.6668 9.62533 9.91683 8.16699 7.00016 8.16699Z"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke="var(--primary)"
                  />
                </svg>
              </p>
            </div>
            <Input label="Username" type="text" name="name" placeholder="@john_doe" value={profileData.name} onChange={handleChange} required />

            <Input label="Phone" type="tel" name="phone" placeholder="09123456789" value={profileData.phone} onChange={handleChange} required />

            <Select
              label="Gender"
              name="gender"
              value={profileData.gender}
              onChange={handleChange}
              placeholder="Select your gender"
              options={[
                { label: "Male", value: "male" },
                { label: "Female", value: "female" },
              ]}
            />
          </section>
        </section>
      )}
      {/* step 1 */}
      {step === 1 && (
        <section className="w-[90%] mx-auto">
          <section className=" space-y-5 pt-5">
            <Select
              label="Faculty"
              name="facultyId"
              placeholder="Select your faculty"
              options={facultyOptions}
              value={profileData.facultyId}
              onChange={(e) => {
                setProfileData((prev) => ({ ...prev, facultyId: e.target.value, departmentId: "" }));
              }}
            />

            <Select label="Department" name="departmentId" placeholder="Select your department" options={departmentOptions} value={profileData.departmentId} onChange={handleChange} disabled={!profileData.facultyId} />

            <Select label="Current Level" name="classId" placeholder="Select your level" options={classOptions} value={profileData.classId} onChange={handleChange} />
          </section>
        </section>
      )}
      {/* step 2 */}
      {step === 2 && (
        <section className="w-[90%] mx-auto">
          <section className=" space-y-5 pt-5">
            <Select label="Sports" name="sports" value={profileData.sports} onChange={handleChange} placeholder="Pick a sport" options={[{ label: "Football", value: "football" }]} />

            <Select
              label="Position"
              name="position"
              value={profileData.position}
              onChange={handleChange}
              placeholder="Pick a position"
              options={[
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
              ]}
            />

            <Select
              label="Shirt Number"
              name="shirtNumber"
              value={profileData.shirtNumber}
              onChange={handleChange}
              placeholder="Select your shirt number"
              options={Array.from({ length: 22 }, (_, i) => ({ label: `Number ${i + 1}`, value: String(i + 1) }))}
            />
          </section>
        </section>
      )}

      {step < 2 ? (
        <Button type="button" variant="primary" onClick={() => setStep((prev) => prev + 1)} className="fixed bottom-4 left-1/2 -translate-x-1/2 !w-[90%] mx-auto py-3 flex items-center justify-center gap-2">
          Continue
        </Button>
      ) : (
        <Button
          type="button"
          variant="primary"
          onClick={() => handleProfileSetup({ ...profileData, profileImageFile: imageFile, coverImageFile: coverFile })}
          disabled={isLoading}
          className="fixed bottom-4 left-1/2 -translate-x-1/2 !w-[90%] mx-auto py-3 flex items-center justify-center gap-2 disabled:opacity-60">
          {isLoading ? <div className="w-5 h-5 border-t-2 border-[var(--primary-foreground)] rounded-full animate-spin" /> : "Save"}
        </Button>
      )}
    </div>
  );
}

export default page;
