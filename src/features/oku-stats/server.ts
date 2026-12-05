import { createServerFn } from "@tanstack/react-start";
import dosmLabour from "@/data/dosm-labour.json";
import okuPublic from "@/data/oku-public.json";
import { requireUser } from "@/lib/require-user";
import type { DosmLabour } from "./compare";
import type { OkuPublicData } from "./types";

/**
 * Public OKU statistics for Selangor: JKM annual reports 2021–2025 and the
 * Selangor OKU Policy 2026–2030, plus DOSM labour data. All are published
 * aggregate counts. Swap this handler for a database or API later — the pages
 * only depend on the returned shape.
 */
export const getOkuOverview = createServerFn({ method: "GET" }).handler(
  async () => {
    await requireUser();
    return {
      ...(okuPublic as OkuPublicData),
      labour: dosmLabour as DosmLabour,
    };
  },
);
