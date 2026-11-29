import {
  BookOpenIcon,
  EyeIcon,
  LockIcon,
  PencilSimpleIcon,
} from "@phosphor-icons/react";
import { useForm } from "@tanstack/react-form";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { z } from "zod";
import {
  FormError,
  SelectField,
  SubmitButton,
  TextareaField,
  TextField,
} from "@/components/form";
import { PageHeader } from "@/components/oku/PageHeader";
import { SourceNote } from "@/components/oku/SourceNote";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { allJobsQuery } from "@/features/jobs/queries";
import { parseSkills, selangorDistricts } from "@/features/jobs/schema";
import { candidateText } from "@/features/matching/candidates";
import { jobText } from "@/features/matching/evaluation";
import { JobMatchCard } from "@/features/matching/JobMatchCard";
import { candidateSkillGap, countSkills } from "@/features/matching/skill-gap";
import { rankBySimilarity } from "@/features/matching/tfidf";
import { myProfileQuery, useSaveMyProfile } from "@/features/seekers/queries";
import {
  disabilityCategories,
  emptySeekerProfile,
  type SeekerProfile,
  seekerProfileSchema,
} from "@/features/seekers/schema";
import { useCurrentUser } from "@/lib/current-user";
import { errorMessage } from "@/lib/toast";

const searchSchema = z.object({
  near: z.boolean().optional().default(false),
  accessible: z.boolean().optional().default(false),
});

export const Route = createFileRoute("/_app/my-matches")({
  validateSearch: searchSchema,
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(allJobsQuery()),
      context.queryClient.ensureQueryData(myProfileQuery()),
    ]),
  component: MyMatchesPage,
});

const TOP_N = 8;
/** How many top matches feed the "skills to learn" suggestions. */
const LEARN_FROM = 15;

