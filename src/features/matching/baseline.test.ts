import { describe, expect, it } from "vitest";
import { rankByKeywordOverlap, tiedForFirst } from "./baseline";

const jobs = [
  { id: "a", skills: "Microsoft Excel, typing" },
  { id: "b", skills: "data entry, Microsoft Excel, filing" },
  { id: "c", skills: "cooking, hygiene" },
];

describe("rankByKeywordOverlap", () => {
  it("counts exact skill matches, ignoring case", () => {
    const ranked = rankByKeywordOverlap("microsoft excel, Data Entry", jobs);
    expect(ranked.map((r) => [r.item.id, r.score])).toEqual([
      ["b", 2],
      ["a", 1],
      ["c", 0],
    ]);
    expect(ranked[0].required).toBe(3);
  });

  it("does not match different wording of the same skill", () => {
    const [top] = rankByKeywordOverlap("MS Excel", jobs);
    expect(top.score).toBe(0);
  });

  it("keeps listing order for ties", () => {
    const ranked = rankByKeywordOverlap("Microsoft Excel", jobs);
    expect(ranked.map((r) => r.item.id)).toEqual(["a", "b", "c"]);
  });
});

describe("tiedForFirst", () => {
  it("counts results sharing the top positive score", () => {
    expect(tiedForFirst([2, 2, 1, 0])).toBe(2);
    expect(tiedForFirst([0.4, 0.3])).toBe(1);
    expect(tiedForFirst([0, 0])).toBe(0);
  });
});
