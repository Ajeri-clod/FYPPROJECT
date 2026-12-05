import { describe, expect, it } from "vitest";
import okuPublic from "@/data/oku-public.json";
import type { OkuPublicData, SexTable } from "./types";

const data = okuPublic as OkuPublicData;
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

function expectConsistent(t: SexTable) {
  expect(t.male + t.female).toBe(t.total);
  expect(sum(t.byCategory.map((c) => c.total))).toBe(t.total);
  expect(sum(t.byCategory.map((c) => c.male))).toBe(t.male);
  for (const c of t.byCategory) expect(c.male + c.female).toBe(c.total);
}

describe("oku-public.json (transcribed from the JKM reports)", () => {
  it("covers 2021–2025 in order", () => {
    expect(data.years.map((y) => y.year)).toEqual([
      2021, 2022, 2023, 2024, 2025,
    ]);
  });

  it("has internally consistent JKM tables", () => {
    for (const y of data.years) {
      expectConsistent(y.registered);
      if (y.active && y.notActive) {
        expectConsistent(y.active);
        expectConsistent(y.notActive);
        expect(y.active.total + y.notActive.total).toBe(y.registered.total);
      }
    }
  });

  it("matches the Selangor totals printed in the 2025 report", () => {
    const y2025 = data.years.at(-1);
    expect(y2025?.registered.total).toBe(150_325);
    expect(y2025?.active?.total).toBe(140_499);
    expect(y2025?.allowances.workerAllowance.recipients).toBe(13_701);
  });

  it("has policy districts that add up to the policy total", () => {
    const { policy } = data;
    expect(policy.districts).toHaveLength(11);
    expect(sum(policy.districts.map((d) => d.count))).toBe(policy.total);
    expect(policy.male + policy.female).toBe(policy.total);
  });
});
