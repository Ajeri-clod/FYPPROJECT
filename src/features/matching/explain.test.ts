import { describe, expect, it } from "vitest";
import { extraSharedWords } from "./explain";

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
