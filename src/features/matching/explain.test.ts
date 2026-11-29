import { describe, expect, it } from "vitest";
import { extraSharedWords, matchStrength } from "./explain";

describe("extraSharedWords", () => {
  it("drops words already explained by a ✓ skill", () => {
    expect(
      extraSharedWords(
        ["customer service", "customer", "enquiries", "records", "service"],
        ["customer service"],
      ),
    ).toEqual(["enquiries", "records"]);
  });

  it("caps the list", () => {
    expect(extraSharedWords(["a1", "b2", "c3"], [], 2)).toEqual(["a1", "b2"]);
  });
});

describe("matchStrength", () => {
  it("buckets by the rounded percentage shown on screen", () => {
    expect(matchStrength(0.54)).toBe("strong");
    expect(matchStrength(0.4)).toBe("strong");
    expect(matchStrength(0.396)).toBe("strong"); // shown as 40%
    expect(matchStrength(0.39)).toBe("fair");
    expect(matchStrength(0.2)).toBe("fair");
    expect(matchStrength(0.14)).toBe("weak");
    expect(matchStrength(0)).toBe("weak");
  });
});
