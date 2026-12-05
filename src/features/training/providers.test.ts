import { describe, expect, it } from "vitest";
import {
  providersForSkill,
  TRAINING_PROVIDERS,
  trainingFor,
} from "./providers";

describe("training providers", () => {
  it("every provider links to its source", () => {
    for (const p of TRAINING_PROVIDERS) {
      expect(p.url).toMatch(/^https:\/\//);
      expect(p.source.length).toBeGreaterThan(0);
    }
  });

  it("finds providers for a skill, case-insensitively", () => {
    expect(providersForSkill("Sewing").map((p) => p.id)).toEqual([
      "plpp",
      "bengkel-daya",
    ]);
  });

  it("returns nothing for a skill with no known provider", () => {
    expect(providersForSkill("Mandarin")).toEqual([]);
  });

  it("groups missing skills by provider, widest cover first", () => {
    const { suggestions, unmatched } = trainingFor([
      "Microsoft Excel",
      "data entry",
      "sewing",
      "Mandarin",
    ]);
    expect(suggestions[0].provider.id).toBe("plpp");
    expect(suggestions[0].skills).toEqual([
      "Microsoft Excel",
      "data entry",
      "sewing",
    ]);
    expect(unmatched).toEqual(["Mandarin"]);
  });
});
