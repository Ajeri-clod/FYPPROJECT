import { describe, expect, it } from "vitest";
import { monthlySalaryMidpoint } from "./schema";

describe("monthlySalaryMidpoint", () => {
  it("uses the mid-point of a real monthly range", () => {
    expect(monthlySalaryMidpoint({ salaryMin: 2200, salaryMax: 3000 })).toBe(
      2600,
    );
  });

  it("ignores placeholder minimums and hourly rates", () => {
    expect(monthlySalaryMidpoint({ salaryMin: 1, salaryMax: 1800 })).toBeNull();
    expect(monthlySalaryMidpoint({ salaryMin: 1, salaryMax: 9 })).toBeNull();
  });

  it("ignores missing or inverted ranges", () => {
    expect(
      monthlySalaryMidpoint({ salaryMin: null, salaryMax: 3000 }),
    ).toBeNull();
    expect(
      monthlySalaryMidpoint({ salaryMin: 3000, salaryMax: 2000 }),
    ).toBeNull();
  });
});
