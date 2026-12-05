# OKU Jobs Selangor — OKU Data Analytics Dashboard

Final Year Project prototype: **Development of OKU Data Analytics Dashboard for
Job Opportunities in Selangor** (Bachelor of Information Systems (Hons.)
Intelligent Systems Engineering, UiTM).

The dashboard covers Research Objective 3 (and RO2's matching model) of the
proposal:

| Module | Route | Data |
| --- | --- | --- |
| Overview | `/` | JKM annual reports + Selangor OKU Policy (public) |
| OKU Profiles | `/profiles?year=` | JKM annual reports + Selangor OKU Policy (public) |
| Employment Statistics | `/employment?year=` | JKM allowance data (public) + DOSM labour force |
| Labour Market Insights | `/labour-market` | Job postings (sample) |
| Job Postings (CRUD) | `/jobs` | Job postings (sample) |
| Job Recommendations | `/recommendations?candidate=` | TF-IDF + cosine similarity over postings |
| Skill-Gap Analytics | `/skill-gap?candidate=` | Demand (postings) vs supply (job-seekers) |

## Run it

**Windows:** double-click `start-dashboard.bat`. On first run it installs the
packages, then starts the server and opens http://localhost:3000. Click
**Demo login**. Needs [Node.js](https://nodejs.org) (LTS). Keep the window
open while you use the dashboard.

**Share a temporary link** (e.g. for a supervisor to try it on her own
device): double-click `share-dashboard.bat`. It starts the dashboard and opens
a free Cloudflare quick tunnel, then prints a link like
`https://some-words.trycloudflare.com`. The link works only while both windows
stay open and the PC is awake, and it changes every run. Anyone with the link
can open the dashboard through **Demo login**, so share it only with the
people who need it. The dashboard shows aggregated statistics only.

**Command line:**

```bash
bun install
bun run dev
```

Open http://localhost:3000 and click **Demo login**. No database needed:
data lives in memory (set `DATABASE_URL` to switch to Postgres).

## Data

### Public OKU statistics → `src/data/oku-public.json`

All OKU figures come from **published** sources, transcribed by hand:

- **JKM Laporan Statistik 2021–2025** — the Selangor row of Table 9.1
  (registered, cumulative), 9.4 (active), 9.7 (not active), and Tables 1.13,
  1.15 and 1.17 (Elaun Pekerja OKU, Bantuan OKU Tidak Berupaya Bekerja,
  Bantuan Penjagaan OKU Terlantar). The 2021 report has no active split.
- **Dasar OKU Negeri Selangor dan Pelan Tindakan 2026–2030** (MTOS), pp. 24–28
  — registered OKU by district, urban/rural share, and the national OKU job
  shares it quotes (UNDP 2024, DOSM 2022).

`src/features/oku-stats/data.test.ts` checks that every table adds up (male +
female = total, categories = total, active + not active = registered, districts
= policy total). To add a new year, append it to `years` and run `bun run test`.

The public sources do not give Selangor OKU by age, ethnicity, occupation or
employment status, so the dashboard does not show those.

### DOSM labour-force statistics → `src/data/dosm-labour.json`

Official figures from the data.gov.my open-data API (no scraping, no key):
the Labour Force Survey by district, and Selangor's median formal-sector wage.
Employment Statistics shows them next to each district's registered OKU count. Refresh after DOSM's yearly update (next due 31 Dec
2026):

```bash
python3 scripts/build_labour_stats.py
```

### Job postings → scraped with `scraper/`

The Labour Market, Recommendations and Skill-Gap modules use job postings. Out
of the box they show 30 sample vacancies (`src/features/jobs/demo-data.ts`).
To load real ones, double-click `scrape-jobs.bat` (Windows), or run the
scraper and then:

```bash
bun run import-jobs scraper/output/jobs.csv
```

On Windows, `import-jobs.bat` reloads the last scrape without scraping again.
The imported file (`src/data/jobs-imported.json`) is git-ignored, so
downloading a fresh copy of the project never overwrites it.

See [`scraper/README.md`](scraper/README.md) for how the scraper works and its
responsible-scraping safeguards. Postings can also be added through the
`/jobs` form.

### Still sample data
- **Job-seeker profiles**: `src/features/matching/candidates.ts`, 16 synthetic
  profiles. The JKM registry has no skills field, so real candidate skills must
  come from another source (e.g. JKM/PERKESO job-seeker forms).

## Matching model

`src/features/matching/tfidf.ts` implements Content-Based Filtering. It builds
TF-IDF vectors (scikit-learn defaults: smooth idf, l2-normalised) and scores
them with cosine similarity, `cos = (D1·D2)/(‖D1‖‖D2‖)`. It is
fair by design: only skills, education and experience text is scored, never
disability category, gender, ethnicity or age. Unit tests are in
`tfidf.test.ts` and `skill-gap.test.ts`.

## Checks

```bash
bun run typecheck && bun run check && bun run test && bun run build
```

See `CLAUDE.md` for the architecture and conventions.

## Host it on Render (free)

The repo includes `render.yaml` + `Dockerfile`, so Render sets everything up:

1. Sign in at https://dashboard.render.com with GitHub.
2. **New → Blueprint**, pick this repository, then **Apply**.
3. Wait for the first deploy (about 5–10 minutes), then open the
   `https://<name>.onrender.com` link. Click **Demo login** on the login page.

Notes: the free plan sleeps after 15 minutes without visitors (the first visit
then takes about a minute). There is no database, so registrations, job-seeker
profiles and edited postings reset when the service restarts; the demo
accounts come back automatically. Pushing to `main` redeploys.
Real job postings for the hosted version go in `src/data/jobs-published.json`.