function MyMatchesPage() {
  const user = useCurrentUser();
  const { data: profile } = useSuspenseQuery(myProfileQuery());
  const [editing, setEditing] = useState(!profile);
  const firstName = user.name.split(/[\s(]/)[0] || user.name;

  return (
    <div className="flex flex-col gap-6 text-base">
      <PageHeader
        title="My Job Matches"
        description={
          profile
            ? `Hi ${firstName}. These open jobs fit your skills best — the higher the score, the closer the match.`
            : `Hi ${firstName}. Tell us about your skills and we will find jobs that fit you.`
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex h-fit flex-col gap-4 lg:sticky lg:top-4">
          {editing || !profile ? (
            <ProfileForm
              profile={profile}
              onDone={() => setEditing(false)}
              onCancel={profile ? () => setEditing(false) : undefined}
            />
          ) : (
            <ProfileSummary profile={profile} onEdit={() => setEditing(true)} />
          )}
        </div>

        <div className="flex flex-col gap-4 lg:col-span-2">
          {profile ? (
            <Matches profile={profile} />
          ) : (
            <Card>
              <CardContent className="py-10 text-center text-muted-foreground">
                Save your profile to see your job matches.
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <SourceNote>
        Match strength: Strong ≥ 40%, Fair 20–39%, Weak below 20% text match.
        Matching uses Content-Based Filtering (TF-IDF + cosine similarity) on
        your skills, education and experience only. Your disability category is
        private: it is never scored and never shown to employers.
      </SourceNote>
    </div>
  );
}

function ProfileSummary({
  profile,
  onEdit,
}: {
  profile: SeekerProfile;
  onEdit: () => void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-2 text-lg">
          <h2>My profile</h2>
          <Button variant="outline" size="sm" onClick={onEdit}>
            <PencilSimpleIcon />
            Edit
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-2">
          <dt className="text-muted-foreground">District</dt>
          <dd>{profile.district}</dd>
          <dt className="text-muted-foreground">Education</dt>
          <dd>{profile.education}</dd>
          {profile.experience ? (
            <>
              <dt className="text-muted-foreground">Experience</dt>
              <dd>{profile.experience}</dd>
            </>
          ) : null}
        </dl>
        <div className="flex flex-wrap gap-1.5">
          {parseSkills(profile.skills).map((s) => (
            <Badge key={s} variant="secondary" className="text-sm">
              {s}
            </Badge>
          ))}
        </div>
        <p className="flex items-start gap-2 border-t pt-3 text-sm text-muted-foreground">
          {profile.openToEmployers ? (
            <>
              <EyeIcon size={18} className="mt-0.5 shrink-0" />
              Employers can find you (they see your skills, education,
              experience and district — never your disability category).
            </>
          ) : (
            <>
              <LockIcon size={18} className="mt-0.5 shrink-0" />
              Hidden from employers. Turn on "Let employers find me" to be
              matched to their vacancies.
            </>
          )}
        </p>
      </CardContent>
    </Card>
  );
}

const districtOptions = selangorDistricts.map((d) => ({ value: d, label: d }));
const categoryOptions = [
  { value: "", label: "Prefer not to say" },
  ...disabilityCategories.map((c) => ({ value: c, label: c })),
];

function ProfileForm({
  profile,
  onDone,
  onCancel,
}: {
  profile: SeekerProfile | null;
  onDone: () => void;
  onCancel?: () => void;
}) {
  const save = useSaveMyProfile();
  const [serverError, setServerError] = useState<string | null>(null);
  const defaults = profile
    ? {
        district: profile.district,
        education: profile.education,
        skills: profile.skills,
        experience: profile.experience,
        disabilityCategory: profile.disabilityCategory,
        openToEmployers: profile.openToEmployers,
      }
    : emptySeekerProfile;

  const form = useForm({
    defaultValues: defaults,
    validators: { onChange: seekerProfileSchema },
    onSubmit: async ({ value }) => {
      setServerError(null);
      try {
        await save.mutateAsync(seekerProfileSchema.parse(value));
        onDone();
      } catch (err) {
        setServerError(errorMessage(err));
      }
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">
          <h2>My profile</h2>
        </CardTitle>
        <CardDescription>
          The more skills you list, the better your matches.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            event.stopPropagation();
            form.handleSubmit();
          }}
          className="flex flex-col gap-4"
        >
          <FormError message={serverError} />
          <SelectField
            form={form}
            name="district"
            label="District you live in"
            placeholder="Select district"
            options={districtOptions}
            required
          />
          <TextField
            form={form}
            name="education"
            label="Highest education"
            required
          />
          <TextareaField
            form={form}
            name="skills"
            label="Skills (separate with commas)"
            required
          />
          <TextareaField
            form={form}
            name="experience"
            label="Work experience (optional)"
          />
          <SelectField
            form={form}
            name="disabilityCategory"
            label="Disability category (private, optional)"
            options={categoryOptions}
          />
          <form.Field name="openToEmployers">
            {(field) => (
              <div className="flex items-center gap-3">
                <Switch
                  id="openToEmployers"
                  aria-label="Let employers find me"
                  checked={field.state.value}
                  onCheckedChange={(checked) => field.handleChange(checked)}
                />
                <Label htmlFor="openToEmployers">Let employers find me</Label>
              </div>
            )}
          </form.Field>
          <div className="flex gap-2">
            <SubmitButton form={form}>Save profile</SubmitButton>
            {onCancel ? (
              <Button type="button" variant="ghost" onClick={onCancel}>
                Cancel
              </Button>
            ) : null}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function Matches({ profile }: { profile: SeekerProfile }) {
  const { near, accessible } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: jobs } = useSuspenseQuery(allJobsQuery());
  const profileText = candidateText(profile);

  const ranked = useMemo(() => {
    const pool = jobs.filter((j) => j.status === "open");
    return rankBySimilarity(
      profileText,
      pool.map((job) => ({ id: job.id, text: jobText(job), job })),
    ).filter((r) => r.score > 0);
  }, [jobs, profileText]);

  const shown = ranked
    .filter(
      (r) =>
        (!near || r.item.job.district === profile.district) &&
        (!accessible || Boolean(r.item.job.accommodations?.trim())),
    )
    .slice(0, TOP_N);

  // Skills that keep coming up in my best-fitting jobs but that I don't list yet.
  const toLearn = countSkills(
    ranked
      .slice(0, LEARN_FROM)
      .map((r) =>
        candidateSkillGap(profile.skills, r.item.job.skills).missing.join(", "),
      ),
  ).slice(0, 6);

  return (
    <>
      <Card size="sm">
        <CardContent className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div className="flex items-center gap-2">
            <Switch
              id="near"
              aria-label={`Only jobs in ${profile.district}`}
              checked={near}
              onCheckedChange={(checked) =>
                navigate({ search: (s) => ({ ...s, near: checked }) })
              }
            />
            <Label htmlFor="near" className="text-base">
              Only jobs in {profile.district}
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch
              id="accessible"
              aria-label="Only jobs that list disability support"
              checked={accessible}
              onCheckedChange={(checked) =>
                navigate({ search: (s) => ({ ...s, accessible: checked }) })
              }
            />
            <Label htmlFor="accessible" className="text-base">
              Only jobs that list disability support
            </Label>
          </div>
        </CardContent>
      </Card>

      {toLearn.length > 0 ? (
        <Card size="sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <BookOpenIcon size={18} />
              <h2>Skills to learn next</h2>
            </CardTitle>
            <CardDescription>
              Asked for most often by your best-matching jobs.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-1.5">
            {toLearn.map((s) => (
              <Badge key={s.skill} variant="outline" className="text-sm">
                {s.skill}
                <span className="text-muted-foreground">
                  · {s.count} job{s.count === 1 ? "" : "s"}
                </span>
              </Badge>
            ))}
          </CardContent>
        </Card>
      ) : null}

      <div
        key={`${profileText}-${near}-${accessible}`}
        data-stagger
        className="flex flex-col gap-3"
      >
        {shown.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-muted-foreground">
              No open jobs match these filters yet. Try turning a filter off, or
              add more skills to your profile.
            </CardContent>
          </Card>
        ) : (
          shown.map((r, index) => (
            <JobMatchCard
              key={r.item.job.id}
              job={r.item.job}
              rank={index + 1}
              score={r.score}
              sharedTerms={r.sharedTerms}
              gap={candidateSkillGap(profile.skills, r.item.job.skills)}
            />
          ))
        )}
      </div>
    </>
  );
}
