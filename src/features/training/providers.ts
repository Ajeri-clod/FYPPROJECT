/**
 * Where an OKU job-seeker can train for a missing skill.
 *
 * Every provider and course below is copied from an official or provider
 * page (see `source`), checked on 5 Dec 2026. Courses, intakes and entry rules
 * change, so the dashboard always links to the source and asks the user to
 * confirm with the provider. A skill with no listed provider gets no
 * suggestion rather than a guess.
 */

export interface TrainingProvider {
  id: string;
  name: string;
  organiser: string;
  /** Where it runs, when the source states it. */
  location?: string;
  /** Who can apply, as stated by the source. */
  eligibility: string;
  /** Courses or services named by the source. */
  offers: string[];
  url: string;
  source: string;
}

export const TRAINING_PROVIDERS: TrainingProvider[] = [
  {
    id: "plpp",
    name: "Pusat Latihan Perindustrian dan Pemulihan (PLPP) Bangi",
    organiser: "Jabatan Kebajikan Masyarakat (JKM)",
    location: "Bangi, Selangor",
    eligibility:
      "Physical-disability OKU registered with JKM, aged 18–40, SPM or able to read, write and count",
    offers: [
      "Office Management (SKM Level 2)",
      "Women's Garment Making (SKM Level 3)",
      "Electrical Installation (single phase)",
      "Prosthetics and Orthotics",
      "Metal Fabrication (wheelchair making)",
      "Fine Arts",
      "Batik Technology",
    ],
    url: "https://www.malaysia.gov.my/en/topics/pusat-latihan-perindustrian-dan-pemulihan-plpp",
    source:
      "MyGOV portal — Industrial Training and Rehabilitation Centre (PLPP)",
  },
  {
    id: "bengkel-daya",
    name: "Bengkel Daya Klang",
    organiser:
      "Kementerian Pembangunan Wanita, Keluarga dan Masyarakat (KPWKM)",
    location: "Klang, Selangor",
    eligibility:
      "OKU registered with JKM, learning (moderate) or physical disability, aged 18–45, able to live independently",
    offers: [
      "Sewing",
      "Embroidery",
      "Bread and pastry making",
      "Laundry",
      "Retail",
      "Restaurant services",
    ],
    url: "https://www.malaysia.gov.my/en/personas/job-seekers/mendapatkan-bantuan-sebagai-pencari-kerja/bengkel-daya-institutions-for-okus",
    source: "MyGOV portal — Bengkel Daya Institutions for OKUs",
  },
  {
    id: "mab-gtc",
    name: "Gurney Training Centre",
    organiser: "Malaysian Association for the Blind (MAB)",
    eligibility: "Visually impaired OKU registered with JKM",
    offers: [
      "Office Administration (Level 3)",
      "Computer System Operation (Level 3)",
      "Computer System Administration (Level 4)",
      "Massage therapy and reflexology",
      "Audio production",
    ],
    url: "https://mab.org.my/gurney-training-centre/",
    source: "MAB — Gurney Training Centre (JPK-accredited)",
  },
  {
    id: "iljtm",
    name: "Institut Latihan Jabatan Tenaga Manusia (ILJTM / ADTEC)",
    organiser: "Jabatan Tenaga Manusia (JTM)",
    eligibility:
      "OKU aged 17–35 who can read, write and count; suitable fields depend on disability category — check each course's entry rules",
    offers: [
      "Computer",
      "Civil",
      "Printing",
      "Non-metal",
      "Mechanical and electrical (physical disability)",
    ],
    url: "https://www.ilpmsg.gov.my/wp-content/uploads/2023/06/Garis-Panduan-Pengambilan-Pelajar-Baharu-ILJTM-kategori-OKU.pdf",
    source: "JTM — Garis Panduan Pengambilan Pelajar Baharu ILJTM Kategori OKU",
  },
  {
    id: "perkeso",
    name: "PERKESO training for job-seekers (MYFutureJobs)",
    organiser: "Pertubuhan Keselamatan Sosial (PERKESO)",
    eligibility: "Job-seekers and Employment Insurance System (EIS) recipients",
    offers: [
      "Microsoft Word",
      "Digital marketing certification",
      "Project management certification",
      "Facebook marketing",
    ],
    url: "https://www.malaysia.gov.my/my/categories/kerjaya/meningkatkan-kebolehpasaran",
    source: "MyGOV portal — Meningkatkan Kebolehpasaran (PERKESO programme)",
  },
  {
    id: "hrdcorp-plm",
    name: "Program Latihan Madani — PWD Development",
    organiser: "HRD Corp",
    eligibility: "OKU aged 18–60",
    offers: ["Reskilling and value-added training for OKU job-seekers"],
    url: "https://www.malaysia.gov.my/en/categories/career/improve-marketability/madani-training-programme-plm",
    source: "MyGOV portal — Madani Training Programme (PLM)",
  },
  {
    id: "job-coach",
    name: "JKM Job Coach",
    organiser: "Jabatan Kebajikan Masyarakat (JKM)",
    location:
      "District welfare offices (PKMD), PLPP Bangi and community rehabilitation centres (PPDK)",
    eligibility: "All OKU categories",
    offers: [
      "Assessment of the job-seeker and the workplace",
      "Job matching",
      "Support and follow-up at work",
    ],
    url: "https://www.malaysia.gov.my/en/personas/oku/mendapatkan-bantuan-pekerjaan-oku/job-coach",
    source: "MyGOV portal — Job Coach",
  },
  {
    id: "yanis-ilsc",
    name: "Independent Living Support Centre (ILSC) YANIS",
    organiser: "Yayasan Insan Istimewa Selangor (YANIS)",
    location: "Selangor",
    eligibility:
      "Young OKU aged 17–25 (the Selangor OKU Policy names youth with learning disabilities)",
    offers: ["Life skills", "Practical work skills, run with partner NGOs"],
    url: "https://www.yanis.org.my/",
    source:
      "YANIS website; Dasar OKU Negeri Selangor dan Pelan Tindakan 2026–2030, p. 52",
  },
];

