import { GraduationCapIcon } from "@phosphor-icons/react";
import { trainingFor } from "./providers";

/**
 * "Where to learn the missing skills" — training providers for the skills a
 * job-seeker still needs, grouped by provider. Collapsed by default.
 */
export function TrainingSuggestions({
  missing,
  limit = 3,
  open = false,
}: {
  missing: string[];
  limit?: number;
  /** Start expanded (used where training is the point of the card). */
  open?: boolean;
}) {
  if (missing.length === 0) return null;
  const { suggestions, unmatched } = trainingFor(missing);
  const shown = suggestions.slice(0, limit);
  return (
    <details open={open} className="rounded-md border px-3 py-2 text-xs">
      <summary className="flex cursor-pointer items-center gap-1.5 font-medium">
        <GraduationCapIcon size={14} />
        Where to learn the missing skills
        {shown.length ? ` (${shown.length})` : ""}
      </summary>
      {shown.length ? (
        <ul className="mt-2 flex flex-col gap-2">
          {shown.map(({ provider, skills }) => (
            <li key={provider.id} className="flex flex-col gap-0.5">
              <a
                href={provider.url}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                {provider.name} ↗
              </a>
              <span className="text-muted-foreground">
                {provider.organiser}
                {provider.location ? ` · ${provider.location}` : ""}
              </span>
              <span>Covers: {skills.join(", ")}</span>
              <span className="text-muted-foreground">
                Who can apply: {provider.eligibility}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      {unmatched.length ? (
        <p className="mt-2 text-muted-foreground">
          No listed provider yet for: {unmatched.join(", ")}. Ask the district
          welfare office (PKMD) or MYFutureJobs.
        </p>
      ) : null}
      <p className="mt-2 text-muted-foreground">
        From official provider pages, checked Dec 2026. Confirm intake dates and
        entry rules with the provider.
      </p>
    </details>
  );
}
