import { describe, expect, it } from "vitest";
import { toCandidates } from "./import-jobseekers";

describe("toCandidates", () => {
  const rows: Record<string, string>[] = [
    {
      Nama: "Ali bin Abu",
      "No KP": "900101-10-1234",
      Daerah: "PETALING JAYA",
      Umur: "29",
      Kategori: "PENGLIHATAN",
      Pendidikan: "Diploma IT",
      Kemahiran: "Microsoft Excel, data entry",
      Pengalaman: "Kerani 2 tahun",
    },
    { Nama: "No Skills", Daerah: "Klang", Kemahiran: "" },
  ];

  it("keeps only the matching fields and drops personal data", () => {
    const { people, skipped } = toCandidates(rows);
    expect(skipped).toBe(1);
    expect(people).toEqual([
      {
        id: "OKU-0001",
        district: "Petaling Jaya",
        disabilityCategory: "Visual",
        ageBand: "25–34",
        education: "Diploma IT",
        skills: "Microsoft Excel, data entry",
        experience: "Kerani 2 tahun",
      },
    ]);
    expect(JSON.stringify(people)).not.toMatch(/Ali|900101/);
  });
});
