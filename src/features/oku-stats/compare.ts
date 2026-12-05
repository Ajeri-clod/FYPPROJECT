import type { NamedCount } from "./types";

/** Shape of src/data/dosm-labour.json (scripts/build_labour_stats.py). */
export interface DosmLabour {
  meta: {
    source: string;
    license: string;
    lfsYear: string;
    wagesMonth: string;
    downloadedOn: string;
  };
  districts: {
    name: string;
    workingAgeThousands: number;
    employedThousands: number;
    employmentRate: number;
    unemploymentRate: number;
    participationRate: number;
  }[];
  selangorMedianWage: number;
  wageTrend: { name: string; median: number }[];
}

/** JKM districts that DOSM reports together as the Petaling district. */
export const PETALING_OFFICES = ["Petaling Jaya", "Subang Jaya", "Shah Alam"];

export interface DistrictContext {
  district: string;
  /** Registered OKU (all ages), Selangor OKU Policy. */
  oku: number;
  /** Working-age (15–64) residents, thousands (DOSM LFS). */
  workingAgeThousands: number;
  /** Registered OKU per 1,000 working-age residents. */
  okuPer1000: number;
  /** Employment rate of all working-age residents, % (DOSM LFS). */
  employmentRate: number;
  unemploymentRate: number;
}

/**
 * Pairs each DOSM district with its registered OKU count, merging the three
 * Petaling offices. Sorted by OKU per 1,000 working-age residents, highest
 * first. Districts missing from either source are left out.
 */
export function districtContext(
  okuDistricts: NamedCount[],
  dosm: DosmLabour,
): DistrictContext[] {
  const oku = new Map<string, number>();
  for (const d of okuDistricts) {
    const key = PETALING_OFFICES.includes(d.name) ? "Petaling" : d.name;
    oku.set(key, (oku.get(key) ?? 0) + d.count);
  }
  return dosm.districts
    .filter((d) => oku.has(d.name) && d.workingAgeThousands > 0)
    .map((d) => {
      const count = oku.get(d.name) as number;
      return {
        district: d.name,
        oku: count,
        workingAgeThousands: d.workingAgeThousands,
        okuPer1000: Math.round((count / d.workingAgeThousands) * 10) / 10,
        employmentRate: d.employmentRate,
        unemploymentRate: d.unemploymentRate,
      };
    })
    .sort((a, b) => b.okuPer1000 - a.okuPer1000);
}
