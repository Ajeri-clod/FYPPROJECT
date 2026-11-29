import { describe, expect, it } from "vitest";
import {
  candidateText,
  sampleCandidates,
} from "@/features/matching/candidates";
import { rankBySimilarity } from "@/features/matching/tfidf";
import { educationLevel } from "./schema";

describe("reverse matching (vacancy → candidates)", () => {
  const rank = (query: string) =>
    rankBySimilarity(
      query,
      sampleCandidates.map((c) => ({ id: c.id, text: candidateText(c) })),
    );

  it("puts the graphic designer first for a design vacancy", () => {
    const [top] = rank(
      "Adobe Photoshop, Adobe Illustrator, Canva, Graphic Designer",
    );
    expect(top.item.id).toBe("C-0002");
  });

  it("puts the admin clerk first for a data-entry vacancy", () => {
    const [top] = rank("data entry, Microsoft Excel, filing, Admin Clerk");
    expect(top.item.id).toBe("C-0001");
  });

  it("scores unrelated candidates at zero", () => {
    const scores = rank("baking, food preparation, hygiene");
    expect(scores.at(-1)?.score).toBe(0);
  });
});

describe("educationLevel", () => {
  it("buckets common Malaysian qualifications", () => {
    expect(educationLevel("Bachelor in Business Administration")).toBe(
      "Degree",
    );
    expect(educationLevel("Diploma in IT")).toBe("Diploma");
    expect(educationLevel("SKM Tahap 2 — Bakery")).toBe("SKM");
    expect(educationLevel("SPM")).toBe("SPM");
  });
});
