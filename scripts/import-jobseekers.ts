/**
 * Load real OKU job-seeker profiles into the dashboard — on THIS computer only.
 *
 *   bun run import-jobseekers private-data/oku-jobseekers.csv
 *   bun run import-jobseekers --clear      (back to the sample profiles)
 *
 * Reads a CSV (in Excel: File > Save As > "CSV UTF-8") and writes
 * src/data/jobseekers-local.json, which is git-ignored and never uploaded.
 *
 * Only the columns the matcher needs are kept: district, education, skills,
 * experience, disability category and age. Names, IC numbers, addresses,
 * phone numbers and every other column are dropped, and each person gets a
 * new ID (OKU-0001, OKU-0002, ...). Column names may be English or Malay.
 */
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseCsv } from "./import-jobs";

const OUT = join(process.cwd(), "src", "data", "jobseekers-local.json");

/** Accepted column names for each field (compared in lower case). */
export const COLUMNS = {
  skills: ["skills", "skill", "kemahiran"],
  education: [
    "education",
    "pendidikan",
    "tahap pendidikan",
    "kelayakan",
    "kelayakan akademik",
  ],
  experience: [
    "experience",
    "work experience",
    "pengalaman",
    "pengalaman kerja",
  ],
  district: ["district", "daerah", "cawangan/daerah", "cawangan"],
  disabilityCategory: [
    "disability category",
    "disability",
    "kategori",
    "kategori ketidakupayaan",
  ],
  age: ["age", "umur"],
} as const;

const AGE_BANDS: [string, number, number][] = [
  ["15–24", 15, 24],
  ["25–34", 25, 34],
  ["35–44", 35, 44],
  ["45–54", 45, 54],
  ["55–64", 55, 64],
  ["65+", 65, 200],
];

const CATEGORY: Record<string, string> = {
  pembelajaran: "Learning",
  fizikal: "Physical",
  penglihatan: "Visual",
  mental: "Mental",
  pendengaran: "Hearing",
  pelbagai: "Multiple",
  pertuturan: "Speech",
};

const title = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());

export function toCandidates(rows: Record<string, string>[]) {
  const pick = (r: Record<string, string>, names: readonly string[]) => {
    for (const [key, value] of Object.entries(r)) {
      if (names.includes(key.trim().toLowerCase())) return value.trim();
    }
    return "";
  };
  const people = [];
  let skipped = 0;
  for (const r of rows) {
    const skills = pick(r, COLUMNS.skills);
    if (!skills) {
      skipped++;
      continue;
    }
    const age = Number.parseInt(pick(r, COLUMNS.age), 10);
    const band = AGE_BANDS.find(([, lo, hi]) => age >= lo && age <= hi);
    const rawCategory = pick(r, COLUMNS.disabilityCategory);
    people.push({
      id: `OKU-${String(people.length + 1).padStart(4, "0")}`,
      district: title(pick(r, COLUMNS.district)) || "Not recorded",
      disabilityCategory:
        CATEGORY[rawCategory.toLowerCase()] ??
        (rawCategory ? title(rawCategory) : "Not recorded"),
      ageBand: band ? band[0] : "Not recorded",
      education: pick(r, COLUMNS.education) || "Not recorded",
      skills,
      experience: pick(r, COLUMNS.experience),
    });
  }
  return { people, skipped };
}

function main() {
  const arg = process.argv[2];
  if (arg === "--clear") {
    if (existsSync(OUT)) rmSync(OUT);
    console.log(
      "Removed the local OKU profiles — back to the sample profiles.",
    );
    return;
  }
  if (!arg) {
    console.error(
      "Usage: bun run import-jobseekers <path/to/file.csv>   (or --clear)",
    );
    process.exit(1);
  }
  const rows = parseCsv(readFileSync(arg, "utf8"));
  if (rows.length) {
    const headers = Object.keys(rows[0]).map((h) => h.trim().toLowerCase());
    if (
      !headers.some((h) => (COLUMNS.skills as readonly string[]).includes(h))
    ) {
      console.error(
        `No skills column found. Columns in the file: ${Object.keys(rows[0]).join(", ")}\n` +
          `Rename the skills column to "skills" (or "kemahiran") and try again.`,
      );
      process.exit(1);
    }
  }
  const { people, skipped } = toCandidates(rows);
  writeFileSync(OUT, `${JSON.stringify(people, null, 1)}\n`);
  console.log(
    `Loaded ${people.length} OKU job-seekers into ${OUT} (kept on this computer only).`,
  );
  if (skipped) console.log(`Skipped ${skipped} rows with no skills listed.`);
  console.log("Restart the dashboard to use them.");
}

if (import.meta.main) main();
