/** Shape of `src/data/oku-public.json` — published aggregate counts only. */

export interface NamedCount {
  name: string;
  count: number;
}

export interface CategoryBySex {
  name: string;
  male: number;
  female: number;
  total: number;
}

/** One JKM table (9.1, 9.4 or 9.7) for Selangor: totals by sex and category. */
export interface SexTable {
  male: number;
  female: number;
  total: number;
  byCategory: CategoryBySex[];
}

export interface Allowance {
  recipients: number;
  /** Amount paid in RM thousand (RM'000). */
  rmThousand: number;
}

export type AllowanceKey = "workerAllowance" | "unableToWork" | "carers";

export interface JkmYear {
  year: number;
  /** Table 9.1 — everyone ever registered (cumulative). */
  registered: SexTable;
  /** Table 9.4 — active registrations (null in the 2021 report). */
  active: SexTable | null;
  /** Table 9.7 — not active registrations (null in the 2021 report). */
  notActive: SexTable | null;
  allowances: Record<AllowanceKey, Allowance>;
}

export interface OkuPublicData {
  meta: {
    jkmSource: string;
    policySource: string;
    compiledOn: string;
    note: string;
  };
  allowanceNames: Record<AllowanceKey, string>;
  years: JkmYear[];
  /** Selangor OKU Policy 2026–2030, citing JKM (2025). */
  policy: {
    period: string;
    total: number;
    male: number;
    female: number;
    urbanShare: number;
    ruralShare: number;
    districts: NamedCount[];
    categories: NamedCount[];
  };
  /** National (Malaysia) figures quoted in the policy. */
  national: {
    workingAgeShare: number;
    sectors: { name: string; count: number; share: number }[];
    householdIncome: number;
    householdSpending: number;
  };
}
