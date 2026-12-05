import { describe, expect, it } from "vitest";
import { type DosmLabour, districtContext } from "./compare";

const district = (name: string, workingAgeThousands: number, rate: number) => ({
  name,
  workingAgeThousands,
  employedThousands: 1,
  employmentRate: rate,
  unemploymentRate: 2,
  participationRate: 80,
});

const dosm = {
  meta: {
    source: "",
    license: "",
    lfsYear: "2024",
    wagesMonth: "2026-06",
    downloadedOn: "",
  },
  districts: [
    district("Petaling", 1000, 78),
    district("Klang", 500, 78.2),
    district("Sepang", 100, 75),
  ],
  selangorMedianWage: 3245,
  wageTrend: [],
} satisfies DosmLabour;

describe("districtContext", () => {
  it("merges the three Petaling offices and sorts by OKU per 1,000 residents", () => {
    const rows = districtContext(
      [
        { name: "Petaling Jaya", count: 10_000 },
        { name: "Subang Jaya", count: 5_000 },
        { name: "Shah Alam", count: 5_000 },
        { name: "Klang", count: 15_000 },
      ],
      dosm,
    );
    expect(rows.map((r) => [r.district, r.oku, r.okuPer1000])).toEqual([
      ["Klang", 15_000, 30],
      ["Petaling", 20_000, 20],
    ]); // Sepang has no OKU count here, so it is left out
    expect(rows[0].employmentRate).toBe(78.2);
  });
});