/** Skill (lower case, as in job postings) → provider ids, best fit first. */
const SKILL_PROVIDERS: Record<string, string[]> = {
  // Office and computer use
  "microsoft office": ["plpp", "mab-gtc", "perkeso", "hrdcorp-plm"],
  "microsoft excel": ["plpp", "mab-gtc", "hrdcorp-plm"],
  "microsoft word": ["perkeso", "plpp", "mab-gtc"],
  powerpoint: ["plpp", "mab-gtc", "hrdcorp-plm"],
  "google workspace": ["mab-gtc", "hrdcorp-plm"],
  "computer literacy": ["mab-gtc", "plpp", "iljtm"],
  "data entry": ["plpp", "mab-gtc"],
  typing: ["plpp", "mab-gtc"],
  filing: ["plpp", "mab-gtc"],
  "record keeping": ["plpp", "mab-gtc"],
  scheduling: ["plpp", "mab-gtc"],
  reception: ["plpp", "mab-gtc"],
  "report writing": ["plpp", "hrdcorp-plm"],
  // IT
  networking: ["mab-gtc", "iljtm"],
  troubleshooting: ["mab-gtc", "iljtm"],
  sql: ["iljtm", "hrdcorp-plm"],
  "data analysis": ["hrdcorp-plm", "iljtm"],
  // Digital marketing and design
  "digital marketing": ["perkeso", "hrdcorp-plm"],
  "social media": ["perkeso", "hrdcorp-plm"],
  copywriting: ["perkeso", "hrdcorp-plm"],
  "project management": ["perkeso"],
  "video editing": ["mab-gtc", "iljtm"],
  // Trades
  sewing: ["plpp", "bengkel-daya"],
  electrical: ["plpp", "iljtm"],
  maintenance: ["iljtm", "plpp"],
  // Food, cleaning and retail
  baking: ["bengkel-daya"],
  "food preparation": ["bengkel-daya"],
  "waiter service": ["bengkel-daya"],
  laundry: ["bengkel-daya"],
  housekeeping: ["bengkel-daya"],
  cleaning: ["bengkel-daya"],
  cashiering: ["bengkel-daya"],
  "cash handling": ["bengkel-daya"],
  sales: ["bengkel-daya", "hrdcorp-plm"],
  "customer service": ["bengkel-daya", "hrdcorp-plm"],
  inventory: ["bengkel-daya"],
  "stock management": ["bengkel-daya"],
  // Work-readiness skills — supported on the job or through life-skills training
  "following instructions": ["job-coach", "yanis-ilsc"],
  teamwork: ["job-coach", "yanis-ilsc"],
  communication: ["job-coach", "hrdcorp-plm"],
  "time management": ["job-coach", "yanis-ilsc"],
  "independent work": ["job-coach", "yanis-ilsc"],
  "attention to detail": ["job-coach"],
};

const BY_ID = new Map(TRAINING_PROVIDERS.map((p) => [p.id, p]));

/** Providers that teach `skill`, best fit first; empty when none is known. */
export function providersForSkill(skill: string): TrainingProvider[] {
  return (SKILL_PROVIDERS[skill.trim().toLowerCase()] ?? []).flatMap((id) => {
    const p = BY_ID.get(id);
    return p ? [p] : [];
  });
}

export interface TrainingSuggestion {
  provider: TrainingProvider;
  /** Missing skills this provider covers. */
  skills: string[];
}

/**
 * Group missing skills by provider, providers covering the most skills first.
 * Skills with no known provider are returned separately.
 */
export function trainingFor(missing: string[]): {
  suggestions: TrainingSuggestion[];
  unmatched: string[];
} {
  const byProvider = new Map<string, TrainingSuggestion>();
  const unmatched: string[] = [];
  for (const skill of missing) {
    const providers = providersForSkill(skill);
    if (providers.length === 0) unmatched.push(skill);
    for (const provider of providers) {
      const entry = byProvider.get(provider.id) ?? { provider, skills: [] };
      entry.skills.push(skill);
      byProvider.set(provider.id, entry);
    }
  }
  const order = TRAINING_PROVIDERS.map((p) => p.id);
  const suggestions = [...byProvider.values()].sort(
    (a, b) =>
      b.skills.length - a.skills.length ||
      order.indexOf(a.provider.id) - order.indexOf(b.provider.id),
  );
  return { suggestions, unmatched };
}
