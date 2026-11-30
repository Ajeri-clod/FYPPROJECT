import { z } from "zod";

/** JKM registration categories (Kategori OKU). */
export const disabilityCategories = [
  "Physical",
  "Hearing",
  "Visual",
  "Speech",
  "Learning",
  "Mental",
  "Multiple",
] as const;

/**
 * What an OKU job-seeker fills in on "My Job Matches". Only district, education,
 * skills and experience are ever shown to employers (and only when
 * `openToEmployers` is on). The disability category is private: it lets the
 * agency plan support, and is never scored or shared.
 */
export const seekerProfileSchema = z.object({
  district: z.string().min(1, "Choose your district"),
  education: z.string().trim().min(1, "Add your highest education").max(200),
  skills: z.string().trim().min(1, "Add at least one skill").max(1000),
  experience: z.string().trim().max(1000),
  disabilityCategory: z.string().max(50),
  openToEmployers: z.boolean(),
});

export type SeekerProfileInput = z.infer<typeof seekerProfileSchema>;

export type SeekerProfile = SeekerProfileInput & {
  /** Account email — one profile per job-seeker account. */
  email: string;
  name: string;
  updatedAt: Date;
};

/**
 * A candidate as an employer sees them: no disability category, age, gender or
 * contact details — just what the matcher scores (fair by design).
 */
export type PoolCandidate = {
  id: string;
  label: string;
  /** sample = synthetic; oku-data = real profiles imported on this computer. */
  source: "sample" | "oku-data" | "registered";
  district: string;
  education: string;
  skills: string;
  experience: string;
};

export const emptySeekerProfile: SeekerProfileInput = {
  district: "",
  education: "",
  skills: "",
  experience: "",
  disabilityCategory: "",
  openToEmployers: false,
};

/** Short education level so lists scan quickly. */
export function educationLevel(education: string): string {
  if (/bachelor|ijazah|degree/i.test(education)) return "Degree";
  if (/diploma/i.test(education)) return "Diploma";
  if (/skm/i.test(education)) return "SKM";
  if (/spm/i.test(education)) return "SPM";
  return "Other";
}
