import { describe, expect, it } from "vitest";
import { filterByDistricts, toggleDistrict } from "./location";

const jobs = [
  { id: "1", district: "Klang" },
  { id: "2", district: "Gombak" },
  { id: "3", district: "Not stated" },
];

describe("filterByDistricts", () => {
  it("keeps every job when the job-seeker has not chosen districts", () => {
    expect(filterByDistricts(jobs, [])).toHaveLength(3);
  });

  it("keeps only jobs in the chosen districts", () => {
    expect(filterByDistricts(jobs, ["Klang"]).map((j) => j.id)).toEqual(["1"]);
  });
});

describe("toggleDistrict", () => {
  it("adds and removes districts in the standard order", () => {
    expect(toggleDistrict(["Klang"], "Gombak")).toEqual(["Gombak", "Klang"]);
    expect(toggleDistrict(["Gombak", "Klang"], "Klang")).toEqual(["Gombak"]);
  });
});
