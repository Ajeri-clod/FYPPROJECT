import { describe, expect, it } from "vitest";
import { canAccess, ROLE_HOME, ROLE_PAGES, ROLES, toRole } from "./roles";

describe("role-based views", () => {
  it("lets every role open its own home page and Settings", () => {
    for (const role of ROLES) {
      expect(canAccess(role, ROLE_HOME[role])).toBe(true);
      expect(canAccess(role, "/settings")).toBe(true);
    }
  });

  it("gives the agency every analytics page", () => {
    for (const page of ["/", "/profiles", "/placements", "/skill-gap"]) {
      expect(canAccess("agency", page)).toBe(true);
    }
  });

  it("keeps population analytics away from employers and job-seekers", () => {
    for (const page of ["/", "/profiles", "/employment", "/placements"]) {
      expect(canAccess("employer", page)).toBe(false);
      expect(canAccess("jobseeker", page)).toBe(false);
    }
  });

  it("separates the employer and job-seeker views", () => {
    expect(canAccess("employer", "/candidates")).toBe(true);
    expect(canAccess("employer", "/my-matches")).toBe(false);
    expect(canAccess("jobseeker", "/candidates")).toBe(false);
    expect(canAccess("jobseeker", "/jobs")).toBe(false);
  });

  it("matches sub-pages and trailing slashes but not look-alike prefixes", () => {
    expect(canAccess("employer", "/jobs/123")).toBe(true);
    expect(canAccess("employer", "/candidates/")).toBe(true);
    expect(canAccess("employer", "/jobsx")).toBe(false);
  });

  it("only lists pages that start with a slash", () => {
    for (const role of ROLES) {
      for (const page of ROLE_PAGES[role])
        expect(page.startsWith("/")).toBe(true);
    }
  });

  it("falls back to job-seeker for unknown roles", () => {
    expect(toRole("agency")).toBe("agency");
    expect(toRole("admin")).toBe("jobseeker");
    expect(toRole(undefined)).toBe("jobseeker");
  });
});
